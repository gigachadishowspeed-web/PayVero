export type Transaction = {
  id: number;
  type: "in" | "out";
  amountCents: number;
  category: string;
  date: string;
  note: string;
};

export const categoryIcons: Record<string, string> = {
  Housing: "🏠",
  Food: "🛒",
  Transport: "🚌",
  Fun: "🎬",
  Health: "💚",
  Shopping: "🛍️",
  Salary: "💼",
};

export const transactions: Transaction[] = [
  { id: 1, type: "in", amountCents: 240000, category: "Salary", date: "2026-12-01", note: "Monthly salary" },
  { id: 2, type: "out", amountCents: 78000, category: "Housing", date: "2026-12-01", note: "Rent" },
  { id: 3, type: "out", amountCents: 6450, category: "Food", date: "2026-12-03", note: "Groceries" },
  { id: 4, type: "out", amountCents: 2800, category: "Transport", date: "2026-12-04", note: "Train pass top-up" },
  { id: 5, type: "out", amountCents: 4200, category: "Fun", date: "2026-12-06", note: "Cinema and dinner" },
  { id: 6, type: "out", amountCents: 5120, category: "Food", date: "2026-12-08", note: "Groceries" },
  { id: 7, type: "out", amountCents: 3500, category: "Health", date: "2026-12-09", note: "Pharmacy" },
];

export function formatEuro(cents: number): string {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}