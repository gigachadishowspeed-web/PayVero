import { useEffect, useState } from "react";
import {
  categoryIcons,
  formatEuro,
  type Transaction,
  type TransactionsResponse,
} from "@shared/index";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadTransactions() {
      try {
        const res = await fetch("/api/transactions");
        if (!res.ok) {
          throw new Error("Could not load activity.");
        }
        const data = (await res.json()) as TransactionsResponse;
        if (active) {
          setTransactions(data.transactions);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load activity.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTransactions();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-navy">Activity 💸</h1>
      <p className="mb-6 text-navy/60">All your recent money in and out.</p>

      {error && (
        <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
          {error}
        </div>
      )}

      <section className="rounded-3xl border border-navy/10 bg-white p-5">
        {loading ? (
          <p className="py-6 text-center text-navy/60">Loading activity...</p>
        ) : transactions.length === 0 ? (
          <p className="py-6 text-center text-navy/60">No transactions yet.</p>
        ) : (
          transactions.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-3 border-b border-navy/10 py-3 last:border-0"
            >
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-mint/40 text-xl">
                {categoryIcons[t.category] ?? "✨"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{t.note}</p>
                <p className="text-sm text-navy/60">
                  {t.category} · {t.date}
                </p>
              </div>
              <p
                className={`font-extrabold ${t.type === "in" ? "text-emerald" : ""}`}
              >
                {t.type === "in" ? "+" : "−"}
                {formatEuro(t.amountCents)}
              </p>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
