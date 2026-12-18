import { isMongoReady } from "../config/db.js";
import { memoryState } from "../data/memoryStore.js";
import Activity from "../models/Activity.js";
import Customer from "../models/Customer.js";
import Lead from "../models/Lead.js";
import Task from "../models/Task.js";
import Campaign from "../models/Campaign.js";
import { filterVisibleTasks, taskVisibilityFilter } from "../utils/taskVisibility.js";

// Pipeline columns now mirror Lead.status exactly.
const stages = [
  "New",
  "Contacted",
  "Interested",
  "Qualified",
  "Proposal Sent",
  "Negotiation",
  "Converted",
  "Lost",
];

function sum(records, key) {
  return records.reduce((total, record) => total + Number(record[key] || 0), 0);
}

export async function getDashboard(user) {
  const visibleTaskFilter = taskVisibilityFilter(user);

  if (isMongoReady()) {
    const [
      totalCustomers,
      totalLeads,
      convertedLeads,
      pendingTasks,
      overdueTasks,
      revenueAgg,
      pipelineAgg,
      totalCampaigns,
      recentActivities,
    ] = await Promise.all([
      Customer.countDocuments(),
      Lead.countDocuments(),
      Lead.countDocuments({ status: "Converted" }),
      Task.countDocuments({ status: { $ne: "Completed" }, ...visibleTaskFilter }),
      Task.countDocuments({ 
        status: { $ne: "Completed" }, 
        dueDate: { $lt: new Date() },
        ...visibleTaskFilter 
      }),
      Customer.aggregate([
        { $group: { _id: null, total: { $sum: "$value" } } },
      ]),
      Lead.aggregate([
        {
          $group: {
            _id: "$status",
            value: { $sum: "$value" },
            count: { $sum: 1 },
          },
        },
      ]),
      Campaign.countDocuments(),
      Activity.find().sort("-createdAt").limit(15),
    ]);

    const pipeline = stages.map((stage) => {
      const found = pipelineAgg.find((item) => item._id === stage);
      return { stage, value: found?.value || 0, count: found?.count || 0 };
    });

    return {
      metrics: {
        totalCustomers,
        totalLeads,
        activeLeads: totalLeads - convertedLeads,
        convertedLeads,
        pendingTasks: pendingTasks,
        overdueTasks: overdueTasks,
        monthlyRevenue: revenueAgg[0]?.total || 0,
        totalCampaigns,
      },
      pipeline,
      activities: recentActivities.map((a) => ({
        id: a.id?.toString?.() || a._id?.toString?.(),
        label: a.label,
        detail: a.detail,
        actor: a.actor,
        tone: a.tone,
        time: a.createdAt,
      })),
    };
  }

  const state = memoryState();
  const visibleTasks = filterVisibleTasks(user, state.tasks);
  const convertedLeads = state.leads.filter(
    (lead) => lead.status === "Converted",
  ).length;
  
  // Calculate overdue tasks
  const now = new Date();
  const overdueTasks = visibleTasks.filter(
    (task) => task.status !== "Completed" && new Date(task.dueDate) < now
  ).length;
  
  return {
    metrics: {
      totalCustomers: state.customers.length,
      totalLeads: state.leads.length,
      activeLeads: state.leads.filter(
        (lead) => !["Converted", "Lost"].includes(lead.status),
      ).length,
      convertedLeads,
      pendingTasks:
        visibleTasks.filter((task) => task.status !== "Completed").length +
        state.followUps.length,
      overdueTasks: overdueTasks,
      monthlyRevenue: sum(state.customers, "value"),
      totalCampaigns: state.campaigns.length,
    },
    pipeline: stages.map((stage) => {
      const records = state.leads.filter((lead) => lead.status === stage);
      return { stage, value: sum(records, "value"), count: records.length };
    }),
    activities: state.activities,
    notifications: state.notifications,
  };
}
