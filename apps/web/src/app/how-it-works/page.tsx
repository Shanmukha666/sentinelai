import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BellRing,
  Bot,
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  SunMedium,
  Zap,
  MapPinned,
  TrendingUp,
  Sparkles,
  Target,
} from "lucide-react";

import { Shell } from "@/components/shell";

const pipeline = [
  {
    icon: Activity,
    title: "Sense",
    detail: "Sentinel combines tasks, deadlines, calendar load, weather, battery, location, and accepted agent output into one live context graph.",
  },
  {
    icon: BrainCircuit,
    title: "Reason",
    detail: "Specialist agents score risk, rank work, detect blockers, protect recovery, and explain each decision before action is taken.",
  },
  {
    icon: CalendarClock,
    title: "Schedule",
    detail: "The system turns priorities into focus blocks, rescue windows, reminders, and practical next steps that fit the current day.",
  },
  {
    icon: BellRing,
    title: "Act",
    detail: "Autonomous actions stay permissioned: you can accept reminders, calendar blocks, stakeholder drafts, and workflow changes.",
  },
];

const agents = [
  ["Scheduler Agent", "Finds focus windows, resolves conflicts, and protects deep work."],
  ["Task Prioritization Agent", "Ranks tasks by deadline risk, leverage, blockers, and energy fit."],
  ["Weather Agent", "Moves outdoor plans when rain, heat, or storms would create friction."],
  ["Location Intelligence Agent", "Uses geofences and commute context for timely reminders."],
  ["Deadline Rescue Agent", "Detects miss risk and creates scope, schedule, and escalation plans."],
  ["Knowledge Agent", "Indexes documents and answers questions through a RAG-ready memory layer."],
];

const readiness = [
  {
    icon: TrendingUp,
    title: "Your data, secured",
    detail: "Your tasks, sessions, and agent history are stored safely with full audit trails. Nothing changes without your action, and everything can be undone.",
  },
  {
    icon: Zap,
    title: "Reliable under the hood",
    detail: "Sentinel runs on a modern stack so it stays fast and responsive whether you're planning a solo day or coordinating with a team.",
  },
  {
    icon: Sparkles,
    title: "You always see why",
    detail: "Every recommendation comes with its reasoning, confidence level, and a clear next step you can accept or dismiss with one click.",
  },
];

const faqs = [
  {
    q: "Is my data private?",
    a: "All your tasks, context, and agent decisions stay in your workspace. Nothing is shared externally without your explicit action.",
  },
  {
    q: "Does Sentinel need calendar access?",
    a: "It works with your existing context today. Full Google Calendar sync is coming soon to auto-create and accept focus blocks.",
  },
  {
    q: "Can I reject an agent suggestion?",
    a: "Yes — every action Sentinel proposes requires your approval. Nothing changes in your schedule until you accept it.",
  },
];

const demoScript = [
  "Add a task or commitment you're worried about missing.",
  "Share your location or let Sentinel use your calendar context.",
  "Run the agent and review the decision trail it produces.",
  "Accept a suggested step and watch it appear live on your dashboard.",
];

