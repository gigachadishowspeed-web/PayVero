import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import AuthCard from "../components/AuthCard";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          data?.error ?? "Unable to create your account. Please try again.",
        );
      }

      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard title="Create your account">
      <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="rounded-xl border-2 border-navy/10 bg-background px-4 py-3 outline-none focus:border-emerald"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="rounded-xl border-2 border-navy/10 bg-background px-4 py-3 outline-none focus:border-emerald"
        />
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (at least 8 characters)"
          className="rounded-xl border-2 border-navy/10 bg-background px-4 py-3 outline-none focus:border-emerald"
        />
        {error && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="cursor-pointer rounded-2xl bg-emerald px-6 py-3 font-bold text-white hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? "Creating account..." : "Get started"}
        </button>
      </form>
      <p className="mt-5 text-center text-navy/60">
        Already a member?{" "}
        <Link to="/login" className="font-bold text-emerald">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
