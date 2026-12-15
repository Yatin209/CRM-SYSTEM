import dayjs from "dayjs";
import { prepareCsvData, toCSV } from "./csvExport.js";
import { formatCurrency, formatNumber } from "./formatters.js";

/**
 * HTML escape function to prevent XSS attacks
 * Escapes &, <, >, ", ', and / characters
 */
function escapeHtml(unsafe) {
  if (unsafe === null || unsafe === undefined) return '';
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
    .replace(/\//g, "&#x2F;");
}

/**
 * Generate comprehensive CSV export with all CRM data
 */
export function exportAllDataToCSV(crmData) {
  const {
    customers = [],
    leads = [],
    tasks = [],
    campaigns = [],
    communications = [],
    users = [],
    metrics = {},
  } = crmData;

  const timestamp = dayjs().format("YYYY-MM-DD-HHmmss");

  // Export each module as a separate CSV or combined
  const exports = [];

  // 1. Customers Export
  if (customers.length > 0) {
    const customerData = prepareCsvData(customers, users);
    const customerCSV = toCSV(customerData);
    exports.push({
      filename: `customers-${timestamp}.csv`,
      content: customerCSV,
      label: "Customers",
    });
  }

  // 2. Leads Export
  if (leads.length > 0) {
    const leadData = prepareCsvData(leads, users);
    const leadCSV = toCSV(leadData);
    exports.push({
      filename: `leads-${timestamp}.csv`,
      content: leadCSV,
      label: "Leads",
    });
  }

  // 3. Tasks Export
  if (tasks.length > 0) {
    const taskData = prepareCsvData(tasks, users);
    const taskCSV = toCSV(taskData);
    exports.push({
      filename: `tasks-${timestamp}.csv`,
      content: taskCSV,
      label: "Tasks",
    });
  }

  // 4. Campaigns Export
  if (campaigns.length > 0) {
    const campaignData = prepareCsvData(campaigns, users);
    const campaignCSV = toCSV(campaignData);
    exports.push({
      filename: `campaigns-${timestamp}.csv`,
      content: campaignCSV,
      label: "Campaigns",
    });
  }

  // 5. Communications Export
  if (communications.length > 0) {
    const commData = prepareCsvData(communications, users);
    const commCSV = toCSV(commData);
    exports.push({
      filename: `communications-${timestamp}.csv`,
      content: commCSV,
      label: "Communications",
    });
  }

  // 6. Users Export
  if (users.length > 0) {
    const userData = users.map((u) => ({
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status || "Active",
      createdAt: u.createdAt,
    }));
    const userCSV = toCSV(userData);
    exports.push({
      filename: `users-${timestamp}.csv`,
      content: userCSV,
      label: "Users",
    });
  }

  // 7. Summary/Metrics Export
  const summaryData = [
    {
      Module: "Customers",
      "Total Count": customers.length,
      "Active Count": customers.filter((c) => c.status === "Active").length,
    },
    {
      Module: "Leads",
      "Total Count": leads.length,
      "Active Count": leads.filter((l) => l.status !== "Lost").length,
    },
    {
      Module: "Tasks",
      "Total Count": tasks.length,
      "Active Count": tasks.filter((t) => t.status !== "Completed").length,
    },
    {
      Module: "Campaigns",
      "Total Count": campaigns.length,
      "Active Count": campaigns.filter((c) => c.status === "Active").length,
    },
    {
      Module: "Communications",
      "Total Count": communications.length,
      "Active Count": communications.length,
    },
    {
      Module: "Revenue",
      "Total Count": formatCurrency(metrics.monthlyRevenue || 0),
      "Active Count": "Current Month",
    },
  ];
  const summaryCSV = toCSV(summaryData);
  exports.push({
    filename: `summary-${timestamp}.csv`,
    content: summaryCSV,
    label: "Summary",
  });

  return exports;
}

/**
 * Download all CSV files as individual files
 */
export function downloadAllCSVs(crmData) {
  const exports = exportAllDataToCSV(crmData);

  exports.forEach((exp) => {
    const blob = new Blob([exp.content], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = exp.filename;
    link.click();
    URL.revokeObjectURL(link.href);
  });

  return exports.length;
}

/**
 * Generate comprehensive HTML report with all CRM data
 */
export function generateComprehensiveHTMLReport(crmData) {
  const {
    customers = [],
    leads = [],
    tasks = [],
    campaigns = [],
    communications = [],
    analytics = {},
    metrics = {},
  } = crmData;

  const timestamp = dayjs().format("MMM D, YYYY h:mm A");

  const style = `
    * { box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; 
      color: #1e293b; 
      margin: 0;
      padding: 40px;
      background: #f8fafc;
    }
    .container { max-width: 1200px; margin: 0 auto; background: #ffffff; padding: 40px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .header { border-bottom: 2px solid #0f9f8f; padding-bottom: 20px; margin-bottom: 30px; }
    h1 { font-size: 28px; margin: 0 0 8px; color: #0f9f8f; }
    .subtitle { color: #64748b; font-size: 14px; margin: 0; }
    .meta { color: #94a3b8; font-size: 13px; margin: 8px 0 0; }
    
    .section { margin: 40px 0; }
    .section-title { 
      font-size: 20px; 
      font-weight: 700; 
      margin: 0 0 20px; 
      color: #0f172a;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .section-title::before {
      content: "";
      width: 4px;
      height: 24px;
      background: #0f9f8f;
      border-radius: 2px;
    }
    
    .cards { 
      display: grid; 
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
      gap: 20px; 
      margin: 24px 0;
    }
    .card { 
      border: 1px solid #e2e8f0; 
      border-radius: 10px; 
      padding: 20px;
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
    }
    .card-label { 
      font-size: 13px; 
      color: #64748b; 
      text-transform: uppercase; 
      font-weight: 700;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
    }
    .card-value { 
      font-size: 28px; 
      font-weight: 800; 
      color: #0f9f8f;
      margin: 8px 0;
    }
    .card-detail { 
      font-size: 13px; 
      color: #64748b;
    }
    
    table { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 20px 0;
      background: white;
      border-radius: 8px;
      overflow: hidden;
    }
    thead { background: #f1f5f9; }
    th, td { 
      padding: 12px 16px; 
      text-align: left; 
      font-size: 14px;
      border-bottom: 1px solid #e2e8f0;
    }
    th { 
      color: #475569; 
      font-size: 12px; 
      text-transform: uppercase; 
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    tbody tr:hover { background: #f8fafc; }
    tbody tr:last-child td { border-bottom: none; }
    
    .badge { 
      display: inline-block;
      padding: 4px 10px; 
      border-radius: 12px; 
      font-size: 11px; 
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }
    .badge-success { background: #dcfce7; color: #166534; }
    .badge-warning { background: #fef3c7; color: #92400e; }
    .badge-danger { background: #fee2e2; color: #991b1b; }
    .badge-info { background: #dbeafe; color: #1e40af; }
    .badge-neutral { background: #f1f5f9; color: #475569; }
    
    .empty { 
      text-align: center; 
      color: #94a3b8; 
      padding: 40px; 
      font-style: italic;
    }
    
    .footer {
      margin-top: 60px;
      padding-top: 20px;
      border-top: 1px solid #e2e8f0;
      text-align: center;
      color: #94a3b8;
      font-size: 12px;
    }
    
    @media print {
      body { margin: 0; padding: 12mm; background: white; }
      .container { box-shadow: none; padding: 0; }
      table { page-break-inside: auto; }
      tr { page-break-inside: avoid; page-break-after: auto; }
      .section { page-break-inside: avoid; }
    }
  `;

  // Summary Cards
  const summaryCards = `
    <div class="cards">
      <div class="card">
        <div class="card-label">Total Customers</div>
        <div class="card-value">${formatNumber(customers.length)}</div>
        <div class="card-detail">${customers.filter((c) => c.status === "Active").length} active</div>
      </div>
      <div class="card">
        <div class="card-label">Active Leads</div>
        <div class="card-value">${formatNumber(leads.length)}</div>
        <div class="card-detail">${leads.filter((l) => l.status !== "Lost").length} in pipeline</div>
      </div>
      <div class="card">
        <div class="card-label">Open Tasks</div>
        <div class="card-value">${formatNumber(tasks.filter((t) => t.status !== "Completed").length)}</div>
        <div class="card-detail">${tasks.length} total tasks</div>
      </div>
      <div class="card">
        <div class="card-label">Active Campaigns</div>
        <div class="card-value">${formatNumber(campaigns.filter((c) => c.status === "Active").length)}</div>
        <div class="card-detail">${campaigns.length} total campaigns</div>
      </div>
      <div class="card">
        <div class="card-label">Communications</div>
        <div class="card-value">${formatNumber(communications.length)}</div>
        <div class="card-detail">All time logged</div>
      </div>
      <div class="card">
        <div class="card-label">Monthly Revenue</div>
        <div class="card-value">${formatCurrency(metrics.monthlyRevenue || 0)}</div>
        <div class="card-detail">Estimated value</div>
      </div>
    </div>
  `;

  // Customers Table
  const customersTable = customers.length > 0 ? `
    <table>
      <thead>
        <tr>
          <th>Company</th>
          <th>Contact Name</th>
          <th>Email</th>
          <th>Phone</th>
          <th>Status</th>
          <th>Owner</th>
        </tr>
      </thead>
      <tbody>
        ${customers.slice(0, 50).map((c) => `
          <tr>
            <td><strong>${escapeHtml(c.company || "N/A")}</strong></td>
            <td>${escapeHtml(c.name || "N/A")}</td>
            <td>${escapeHtml(c.email || "N/A")}</td>
            <td>${escapeHtml(c.phone || "N/A")}</td>
            <td><span class="badge badge-${c.status === "Active" ? "success" : "neutral"}">${escapeHtml(c.status || "N/A")}</span></td>
            <td>${escapeHtml(c.owner || "Unassigned")}</td>
          </tr>
        `).join("")}
        ${customers.length > 50 ? `<tr><td colspan="6" class="empty">Showing first 50 of ${customers.length} customers</td></tr>` : ""}
      </tbody>
    </table>
  ` : '<p class="empty">No customers found</p>';

  // Leads Table
  const leadsTable = leads.length > 0 ? `
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Company</th>
          <th>Email</th>
          <th>Status</th>
          <th>Source</th>
          <th>Owner</th>
        </tr>
      </thead>
      <tbody>
        ${leads.slice(0, 50).map((l) => `
          <tr>
            <td><strong>${escapeHtml(l.name || "N/A")}</strong></td>
            <td>${escapeHtml(l.company || "N/A")}</td>
            <td>${escapeHtml(l.email || "N/A")}</td>
            <td><span class="badge badge-info">${escapeHtml(l.status || "N/A")}</span></td>
            <td>${escapeHtml(l.source || "N/A")}</td>
            <td>${escapeHtml(l.owner || "Unassigned")}</td>
          </tr>
        `).join("")}
        ${leads.length > 50 ? `<tr><td colspan="6" class="empty">Showing first 50 of ${leads.length} leads</td></tr>` : ""}
      </tbody>
    </table>
  ` : '<p class="empty">No leads found</p>';

  // Tasks Table
  const tasksTable = tasks.length > 0 ? `
    <table>
      <thead>
        <tr>
          <th>Title</th>
          <th>Related To</th>
          <th>Due Date</th>
          <th>Priority</th>
          <th>Status</th>
          <th>Assignee</th>
        </tr>
      </thead>
      <tbody>
        ${tasks.slice(0, 50).map((t) => `
          <tr>
            <td><strong>${escapeHtml(t.title || "N/A")}</strong></td>
            <td>${escapeHtml(t.relatedTo || "N/A")}</td>
            <td>${t.dueDate ? dayjs(t.dueDate).format("MMM D, YYYY") : "N/A"}</td>
            <td><span class="badge badge-${t.priority === "High" ? "danger" : t.priority === "Low" ? "success" : "warning"}">${escapeHtml(t.priority || "N/A")}</span></td>
            <td><span class="badge badge-${t.status === "Completed" ? "success" : "info"}">${escapeHtml(t.status || "N/A")}</span></td>
            <td>${escapeHtml(t.assignee || "Unassigned")}</td>
          </tr>
        `).join("")}
        ${tasks.length > 50 ? `<tr><td colspan="6" class="empty">Showing first 50 of ${tasks.length} tasks</td></tr>` : ""}
      </tbody>
    </table>
  ` : '<p class="empty">No tasks found</p>';

  // Campaigns Table
  const campaignsTable = campaigns.length > 0 ? `
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Type</th>
          <th>Status</th>
          <th>Budget</th>
          <th>Start Date</th>
          <th>End Date</th>
        </tr>
      </thead>
      <tbody>
        ${campaigns.slice(0, 50).map((c) => `
          <tr>
            <td><strong>${escapeHtml(c.name || "N/A")}</strong></td>
            <td>${escapeHtml(c.type || "N/A")}</td>
            <td><span class="badge badge-${c.status === "Active" ? "success" : c.status === "Paused" ? "warning" : "neutral"}">${escapeHtml(c.status || "N/A")}</span></td>
            <td>${c.budget ? formatCurrency(c.budget) : "N/A"}</td>
            <td>${c.startDate ? dayjs(c.startDate).format("MMM D, YYYY") : "N/A"}</td>
            <td>${c.endDate ? dayjs(c.endDate).format("MMM D, YYYY") : "N/A"}</td>
          </tr>
        `).join("")}
        ${campaigns.length > 50 ? `<tr><td colspan="6" class="empty">Showing first 50 of ${campaigns.length} campaigns</td></tr>` : ""}
      </tbody>
    </table>
  ` : '<p class="empty">No campaigns found</p>';

  // Analytics Tables
  const leadFunnelTable = analytics.leadFunnel && analytics.leadFunnel.length > 0 ? `
    <table>
      <thead>
        <tr>
          <th>Stage</th>
          <th>Lead Count</th>
        </tr>
      </thead>
      <tbody>
        ${analytics.leadFunnel.map((f) => `
          <tr>
            <td><strong>${escapeHtml(f.name)}</strong></td>
            <td>${formatNumber(f.value)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  ` : '<p class="empty">No funnel data available</p>';

  const categoryTable = analytics.categoryData && analytics.categoryData.length > 0 ? `
    <table>
      <thead>
        <tr>
          <th>Category</th>
          <th>Customer Count</th>
        </tr>
      </thead>
      <tbody>
        ${analytics.categoryData.map((c) => `
          <tr>
            <td><strong>${escapeHtml(c.name)}</strong></td>
            <td>${formatNumber(c.value)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  ` : '<p class="empty">No category data available</p>';

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>NexaCRM - Comprehensive Business Report</title>
  <style>${style}</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📊 NexaCRM - Comprehensive Business Report</h1>
      <p class="subtitle">Complete CRM Analytics & Data Export</p>
      <p class="meta">Generated on ${timestamp}</p>
    </div>

    <div class="section">
      <h2 class="section-title">Executive Summary</h2>
      ${summaryCards}
    </div>

    <div class="section">
      <h2 class="section-title">Customers</h2>
      ${customersTable}
    </div>

    <div class="section">
      <h2 class="section-title">Leads</h2>
      ${leadsTable}
    </div>

    <div class="section">
      <h2 class="section-title">Tasks</h2>
      ${tasksTable}
    </div>

    <div class="section">
      <h2 class="section-title">Campaigns</h2>
      ${campaignsTable}
    </div>

    <div class="section">
      <h2 class="section-title">Lead Conversion Funnel</h2>
      ${leadFunnelTable}
    </div>

    <div class="section">
      <h2 class="section-title">Customer Categories</h2>
      ${categoryTable}
    </div>

    <div class="footer">
      <p><strong>NexaCRM</strong> - CRM Platform</p>
      <p>This report contains confidential business information.</p>
    </div>
  </div>
</body>
</html>`;

  return html;
}

/**
 * Download comprehensive HTML report
 */
export function downloadComprehensiveReport(crmData) {
  const html = generateComprehensiveHTMLReport(crmData);
  const timestamp = dayjs().format("YYYY-MM-DD-HHmmss");
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `nexacrm-comprehensive-report-${timestamp}.html`;
  link.click();
  URL.revokeObjectURL(link.href);
}