export default function HowItWorksPage() {
  return (
    <Shell eyebrow="How Sentinel works" title="How Sentinel Works">
      <div className="grid gap-5 min-[1500px]:grid-cols-[minmax(0,1fr)_360px]">
        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-glow">
          <div className="border-b border-neutral-200 p-5 md:p-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-600">
              <Sparkles className="h-3.5 w-3.5" />
              AI executive operating system
            </div>
            <div className="mt-5 grid gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_320px] min-[1200px]:items-end">
              <div>
                <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-neutral-950 md:text-6xl">
                  From messy day to protected execution plan.
                </h1>
                <p className="mt-5 max-w-3xl text-base leading-8 text-neutral-600">
                  Sentinel watches your context, predicts what will fail, delegates reasoning to specialist agents, and converts the result into a schedule you can trust.
                </p>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex h-12 w-fit items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800"
              >
                Open dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 p-5 md:grid-cols-2 md:p-7 min-[1500px]:grid-cols-4">
            {pipeline.map((item) => (
              <div key={item.title} className="widget-card rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-950 text-white">
                  <item.icon className="h-5 w-5" />
                </div>
                <h2 className="mt-5 text-xl font-semibold text-neutral-950">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-neutral-600">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-5 border-t border-neutral-200 p-5 md:p-7 min-[1300px]:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
            <div>
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-cyan-600" />
                <h2 className="text-2xl font-semibold text-neutral-950">Agent team</h2>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {agents.map(([name, detail]) => (
                  <div key={name} className="rounded-2xl border border-neutral-200 bg-white p-4">
                    <p className="font-semibold text-neutral-950">{name}</p>
                    <p className="mt-2 text-sm leading-6 text-neutral-600">{detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-neutral-950 p-5 text-white">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase text-slate-400">Quick start</p>
                  <h2 className="mt-1 text-2xl font-semibold">Try it yourself</h2>
                </div>
                <Target className="h-5 w-5 text-cyan-300" />
              </div>
              <div className="mt-5 grid gap-3">
                {demoScript.map((step, index) => (
                  <div key={step} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-sm font-semibold text-neutral-950">
                      {index + 1}
                    </div>
                    <p className="text-sm leading-6 text-slate-200">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-neutral-200 p-5 md:p-7">
            <h2 className="mb-5 text-2xl font-semibold text-neutral-950">Built to last</h2>
            <div className="grid gap-4 lg:grid-cols-3">
              {readiness.map((item) => (
                <div key={item.title} className="widget-card rounded-2xl border border-neutral-200 bg-white p-5">
                  <item.icon className="h-5 w-5 text-neutral-500" />
                  <h2 className="mt-4 text-lg font-semibold text-neutral-950">{item.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-neutral-200 p-5 md:p-7">
            <h2 className="mb-5 text-2xl font-semibold text-neutral-950">Common questions</h2>
            <div className="grid gap-4 lg:grid-cols-3">
              {faqs.map((faq) => (
                <div key={faq.q} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
                  <p className="font-semibold text-neutral-950">{faq.q}</p>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="grid gap-5 content-start">
          <div className="widget-card rounded-2xl border border-neutral-200 bg-white p-5 shadow-glow">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-neutral-950">Why it works for you</h2>
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <div className="mt-4 grid gap-3 text-sm leading-6 text-neutral-600">
              <p>It solves a real problem you feel every day: missed deadlines, bad plans, and scattered commitments pulling you in different directions.</p>
              <p>Multiple specialist agents reason over your context, explain every decision, and always ask your permission before taking action.</p>
              <p>Your schedule updates in real time as you accept suggested steps — no manual re-planning needed.</p>
            </div>
          </div>

          <div className="widget-card rounded-2xl border border-neutral-200 bg-neutral-950 p-5 text-white shadow-glow">
            <div className="flex items-center gap-2">
              <MapPinned className="h-5 w-5 text-cyan-300" />
              <h2 className="text-xl font-semibold">Differentiator</h2>
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Most productivity apps wait for you to organize your work. Sentinel treats time, place, weather, battery, documents, and deadlines as live signals, then turns them into a clear plan.
            </p>
            <Link
              href="/dashboard"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 transition hover:text-cyan-200"
            >
              See it in action <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

              <div className="widget-card rounded-2xl border border-neutral-200 bg-white p-5 shadow-glow">
            <div className="flex items-center gap-2">
              <SunMedium className="h-5 w-5 text-amber-600" />
              <h2 className="text-xl font-semibold text-neutral-950">Coming soon</h2>
            </div>
            <div className="mt-4 grid gap-3 text-sm text-neutral-700">
              <p>Connect real Google Calendar OAuth to create and accept focus blocks directly in your calendar.</p>
              <p>One-click workspace reset so you can start fresh whenever you need a clean slate.</p>
              <p>Cloud deployment with Docker health checks — take Sentinel from local to production in a single command.</p>
            </div>
          </div>
        </aside>
      </div>
    </Shell>
  );
}
