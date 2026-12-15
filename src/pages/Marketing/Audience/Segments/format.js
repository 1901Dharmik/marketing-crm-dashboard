/** Display helper for the Segments screens. */
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatCurrency = (value) => inr.format(Math.round(value || 0));
