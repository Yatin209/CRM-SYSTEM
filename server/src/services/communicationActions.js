import { isMongoReady } from "../config/db.js";
import { getMemory, createMemory, findOneMemory } from "../data/memoryStore.js";
import { sendMail } from "../utils/mail.js";
import Communication from "../models/Communication.js";
import Lead from "../models/Lead.js";
import Customer from "../models/Customer.js";
import Activity from "../models/Activity.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";

/**
 * Helper to find a Lead by ID in both MongoDB and in-memory modes
 */
async function findLead(leadId) {
  if (isMongoReady()) {
    return await Lead.findById(leadId);
  }
  return getMemory("leads", leadId);
}

/**
 * Helper to find a Customer by ID in both MongoDB and in-memory modes
 */
async function findCustomer(customerId) {
  if (isMongoReady()) {
    return await Customer.findById(customerId);
  }
  return getMemory("customers", customerId);
}

/**
 * Helper to find a User by ID in both MongoDB and in-memory modes
 */
async function findUser(userId) {
  if (isMongoReady()) {
    return await User.findById(userId);
  }
  return getMemory("users", userId);
}

/**
 * Helper to create a Communication record in both modes
 */
async function createCommunication(payload, actorId) {
  if (isMongoReady()) {
    return await Communication.create({
      ...payload,
      createdBy: actorId,
      updatedBy: actorId,
    });
  }
  return createMemory("communications", payload, actorId);
}

/**
 * Helper to create an Activity record in both modes
 */
async function createActivity(payload, actorId) {
  if (isMongoReady()) {
    return await Activity.create({
      ...payload,
      createdBy: actorId,
      updatedBy: actorId,
    });
  }
  return createMemory("activities", payload, actorId);
}

/**
 * Helper to create a Notification record in both modes
 */
async function createNotification(payload, actorId) {
  if (isMongoReady()) {
    return await Notification.create({
      ...payload,
      createdBy: actorId,
      updatedBy: actorId,
    });
  }
  return createMemory("notifications", payload, actorId);
}

export async function sendEmail({
  leadId,
  customerId,
  subject,
  message,
  user,
}) {
  //--------------------------------
  // Find Recipient
  //--------------------------------
  let record;
  let linkedType;

  if (leadId) {
    record = await findLead(leadId);
    linkedType = "Lead";
  }

  if (customerId) {
    record = await findCustomer(customerId);
    linkedType = "Customer";
  }

  if (!record) {
    const error = new Error("Lead/Customer not found");
    error.statusCode = 404;
    throw error;
  }

  //--------------------------------
  // Send Email
  //--------------------------------
  let messageId = null;
  try {
    const info = await sendMail({
      to: record.email,
      subject,
      html: message,
    });
    messageId = info?.messageId || null;
  } catch (err) {
    // Email sending failed but don't block the communication record
    console.error("Email sending failed:", err.message);
  }

  //--------------------------------
  // Save Communication
  //--------------------------------
  const communication = await createCommunication(
    {
      type: "Email",
      subject,
      receiverName: record.name || "",
      linkedTo: record.company || record.name,
      lead: leadId || null,
      customer: customerId || null,
      owner: record.owner,
      date: new Date(),
      outcome: messageId ? "Email Sent" : "Email Failed",
      from: process.env.SMTP_USER || "noreply@nexacrm.com",
      to: record.email,
      body: message,
      status: messageId ? "Sent" : "Failed",
      messageId: messageId,
    },
    user.sub
  );

  //--------------------------------
  // Find logged in user
  //--------------------------------
  const loggedInUser = await findUser(user.sub);

  if (!loggedInUser) {
    const error = new Error("Logged in user not found");
    error.statusCode = 404;
    throw error;
  }

  //--------------------------------
  // Activity
  //--------------------------------
  await createActivity(
    {
      label: "Email Sent",
      detail: `${subject} sent to ${record.name}`,
      actor: loggedInUser.name,
      tone: "success",
      relatedType: linkedType,
      relatedId: isMongoReady() ? record._id : record.id,
    },
    user.sub
  );

  //--------------------------------
  // Notification
  //--------------------------------
  if (record.ownerId) {
    await createNotification(
      {
        title: "Email Sent",
        message: `${subject} sent to ${record.name}`,
        user: record.ownerId,
        type: "System",
      },
      user.sub
    );
  }

  return communication;
}

export async function addInternalNote({
  leadId,
  customerId,
  note,
  user,
}) {
  const record = customerId
    ? await findCustomer(customerId)
    : await findLead(leadId);

  if (!record) {
    const error = new Error("Lead/Customer not found");
    error.statusCode = 404;
    throw error;
  }

  return await createCommunication(
    {
      type: "Ticket",
      receiverName: record.name || "",
      linkedTo: record.company || record.name,
      lead: leadId || null,
      customer: customerId || null,
      subject: "Internal Note",
      body: note,
      owner: user.name,
      date: new Date(),
      outcome: "Internal Note",
      isInternal: true,
    },
    user.sub
  );
}

export async function getLeadHistory(leadId) {
  if (isMongoReady()) {
    return await Communication.find({
      lead: leadId,
    }).sort({
      createdAt: -1,
    });
  }

  // In-memory mode: filter communications by leadId
  const { memoryState } = await import("../data/memoryStore.js");
  const communications = memoryState().communications || [];
  return communications
    .filter((comm) => comm.lead === leadId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getCustomerHistory(customerId) {
  if (isMongoReady()) {
    return await Communication.find({
      customer: customerId,
    }).sort({
      createdAt: -1,
    });
  }

  // In-memory mode: filter communications by customerId
  const { memoryState } = await import("../data/memoryStore.js");
  const communications = memoryState().communications || [];
  return communications
    .filter((comm) => comm.customer === customerId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
