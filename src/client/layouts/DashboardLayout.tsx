import { Link, Outlet, useNavigate } from "react-router";
import Logo from "../components/Logo";
import Nav from "../components/Nav";

export default function DashboardLayout() {
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      navigate("/login");
    }
  }

  return (
    <div className="min-h-screen md:flex">
      <aside className="sticky top-0 hidden h-screen w-60 flex-col gap-1 bg-navy p-5 md:flex">
        <Link to="/" className="mb-6 flex items-center gap-3 px-2">
          <Logo size={36} />
          <span className="text-xl font-extrabold text-white">PayVero</span>
        </Link>
        <Nav variant="side" />
        <div className="flex-1" />
        <button
          type="button"
          onClick={handleLogout}
          className="cursor-pointer rounded-2xl px-4 py-3 text-left font-bold text-white/70 hover:bg-white/10"
        >
          ↩ Log out
        </button>
      </aside>

      <div className="flex-1 p-5 pb-28 md:p-8 md:pb-8">
        <div className="mx-auto max-w-4xl">
          <Outlet />
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-around bg-navy px-2 py-2 md:hidden">
        <Nav variant="tabs" />
      </nav>
    </div>
  );
}
