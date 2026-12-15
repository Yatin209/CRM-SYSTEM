import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, FileText, Printer, TrendingUp, Users, Target, DollarSign } from "lucide-react";
import { useState } from "react";
import Button from "../components/common/Button.jsx";
import PageHeader from "../components/common/PageHeader.jsx";
import StatCard from "../components/common/StatCard.jsx";
import { useCrmData } from "../context/CrmDataContext.jsx";
import { formatCurrency, formatNumber } from "../utils/formatters.js";
import { downloadAllCSVs, downloadComprehensiveReport } from "../utils/comprehensiveExport.js";

const chartColors = ["#0f9f8f", "#3f6ad8", "#f59e0b", "#ef6f6c", "#7c3aed"];

function AnalyticsHubPage() {
  const crmData = useCrmData();
  const {
    analytics,
    customers,
    leads,
    tasks,
    communications,
    metrics,
  } = crmData;

  const [activeTab, setActiveTab] = useState("overview");

  const reportCards = [
    {
      label: "Total Customers",
      value: formatNumber(customers.length),
      detail: "Active accounts",
      icon: Users,
      tone: "teal",
    },
    {
      label: "Active Leads",
      value: formatNumber(leads.length),
      detail: "Current pipeline",
      icon: Target,
      tone: "blue",
    },
    {
      label: "Open Tasks",
      value: formatNumber(tasks.filter(t => t.status !== "Completed").length),
      detail: `${communications.length} communications`,
      icon: FileText,
      tone: "amber",
    },
    {
      label: "Monthly Revenue",
      value: formatCurrency(metrics.monthlyRevenue),
      detail: "Estimated value",
      icon: DollarSign,
      tone: "coral",
    },
  ];

  const activityData = [
    { name: "Leads", value: leads.length },
    { name: "Customers", value: customers.length },
    { name: "Tasks", value: tasks.length },
    { name: "Communications", value: communications.length },
  ];

  const funnelData = analytics.leadFunnel;
  const categoryData = analytics.categoryData;
  const statusData = analytics.campaignStatusData.filter(
    (item) => item.value > 0,
  );

  const handleExportData = () => {
    const count = downloadAllCSVs(crmData);
    console.log(`Exported ${count} CSV files`);
  };

  const handlePrintReport = () => {
    downloadComprehensiveReport(crmData);
  };

  return (
    <div className="page-stack">
      <PageHeader
        title="Analytics Hub"
        eyebrow="Comprehensive business intelligence & reporting"
        actions={
          <>
            <Button
              variant="ghost"
              icon={Printer}
              onClick={handlePrintReport}
            >
              Export Report
            </Button>
            <Button
              icon={Download}
              onClick={handleExportData}
            >
              Export Data
            </Button>
          </>
        }
      />

      {/* Tab Navigation */}
      <section className="surface" style={{ padding: "8px" }}>
        <div className="analytics-tabs">
          <button
            className={`analytics-tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            <TrendingUp size={18} />
            Overview
          </button>
          <button
            className={`analytics-tab ${activeTab === "sales" ? "active" : ""}`}
            onClick={() => setActiveTab("sales")}
          >
            <DollarSign size={18} />
            Sales Analytics
          </button>
          <button
            className={`analytics-tab ${activeTab === "performance" ? "active" : ""}`}
            onClick={() => setActiveTab("performance")}
          >
            <Target size={18} />
            Performance
          </button>
        </div>
      </section>

      {/* Summary Cards */}
      <section className="stat-grid">
        {reportCards.map((card) => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value}
            detail={card.detail}
            icon={card.icon}
            tone={card.tone}
          />
        ))}
      </section>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <>
          <section className="analytics-grid">
            <article className="surface chart-card wide">
              <div className="section-title">
                <h2>Revenue Trend</h2>
                <span>{formatCurrency(metrics.monthlyRevenue)} this month</span>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart
                  data={analytics.revenueData}
                  margin={{ left: -16, right: 6 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${value / 100000}L`} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke={chartColors[0]}
                    strokeWidth={3}
                    name="Revenue"
                  />
                  <Line
                    type="monotone"
                    dataKey="target"
                    stroke={chartColors[3]}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Target"
                  />
                </LineChart>
              </ResponsiveContainer>
            </article>

            <article className="surface chart-card">
              <div className="section-title">
                <h2>Activity Distribution</h2>
                <span>Work across CRM entities</span>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={activityData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={4}
                  >
                    {activityData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatNumber(value)} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </article>
          </section>

          <section className="analytics-grid">
            <article className="surface chart-card">
              <div className="section-title">
                <h2>Lead Funnel</h2>
                <span>Stage progression across current leads</span>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={funnelData} margin={{ left: -12, right: 12, bottom: 50 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    angle={-45} 
                    textAnchor="end" 
                    height={80}
                    interval={0}
                  />
                  <YAxis />
                  <Tooltip formatter={(value) => formatNumber(value)} />
                  <Bar dataKey="value" name="Lead Count" radius={[6, 6, 0, 0]}>
                    {funnelData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </article>

            <article className="surface chart-card">
              <div className="section-title">
                <h2>Campaign Status</h2>
                <span>Campaign distribution by status</span>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={100}
                    paddingAngle={4}
                  >
                    {statusData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatNumber(value)} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </article>
          </section>
        </>
      )}

      {/* Sales Analytics Tab */}
      {activeTab === "sales" && (
        <>
          <section className="analytics-grid">
            <article className="surface chart-card wide">
              <div className="section-title">
                <h2>Monthly Sales Performance</h2>
                <span>Revenue vs Target comparison</span>
              </div>
              <ResponsiveContainer width="100%" height={340}>
                <LineChart
                  data={analytics.revenueData}
                  margin={{ left: -16, right: 6 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${value / 100000}L`} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke={chartColors[0]}
                    strokeWidth={3}
                    name="Actual Revenue"
                  />
                  <Line
                    type="monotone"
                    dataKey="target"
                    stroke={chartColors[3]}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Target"
                  />
                </LineChart>
              </ResponsiveContainer>
            </article>

            <article className="surface chart-card">
              <div className="section-title">
                <h2>Customer Categories</h2>
                <span>Distribution by category</span>
              </div>
              <ResponsiveContainer width="100%" height={340}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={110}
                    paddingAngle={3}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatNumber(value)} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </article>
          </section>

          <section className="analytics-grid">
            <article className="surface chart-card wide">
              <div className="section-title">
                <h2>Revenue Breakdown by Source</h2>
                <span>Monthly comparison of revenue streams</span>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart
                  data={analytics.revenueData}
                  margin={{ left: -16, right: 6 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${value / 100000}L`} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                  <Bar
                    dataKey="revenue"
                    fill={chartColors[0]}
                    name="Revenue"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="target"
                    fill={chartColors[1]}
                    name="Target"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </article>
          </section>
        </>
      )}

      {/* Performance Tab */}
      {activeTab === "performance" && (
        <>
          <section className="analytics-grid">
            <article className="surface chart-card wide">
              <div className="section-title">
                <h2>Lead Conversion Funnel</h2>
                <span>Stage-by-stage lead progression</span>
              </div>
              <ResponsiveContainer width="100%" height={340}>
                <BarChart data={funnelData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={120} />
                  <Tooltip formatter={(value) => formatNumber(value)} />
                  <Bar dataKey="value" name="Leads" radius={[0, 6, 6, 0]}>
                    {funnelData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </article>

            <article className="surface chart-card">
              <div className="section-title">
                <h2>Team Activity</h2>
                <span>Work distribution</span>
              </div>
              <ResponsiveContainer width="100%" height={340}>
                <PieChart>
                  <Pie
                    data={activityData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={110}
                    paddingAngle={3}
                  >
                    {activityData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatNumber(value)} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </article>
          </section>

          <section className="analytics-grid">
            <article className="surface chart-card">
              <div className="section-title">
                <h2>Campaign Performance</h2>
                <span>Status breakdown</span>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={statusData} margin={{ left: -12, right: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatNumber(value)} />
                  <Bar dataKey="value" name="Campaigns" radius={[6, 6, 0, 0]}>
                    {statusData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </article>

            <article className="surface chart-card">
              <div className="section-title">
                <h2>Category Distribution</h2>
                <span>Customer segments</span>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={categoryData} margin={{ left: -12, right: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatNumber(value)} />
                  <Bar dataKey="value" name="Customers" radius={[6, 6, 0, 0]}>
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </article>
          </section>
        </>
      )}
    </div>
  );
}

export default AnalyticsHubPage;
