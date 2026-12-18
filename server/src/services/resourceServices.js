import { isMongoReady } from "../config/db.js";
import Activity from "../models/Activity.js";
import Campaign from "../models/Campaign.js";
import Communication from "../models/Communication.js";
import Customer from "../models/Customer.js";
import FollowUp from "../models/FollowUp.js";
import Lead from "../models/Lead.js";
import Notification from "../models/Notification.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import { createGenericService } from "./genericService.js";
import { sendCustomerWelcomeEmail } from "./customerEmailService.js";
import { findOneMemory } from "../data/memoryStore.js";

const baseCustomerService = createGenericService({
  collectionName: "customers",
  Model: Customer,
  searchable: ["name", "company", "email", "owner", "category"]
});

async function createCustomerAndSendWelcomeEmail(payload, actorId) {
  const customer = await baseCustomerService.create(payload, actorId);
  await sendCustomerWelcomeEmail(customer, actorId);
  return customer;
}

export const customerService = {
  ...baseCustomerService,

  async create(payload, actorId) {
    const email = (payload.email || "").toLowerCase().trim();

    if (isMongoReady()) {
      const existing = email ? await Customer.findOne({ email }) : null;
      if (existing) {
        const error = new Error("A customer with this email already exists");
        error.statusCode = 409;
        throw error;
      }
      return createCustomerAndSendWelcomeEmail({ ...payload, email }, actorId);
    }

    const existing = email
      ? findOneMemory("customers", (c) => (c.email || "").toLowerCase() === email)
      : null;
    if (existing) {
      const error = new Error("A customer with this email already exists");
      error.statusCode = 409;
      throw error;
    }
    return createCustomerAndSendWelcomeEmail({ ...payload, email }, actorId);
  },

  async update(id, payload, actorId) {
    if (payload.email) {
      const email = payload.email.toLowerCase().trim();
      const existing = isMongoReady()
        ? await Customer.findOne({ email, _id: { $ne: id } })
        : findOneMemory(
            "customers",
            (c) => (c.email || "").toLowerCase() === email && c.id !== id,
          );
      if (existing) {
        const error = new Error("A customer with this email already exists");
        error.statusCode = 409;
        throw error;
      }
      payload = { ...payload, email };
    }
    return baseCustomerService.update(id, payload, actorId);
  },

  // DB-FIX-003 & DB-FIX-004: Prevent customer deletion if related records exist
  async remove(id) {
    if (isMongoReady()) {
      // Check for related records before deletion
      const commCount = await Communication.countDocuments({ customer: id });
      const followUpCount = await FollowUp.countDocuments({ customer: id });
      const campaignCount = await Campaign.countDocuments({ customer: id });
      
      if (commCount > 0 || followUpCount > 0) {
        const error = new Error(
          `Cannot delete customer. It has ${commCount} communication(s) and ` +
          `${followUpCount} follow-up(s). Please delete those records first.`
        );
        error.statusCode = 409;
        throw error;
      }
      
      // Nullify campaign references (safe since campaigns handle null gracefully)
      if (campaignCount > 0) {
        await Campaign.updateMany(
          { customer: id },
          { $set: { customer: null } }
        );
      }
    } else {
      // In-memory mode
      const { findMemory, updateMemory } = await import("../data/memoryStore.js");
      const communications = findMemory("communications", (c) => c.customer === id);
      const followUps = findMemory("followUps", (f) => f.customer === id);
      const campaigns = findMemory("campaigns", (c) => c.customer === id);
      
      if (communications.length > 0 || followUps.length > 0) {
        const error = new Error(
          `Cannot delete customer. It has ${communications.length} communication(s) and ` +
          `${followUps.length} follow-up(s). Please delete those records first.`
        );
        error.statusCode = 409;
        throw error;
      }
      
      // Nullify campaign references
      if (campaigns.length > 0) {
        campaigns.forEach((campaign) => {
          updateMemory("campaigns", campaign.id, { customer: null }, null);
        });
      }
    }
    
    return baseCustomerService.remove(id);
  }
};

export const taskService = createGenericService({
  collectionName: "tasks",
  Model: Task,
  searchable: ["title", "relatedTo", "assignee", "type"]
});

export const communicationService = createGenericService({
  collectionName: "communications",
  Model: Communication,
  searchable: ["subject", "linkedTo", "owner", "type"]
});

export const followUpService = createGenericService({
  collectionName: "followUps",
  Model: FollowUp,
  searchable: ["relatedName", "owner", "outcome"]
});

export const notificationService = createGenericService({
  collectionName: "notifications",
  Model: Notification,
  searchable: ["title", "message", "type"]
});

