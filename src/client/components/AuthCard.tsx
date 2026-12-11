import type { ReactNode } from "react";
import Logo from "./Logo";

export default function AuthCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-navy p-5">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <div className="flex items-center justify-center gap-3">
          <Logo size={40} />
          <span className="text-2xl font-extrabold text-navy">PayVero</span>
        </div>
        <p className="mt-1 text-center text-navy/60">
          Feel good about your money.
        </p>
        <h1 className="mt-6 text-xl font-extrabold text-navy">{title}</h1>
        {children}
      </div>
    </main>
  );
}
