"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthCard from "../components/AuthCard";

export default function LoginPage() {
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push("/dashboard");
  }

  return (
    <AuthCard title="Welcome back">
      <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
        <input
          type="email"
          required
          placeholder="Email"
          className="rounded-xl border-2 border-navy/10 bg-background px-4 py-3 outline-none focus:border-emerald"
        />
        <input
          type="password"
          required
          placeholder="Password"
          className="rounded-xl border-2 border-navy/10 bg-background px-4 py-3 outline-none focus:border-emerald"
        />
        <button className="rounded-2xl bg-emerald px-6 py-3 font-bold text-white hover:opacity-90">
          Log in
        </button>
      </form>
      <p className="mt-5 text-center text-navy/60">
        New here?{" "}
        <Link href="/register" className="font-bold text-emerald">
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}