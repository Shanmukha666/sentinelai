import Link from "next/link";
import { ArrowRight, Bot, CalendarClock, CheckCircle2, Sparkles } from "lucide-react";

const highlights = [
  "Prioritize deadlines without visual noise",
  "Keep tasks, context, and agent output in one place",
  "Use a calm operations desk built for repeated daily use",
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f6f5f1] text-neutral-950">
      <div className="mx-auto grid min-h-screen w-full max-w-7xl gap-12 px-5 py-8 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-10">
        <section className="flex flex-col justify-between gap-12 py-6 lg:py-10">
          <nav className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-950 text-white">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">Sentinel AI</p>
                <p className="text-xs text-neutral-500">Operations Desk</p>
              </div>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 transition hover:border-neutral-950"
            >
              Open dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>

          <div className="max-w-3xl">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-700">
              <Sparkles className="h-4 w-4" />
              Calm planning for busy days
            </div>
            <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl">
              A cleaner command center for your time.
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-neutral-600">
              Sentinel turns tasks, live context, and AI recommendations into a quiet daily operating view with enough space to think.
            </p>
            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              {highlights.map((item) => (
                <div key={item} className="min-h-28 rounded-2xl border border-neutral-200 bg-white p-5">
                  <CheckCircle2 className="h-5 w-5 text-neutral-950" />
                  <p className="mt-4 text-sm leading-6 text-neutral-700">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 border-t border-neutral-200 pt-6 text-sm text-neutral-500 sm:grid-cols-3">
            <p>Focus-first layout</p>
            <p>Readable spacing</p>
            <p>Executive workflow ready</p>
          </div>
        </section>

        <section className="flex items-center justify-center py-6 lg:py-10">
          <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-[0_24px_80px_rgba(20,20,20,0.08)] md:p-8">
            <div className="mb-8 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-neutral-500">Welcome back</p>
                <h2 className="mt-2 text-2xl font-semibold">Sign in to Sentinel</h2>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100">
                <Bot className="h-5 w-5 text-neutral-700" />
              </div>
            </div>

            <div className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-neutral-700">Email</span>
                <input
                  type="email"
                  defaultValue="demo@sentinel.ai"
                  className="h-12 w-full rounded-xl border border-neutral-300 bg-[#fbfaf7] px-4 text-sm text-neutral-950 outline-none transition focus:border-neutral-950"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-neutral-700">Password</span>
                <input
                  type="password"
                  defaultValue="sentinel-demo"
                  className="h-12 w-full rounded-xl border border-neutral-300 bg-[#fbfaf7] px-4 text-sm text-neutral-950 outline-none transition focus:border-neutral-950"
                />
              </label>

              <Link
                href="/dashboard"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 px-4 text-sm font-semibold text-white transition hover:bg-neutral-800"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 rounded-2xl border border-neutral-200 bg-[#f6f5f1] p-5">
              <div className="flex items-center gap-3">
                <CalendarClock className="h-5 w-5 text-neutral-700" />
                <p className="font-medium">Today&apos;s workspace</p>
              </div>
              <p className="mt-3 text-sm leading-6 text-neutral-600">
                Open the dashboard to manage tasks, focus blocks, context, and accepted AI output.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
