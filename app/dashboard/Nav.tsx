"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/dashboard", label: "Home", icon: "🏡" },
  { href: "/dashboard/transactions", label: "Activity", icon: "💸" },
  { href: "/dashboard/budget", label: "Budget", icon: "🎯" },
  { href: "/dashboard/goals", label: "Goals", icon: "🌱" },
];

export default function Nav({ variant }: { variant: "side" | "tabs" }) {
  const pathname = usePathname();

  return (
    <>
      {items.map((item) => {
        const active = pathname === item.href;

        if (variant === "side") {
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 font-bold ${
                active ? "bg-emerald text-white" : "text-white/70 hover:bg-white/10"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 rounded-xl px-4 py-1.5 text-xs font-bold ${
              active ? "bg-emerald text-white" : "text-white/70"
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </>
  );
}