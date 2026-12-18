import dayjs from "dayjs";

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-IN").format(value || 0);
}

// Readable date + time string, e.g. "03 Jul 2026, 10:30 AM"
export function formatDateTime(value) {
  if (!value) return "-";
  const parsed = dayjs(value);
  if (!parsed.isValid()) return "-";
  return parsed.format("DD MMM YYYY, hh:mm A");
}

export function formatDate(value) {
  if (!value) return "-";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("DD MMM YYYY") : "-";
}

// Plain YYYY-MM-DD string, e.g. "2026-07-01" — used where the UI needs the
// raw ISO date format rather than a localized/human-readable one.
export function formatPlainDate(value) {
  if (!value) return "-";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD") : "-";
}

export function statusTone(status) {
  if (["Active", "Converted", "Completed", "Won", "Positive"].includes(status))
    return "success";
  if (["High", "At Risk", "Lost", "Watch"].includes(status)) return "danger";
  if (
    [
      "Medium",
      "Renewal",
      "In Progress",
      "Negotiation",
      "Proposal Sent",
      "Neutral",
    ].includes(status)
  )
    return "warning";
  if (["Qualified", "Interested", "Pending", "Contacted"].includes(status))
    return "primary";
  return "neutral";
}
