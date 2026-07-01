"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Bot, Sparkles, LayoutDashboard, MoonStar, SunMedium } from "lucide-react";

import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/use-ui-store";

const tabs = [
  { id: "executive", label: "Executive" },
  { id: "analytics", label: "Analytics" },
  { id: "life", label: "Life" },
] as const;

type ViewMode = (typeof tabs)[number]["id"];

type ShellProps = {
  children: React.ReactNode;
  eyebrow?: string;
  title?: string;
};

export function Shell({ children, eyebrow = "Operational Surface", title }: ShellProps) {
  const pathname = usePathname();
  const viewMode = useUiStore((state) => state.viewMode);
  const setViewMode = useUiStore((state) => state.setViewMode);
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const crisisMode = useUiStore((state) => state.crisisMode);
  const toggleCrisisMode = useUiStore((state) => state.toggleCrisisMode);

  return (
    <div className="min-h-screen bg-aurora text-neutral-950">
      <div className="grid min-h-screen lg:grid-cols-[276px_minmax(0,1fr)]">
        <aside className="sticky top-0 hidden h-screen flex-col justify-between bg-neutral-950 p-5 text-[#f9f9f7] lg:flex">
          <div>
            <div className="flex items-center gap-3 border-b border-white/10 pb-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-neutral-950">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-neutral-400">Sentinel</p>
                <h1 className="text-base font-semibold text-[#f9f9f7]">Operations Desk</h1>
              </div>
            </div>

            <nav className="mt-10 space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setViewMode(tab.id as ViewMode)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition",
                    viewMode === tab.id
                      ? "bg-white text-neutral-950"
                      : "text-neutral-400 hover:bg-neutral-900 hover:text-[#f9f9f7]",
                  )}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
              <Link
                href="/how-it-works"
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition",
                  pathname === "/how-it-works" ? "bg-white text-neutral-950" : "text-neutral-400 hover:bg-neutral-900 hover:text-[#f9f9f7]",
                )}
              >
                <Sparkles className="h-4 w-4" />
                How it works
              </Link>
            </nav>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5">
            <div className="rounded-2xl bg-neutral-900 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-neutral-400">System</p>
              <p className="mt-2 text-sm leading-5 text-neutral-200">Live context, tasks, and agent output are unified into one operating view.</p>
            </div>
            <button
              onClick={toggleCrisisMode}
              className={cn(
                "flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition",
                crisisMode ? "bg-white text-neutral-950" : "bg-neutral-800 text-[#f9f9f7] hover:bg-neutral-700",
              )}
            >
              <Bell className="h-4 w-4" />
              {crisisMode ? "Crisis Active" : "Crisis Mode"}
            </button>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-20 border-b border-neutral-200 bg-[#f6f5f1]/95 px-4 py-4 backdrop-blur sm:px-5 xl:px-6 2xl:px-8">
            <div className="flex w-full flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-neutral-500">{eyebrow}</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-950 md:text-3xl">
                  {title ?? (viewMode === "executive" ? "Executive Dashboard" : viewMode === "analytics" ? "Analytics Dashboard" : "Life Dashboard")}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-xl border border-neutral-200 bg-white p-1 lg:hidden">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setViewMode(tab.id as ViewMode)}
                      className={cn(
                        "rounded-lg px-3 py-2 text-sm transition",
                        viewMode === tab.id ? "bg-neutral-950 text-[#f9f9f7]" : "text-neutral-500 hover:text-neutral-950",
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <Link
                  href="/how-it-works"
                  className={cn(
                    "flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 transition hover:border-neutral-950",
                    pathname === "/how-it-works" ? "border-neutral-950 text-neutral-950" : "",
                  )}
                >
                  <Sparkles className="h-4 w-4" />
                  How it works
                </Link>

                <button
                  onClick={toggleTheme}
                  className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 transition hover:border-neutral-950"
                >
                  {theme === "dark" ? <MoonStar className="h-4 w-4" /> : <SunMedium className="h-4 w-4" />}
                  {theme === "dark" ? "Dark" : "Light"}
                </button>

                <button
                  onClick={toggleCrisisMode}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition lg:hidden",
                    crisisMode ? "bg-neutral-950 text-[#f9f9f7]" : "border border-neutral-200 bg-white text-neutral-700",
                  )}
                >
                  <Bell className="h-4 w-4" />
                  {crisisMode ? "Crisis Active" : "Crisis"}
                </button>
              </div>
            </div>
          </header>

          <main className="dashboard-comfort w-full max-w-[1920px] mx-auto px-4 py-6 sm:px-5 xl:px-6 2xl:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
