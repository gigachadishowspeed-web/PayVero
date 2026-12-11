import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import AuthCard from "../components/AuthCard";
import { authClient } from "../lib/auth-client";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isPending && session) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const { error: signUpError } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (signUpError) {
        throw new Error(
          signUpError.message ??
            "Unable to create your account. Please try again.",
        );
      }

      navigate("/dashboard", { replace: true });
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
          autoComplete="name"
          className="rounded-xl border-2 border-navy/10 bg-background px-4 py-3 outline-none focus:border-emerald"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          autoComplete="email"
          className="rounded-xl border-2 border-navy/10 bg-background px-4 py-3 outline-none focus:border-emerald"
        />
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (at least 8 characters)"
          autoComplete="new-password"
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
