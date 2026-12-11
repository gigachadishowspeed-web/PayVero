import { Link } from "react-router";
import Logo from "../components/Logo";
import { authClient } from "../lib/auth-client";

export default function HomePage() {
  const { data: session } = authClient.useSession();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
      <div className="flex items-center gap-3">
        <Logo size={56} />
        <h1 className="text-4xl font-extrabold text-navy">PayVero</h1>
      </div>
      <p className="text-lg text-navy/70">Feel good about your money.</p>
      <div className="mt-4 flex gap-3">
        {session ? (
          <Link
            to="/dashboard"
            className="rounded-2xl bg-emerald px-6 py-3 font-bold text-white hover:opacity-90"
          >
            Go to dashboard
          </Link>
        ) : (
          <>
            <Link
              to="/register"
              className="rounded-2xl bg-emerald px-6 py-3 font-bold text-white hover:opacity-90"
            >
              Get started
            </Link>
            <Link
              to="/login"
              className="rounded-2xl border-2 border-emerald px-6 py-3 font-bold text-emerald"
            >
              Log in
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
