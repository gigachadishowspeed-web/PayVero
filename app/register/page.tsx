"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthCard from "../components/AuthCard";

export default function RegisterPage() {
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push("/dashboard");
  }

  return (
    <AuthCard title="Create your account">
      <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
        <input
          type="text"
          required
          placeholder="Your name"
          className="rounded-xl border-2 border-navy/10 bg-background px-4 py-3 outline-none focus:border-emerald"
        />
        <input
          type="email"
          required
          placeholder="Email"
          className="rounded-xl border-2 border-navy/10 bg-background px-4 py-3 outline-none focus:border-emerald"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="Password (at least 8 characters)"
          className="rounded-xl border-2 border-navy/10 bg-background px-4 py-3 outline-none focus:border-emerald"
        />
        <button className="rounded-2xl bg-emerald px-6 py-3 font-bold text-white hover:opacity-90">
          Get started
        </button>
      </form>
      <p className="mt-5 text-center text-navy/60">
        Already a member?{" "}
        <Link href="/login" className="font-bold text-emerald">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}