import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  categoryIcons,
  formatEuro,
  type Transaction,
  type TransactionsResponse,
} from "@shared/index";
import { authClient } from "../lib/auth-client";

export default function DashboardPage() {
  const { data: session } = authClient.useSession();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadTransactions() {
      try {
        const res = await fetch("/api/transactions");
        if (!res.ok) {
          throw new Error("Could not load transactions.");
        }
        const data = (await res.json()) as TransactionsResponse;
        if (active) {
          setTransactions(data.transactions);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load transactions.",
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

  const firstName = session?.user.name?.trim().split(/\s+/)[0] || "there";

  const income = transactions
    .filter((t) => t.type === "in")
    .reduce((sum, t) => sum + t.amountCents, 0);
  const spent = transactions
    .filter((t) => t.type === "out")
    .reduce((sum, t) => sum + t.amountCents, 0);
  const left = income - spent;

  const byCategory: Record<string, number> = {};
  for (const t of transactions) {
    if (t.type === "out") {
      byCategory[t.category] = (byCategory[t.category] ?? 0) + t.amountCents;
    }
  }
  const categories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const biggest = categories[0]?.[1] ?? 1;

  const recent = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .slice(0, 5);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-navy">
            Hello, {firstName} 👋
          </h1>
          <p className="text-navy/60">Here is how your month is going.</p>
        </div>
        <Link
          to="/dashboard/transactions"
          className="rounded-2xl bg-emerald px-5 py-2.5 text-sm font-bold text-white hover:opacity-90"
        >
          + Add transaction
        </Link>
      </div>

      {error && (
        <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-28 animate-pulse rounded-3xl bg-navy/15" />
          <div className="h-28 animate-pulse rounded-3xl bg-navy/10" />
          <div className="h-28 animate-pulse rounded-3xl bg-navy/10" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-navy p-5 text-white">
              <p className="text-sm font-bold text-mint">Left this month</p>
              <p className="mt-1 text-3xl font-extrabold">{formatEuro(left)}</p>
            </div>
            <div className="rounded-3xl border border-navy/10 bg-white p-5">
              <p className="text-sm font-bold text-navy/60">Money in</p>
              <p className="mt-1 text-3xl font-extrabold text-emerald">
                {formatEuro(income)}
              </p>
            </div>
            <div className="rounded-3xl border border-navy/10 bg-white p-5">
              <p className="text-sm font-bold text-navy/60">Money out</p>
              <p className="mt-1 text-3xl font-extrabold">{formatEuro(spent)}</p>
            </div>
          </div>

          <div className="my-5 rounded-2xl bg-mint/40 p-4 font-semibold">
            {transactions.length === 0
              ? "Welcome to PayVero! Add your first income or expense in Activity to start tracking. 🌱"
              : left >= 0
                ? `You are ${formatEuro(left)} ahead this month. Keep it flowing. 🌿`
                : "Spending is a little ahead of income this month. A small tweak can bring it back."}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-3xl border border-navy/10 bg-white p-5">
              <h2 className="mb-4 text-lg font-extrabold">
                Where your money goes
              </h2>
              {categories.length === 0 ? (
                <p className="py-4 text-sm text-navy/60">
                  No spending recorded yet.
                </p>
              ) : (
                categories.map(([name, cents]) => (
                  <div key={name} className="mb-4 last:mb-0">
                    <div className="flex justify-between font-bold">
                      <span>
                        {categoryIcons[name] ?? "✨"} {name}
                      </span>
                      <span>{formatEuro(cents)}</span>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-navy/10">
                      <div
                        className="h-full rounded-full bg-emerald"
                        style={{ width: `${(cents / biggest) * 100}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </section>

            <section className="rounded-3xl border border-navy/10 bg-white p-5">
              <h2 className="mb-2 text-lg font-extrabold">Recent activity</h2>
              {recent.length === 0 ? (
                <p className="py-4 text-sm text-navy/60">
                  No activity yet.{" "}
                  <Link
                    to="/dashboard/transactions"
                    className="font-bold text-emerald"
                  >
                    Add your first transaction
                  </Link>
                </p>
              ) : (
                recent.map((t) => (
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
                  </div>
                ))
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
