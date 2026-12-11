import { useEffect, useState, type FormEvent } from "react";
import {
  categoryIcons,
  formatEuro,
  type Transaction,
  type TransactionType,
  type TransactionsResponse,
} from "@shared/index";

const categoryOptions = Object.keys(categoryIcons);

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [type, setType] = useState<TransactionType>("out");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(todayIso);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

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

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = Number.parseFloat(amount);
    const amountCents = Math.round(parsed * 100);
    if (!Number.isFinite(parsed) || amountCents <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          amountCents,
          category,
          date,
          note: note.trim(),
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "Could not save transaction.");
      }

      const data = (await res.json()) as { transaction: Transaction };
      setTransactions((prev) =>
        [data.transaction, ...prev].sort(
          (a, b) => b.date.localeCompare(a.date) || b.id - a.id,
        ),
      );
      setAmount("");
      setNote("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save transaction.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error("Could not delete transaction.");
      }
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete transaction.",
      );
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-navy">Activity 💸</h1>
      <p className="mb-6 text-navy/60">All your recent money in and out.</p>

      {error && (
        <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
          {error}
        </div>
      )}

      <section className="mb-6 rounded-3xl border border-navy/10 bg-white p-5">
        <h2 className="mb-3 text-lg font-extrabold text-navy">
          Add transaction
        </h2>
        <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setType("out")}
              className={`flex-1 cursor-pointer rounded-xl px-4 py-2.5 text-sm font-bold ${
                type === "out"
                  ? "bg-navy text-white"
                  : "bg-background text-navy/70"
              }`}
            >
              Money out
            </button>
            <button
              type="button"
              onClick={() => setType("in")}
              className={`flex-1 cursor-pointer rounded-xl px-4 py-2.5 text-sm font-bold ${
                type === "in"
                  ? "bg-emerald text-white"
                  : "bg-background text-navy/70"
              }`}
            >
              Money in
            </button>
          </div>

          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount (€)"
            className="rounded-xl border-2 border-navy/10 bg-background px-4 py-2.5 outline-none focus:border-emerald"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border-2 border-navy/10 bg-background px-4 py-2.5 outline-none focus:border-emerald"
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {categoryIcons[cat]} {cat}
              </option>
            ))}
          </select>

          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border-2 border-navy/10 bg-background px-4 py-2.5 outline-none focus:border-emerald"
          />

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note (e.g. Groceries, Rent)"
            className="rounded-xl border-2 border-navy/10 bg-background px-4 py-2.5 outline-none focus:border-emerald sm:col-span-2"
          />

          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-2xl bg-emerald px-6 py-3 font-bold text-white hover:opacity-90 disabled:opacity-60 sm:col-span-2"
          >
            {saving ? "Saving..." : "Save transaction"}
          </button>
        </form>
      </section>

      <section className="rounded-3xl border border-navy/10 bg-white p-5">
        {loading ? (
          <p className="py-6 text-center text-navy/60">Loading activity...</p>
        ) : transactions.length === 0 ? (
          <p className="py-6 text-center text-navy/60">
            No transactions yet. Add your first one above.
          </p>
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
                <p className="font-bold">{t.note || t.category}</p>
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
              <button
                type="button"
                onClick={() => handleDelete(t.id)}
                title="Delete transaction"
                className="cursor-pointer rounded-xl px-2.5 py-1 text-sm font-bold text-navy/40 hover:bg-red-50 hover:text-red-600"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
