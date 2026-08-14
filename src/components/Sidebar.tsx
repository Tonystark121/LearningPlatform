"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z" },
  { href: "/journey", label: "My Journey", icon: "M12 2 4.5 20.3l.7.7L12 18l6.8 3 .7-.7L12 2Z" },
  { href: "/tasks", label: "Tasks", icon: "M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z" },
  { href: "/checkin", label: "Check-in", icon: "M12 8v5l4 2 .8-1.5-3.3-1.7V8H12Zm0-6a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" },
  { href: "/discussions", label: "Discussions", icon: "M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z" },
  { href: "/resources", label: "Resources", icon: "M12 6.5a6 6 0 0 1 5-2.7c1.2 0 2.3.3 3 .8v13.6c-.7-.5-1.8-.8-3-.8a6 6 0 0 0-5 2.7 6 6 0 0 0-5-2.7c-1.2 0-2.3.3-3 .8V4.6c.7-.5 1.8-.8 3-.8a6 6 0 0 1 5 2.7Z" },
  { href: "/workspace", label: "Workspace", icon: "M16 11c1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3 1.3 3 3 3Zm-8 0c1.7 0 3-1.3 3-3S9.7 5 8 5 5 6.3 5 8s1.3 3 3 3Zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5c0-2.3-4.7-3.5-7-3.5Zm8 0h-1.2c1.1.8 1.9 1.9 1.9 3.5V19H23v-2.5c0-2.3-4.7-3.5-7-3.5Z" },
] as const;

export default function Sidebar({ userName }: { userName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1" aria-label="Main navigation">
      {NAV.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
              active
                ? "bg-accent-soft font-medium text-text"
                : "text-muted hover:bg-surface-raised hover:text-text"
            }`}
            aria-current={active ? "page" : undefined}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden fill="currentColor">
              <path d={item.icon} />
            </svg>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3 md:hidden">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-accent" aria-hidden />
          DevSwitch
        </Link>
        <button
          className="btn btn-ghost px-3"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M3 6h18v2H3V6Zm0 5h18v2H3v-2Zm0 5h18v2H3v-2Z" />
          </svg>
        </button>
      </div>
      {open && (
        <div className="border-b border-border p-3 md:hidden">
          {nav}
          <button onClick={logout} className="btn btn-ghost mt-2 w-full">
            Sign out
          </button>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border p-4 md:flex">
        <Link href="/dashboard" className="mb-6 flex items-center gap-2 px-2 font-semibold">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-accent" aria-hidden />
          DevSwitch
        </Link>
        {nav}
        <div className="mt-auto flex items-center gap-3 border-t border-border pt-4">
          <Avatar name={userName} size={32} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium">{userName}</div>
            <button
              onClick={logout}
              className="text-xs text-faint transition-colors hover:text-danger"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