export const activityService = createGenericService({
  collectionName: "activities",
  Model: Activity,
  searchable: ["label", "detail", "actor"]
});

// QUAL-09: Removed unused reportService - Reports module not implemented

export const campaignService = createGenericService({
  collectionName: "campaigns",
  Model: Campaign,
  searchable: ["name", "type", "owner", "status"]
});

const baseUserService = createGenericService({
  collectionName: "users",
  Model: User,
  searchable: ["name", "email", "role", "region"]
});

export const userService = {
  ...baseUserService,

  async create(payload, actorId) {
    const password = payload.password || "Nexa@123";

    if (isMongoReady()) {
      const user = new User({
        ...payload,
        createdBy: actorId,
        updatedBy: actorId
      });

      user.password = password;
      await user.save();

      return user.toJSON();
    }

    // In-memory mode: hash password with bcrypt and set status to Active
    const bcrypt = await import("bcryptjs");
    const passwordHash = await bcrypt.default.hash(password, 12);

    return baseUserService.create(
      {
        ...payload,
        passwordHash,
        status: payload.status || "Active"  // Fix FUNC-02: ensure status defaults to Active
      },
      actorId
    );
  },

  // DB-FIX-001: Prevent user deletion if related records exist
  async remove(id) {
    if (isMongoReady()) {
      // Check for related records before deletion
      const notificationCount = await Notification.countDocuments({ user: id });
      const customerCount = await Customer.countDocuments({ salesExecutive: id });
      
      if (notificationCount > 0 || customerCount > 0) {
        const error = new Error(
          `Cannot delete user. User has ${notificationCount} notification(s) and ` +
          `${customerCount} customer(s) assigned. Please reassign or delete those records first.`
        );
        error.statusCode = 409; // Conflict
        throw error;
      }
    } else {
      // In-memory mode: check for related records
      const { findMemory } = await import("../data/memoryStore.js");
      const notifications = findMemory("notifications", (n) => n.user === id);
      const customers = findMemory("customers", (c) => c.salesExecutive === id);
      
      if (notifications.length > 0 || customers.length > 0) {
        const error = new Error(
          `Cannot delete user. User has ${notifications.length} notification(s) and ` +
          `${customers.length} customer(s) assigned. Please reassign or delete those records first.`
        );
        error.statusCode = 409;
        throw error;
      }
    }
    
    return baseUserService.remove(id);
  },

  // QUAL-10: Override update to propagate name changes to denormalized owner fields
  async update(id, payload, actorId) {
    // Check if name is being updated
    const isNameChange = payload.name !== undefined;
    
    // Get the user before update to compare
    let oldUser;
    if (isNameChange) {
      oldUser = isMongoReady() 
        ? await User.findById(id)
        : findOneMemory("users", (u) => u.id === id);
    }

    // Perform the user update
    const updatedUser = await baseUserService.update(id, payload, actorId);

    // If name changed, update denormalized owner fields across all entities
    if (isNameChange && oldUser && oldUser.name !== updatedUser.name) {
      const oldName = oldUser.name;
      const newName = updatedUser.name;

      if (isMongoReady()) {
        // Update MongoDB collections
        await Promise.all([
          Lead.updateMany({ owner: oldName }, { $set: { owner: newName } }),
          Customer.updateMany({ owner: oldName }, { $set: { owner: newName } }),
          Task.updateMany({ assignee: oldName }, { $set: { assignee: newName } }),
          Campaign.updateMany({ owner: oldName }, { $set: { owner: newName } }),
          Activity.updateMany({ actor: oldName }, { $set: { actor: newName } }),
          Communication.updateMany({ owner: oldName }, { $set: { owner: newName } }),
          FollowUp.updateMany({ owner: oldName }, { $set: { owner: newName } }),
        ]);
      } else {
        // Update in-memory collections
        const { memoryState, updateMemory } = await import("../data/memoryStore.js");
        const state = memoryState();

        // Helper to update owner/assignee/actor fields
        const updateOwnerFields = (collection, field) => {
          const items = state[collection] || [];
          items.forEach((item) => {
            if (item[field] === oldName) {
              updateMemory(collection, item.id, { [field]: newName }, actorId);
            }
          });
        };

        updateOwnerFields("leads", "owner");
        updateOwnerFields("customers", "owner");
        updateOwnerFields("tasks", "assignee");
        updateOwnerFields("campaigns", "owner");
        updateOwnerFields("activities", "actor");
        updateOwnerFields("communications", "owner");
        updateOwnerFields("followUps", "owner");
      }
    }

    return updatedUser;
  }
};
