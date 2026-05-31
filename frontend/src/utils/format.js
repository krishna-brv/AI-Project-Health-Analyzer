export const currency = (value = 0) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

export const statusTone = (status) => ({
  Green: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Amber: "bg-amber-100 text-amber-800 border-amber-200",
  Red: "bg-red-100 text-red-800 border-red-200",
  "Not Analyzed": "bg-slate-100 text-slate-700 border-slate-200"
}[status] || "bg-slate-100 text-slate-700 border-slate-200");
