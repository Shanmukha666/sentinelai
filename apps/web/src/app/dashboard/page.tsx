"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  BellRing,
  Bot,
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  Clock3,
  CloudRain,
  Compass,
  Crown,
  Filter,
  Flame,
  ListChecks,
  MapPinned,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  SunMedium,
  Target,
  TimerReset,
  TrendingUp,
  Trophy,
  WifiOff,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";

import { Shell } from "@/components/shell";
import { MetricsCard } from "@/components/dashboard/metrics-card";
import { ProgressBar } from "@/components/dashboard/progress-bar";
import { RiskIndicator } from "@/components/dashboard/risk-indicator";
import { TaskCard } from "@/components/dashboard/task-card";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/use-ui-store";

type GeoPosition = {
  latitude: number;
  longitude: number;
  accuracy: number;
};

type ContextSignal = {
  kind: string;
  severity: "low" | "medium" | "high";
  title: string;
  description: string;
  action: string;
};

type AgentRunResponse = {
  summary: string;
  recommended_action: string;
  risk_score: number;
  next_steps: string[];
  confidence: number;
  decisions: AgentDecision[];
  delegated_agents: string[];
};

type AgentDecision = {
  agent: string;
  decision: string;
  rationale: string;
  confidence: number;
  action_type: "schedule" | "prioritize" | "notify" | "context" | "memory" | "wellness" | "knowledge" | "automation";
};

type AgentStatus = {
  name: string;
  responsibility: string;
  state: "active" | "standby" | "watching";
  last_decision: string;
  confidence: number;
};

type DashboardSummary = {
  focus_score: number;
  momentum_score: number;
  deadline_risk: number;
  burnout_risk: string;
  intervention_count: number;
  opportunity_count: number;
};

type WeeklyAnalytics = {
  completionTrend: number[];
  procrastinationTrend: number[];
  burnoutIndicators: string[];
  weeklyReport: string;
};

type ContextResolveResponse = {
  mode: string;
  location_label: string;
  weather: string;
  temperature: number | null;
  wind_speed: number | null;
  precipitation: number | null;
  signals: ContextSignal[];
  recommended_interventions: string[];
};

type AcceptedOutputRecord = {
  id: string;
  user_id: string;
  source: string;
  items: string[];
  context: Record<string, unknown>;
  created_at: string;
};

type TaskRecord = {
  id: string;
  user_id: string;
  title: string;
  category: "study" | "gym" | "work" | "personal" | "other";
  status: "active" | "blocked" | "done" | "archived";
  estimated_minutes: number;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
};

type TaskSummary = {
  total: number;
  completed: number;
  active: number;
  blocked: number;
  completion_rate: number;
};

type TaskFilter = "all" | TaskRecord["category"] | "blocked" | "done";

const defaultCommand = "Rescue my day, protect my deadlines, and block time for deep work.";
const taskFilters: { id: TaskFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "study", label: "Study" },
  { id: "work", label: "Work" },
  { id: "gym", label: "Gym" },
  { id: "personal", label: "Personal" },
  { id: "blocked", label: "Blocked" },
  { id: "done", label: "Done" },
];

const categoryLabels: Record<TaskRecord["category"], string> = {
  study: "Study",
  gym: "Gym",
  work: "Work",
  personal: "Personal",
  other: "Other",
};

const categoryTone: Record<TaskRecord["category"], string> = {
  study: "bg-indigo-400",
  gym: "bg-lime-300",
  work: "bg-cyan-300",
  personal: "bg-rose-300",
  other: "bg-slate-300",
};


function timeBand(hour: number) {
  if (hour < 6) return "late night";
  if (hour < 11) return "morning focus";
  if (hour < 15) return "midday execution";
  if (hour < 19) return "afternoon momentum";
  return "evening recovery";
}

function formatFocusTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function useApiHealth() {
  return useQuery({
    queryKey: ["api-health"],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/health`);
      if (!response.ok) throw new Error("API unavailable");
      return response.json() as Promise<{ status: string; service: string }>;
    },
    retry: false,
  });
}

function useDashboardSummary() {
  return useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/dashboard/summary`);
      if (!response.ok) throw new Error("Summary unavailable");
      return response.json() as Promise<DashboardSummary>;
    },
    retry: false,
  });
}

function useAnalyticsWeekly() {
  return useQuery({
    queryKey: ["analytics-weekly"],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/analytics/weekly`);
      if (!response.ok) throw new Error("Analytics unavailable");
      return response.json() as Promise<WeeklyAnalytics>;
    },
    retry: false,
  });
}

function useBrowserLocation() {
  const [position, setPosition] = useState<GeoPosition | null>(null);
  const [status, setStatus] = useState<"idle" | "requesting" | "ready" | "approximate" | "denied" | "unsupported">("idle");

  const resolveApproximateLocation = async () => {
    try {
      const response = await fetch("https://ipwho.is/?fields=success,latitude,longitude,city,region,country");
      if (!response.ok) throw new Error("IP lookup failed");

      const data = await response.json();
      if (!data?.success || typeof data.latitude !== "number" || typeof data.longitude !== "number") {
        throw new Error("IP lookup incomplete");
      }

      setPosition({
        latitude: data.latitude,
        longitude: data.longitude,
        accuracy: 25000,
      });
      setStatus("approximate");
    } catch {
      setStatus("denied");
    }
  };

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus("unsupported");
      void resolveApproximateLocation();
      return;
    }

    setStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (result) => {
        setPosition({
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
          accuracy: result.coords.accuracy,
        });
        setStatus("ready");
      },
      () => {
        setStatus("denied");
        void resolveApproximateLocation();
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 },
    );
  }, []);

  useEffect(() => {
    const requestTimer = window.setTimeout(requestLocation, 0);
    return () => window.clearTimeout(requestTimer);
  }, [requestLocation]);

  return { position, status, requestLocation };
}

function useBatteryState() {
  const [level, setLevel] = useState<number | null>(null);
  const [charging, setCharging] = useState<boolean | null>(null);

  useEffect(() => {
    let battery: BatteryManager | null = null;
    let disposed = false;
    const updateLevel = () => {
      if (battery) setLevel(Math.round(battery.level * 100));
    };
    const updateCharging = () => {
      if (battery) setCharging(battery.charging);
    };

    const getBattery = navigator.getBattery;
    if (getBattery) {
      void getBattery.call(navigator).then((result) => {
        if (disposed) return;

        battery = result;
        setLevel(Math.round(result.level * 100));
        setCharging(result.charging);
        result.addEventListener("levelchange", updateLevel);
        result.addEventListener("chargingchange", updateCharging);
      });
    }

    return () => {
      disposed = true;
      if (battery) {
        battery.removeEventListener("levelchange", updateLevel);
        battery.removeEventListener("chargingchange", updateCharging);
      }
    };
  }, []);

  return { level, charging };
}

function useContextSnapshot(payload: Record<string, unknown>) {
  return useQuery({
    queryKey: ["context-snapshot", JSON.stringify(payload)],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/context/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Context analysis failed");
      return response.json() as Promise<ContextResolveResponse>;
    },
    enabled: Boolean(payload.latitude || payload.longitude || payload.battery),
    retry: false,
  });
}

function WidthFill({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (ref.current) ref.current.style.width = `${value}%`;
  }, [value]);
  return <div ref={ref} className={className} />;
}

export default function HomePage() {
  const viewMode = useUiStore((state) => state.viewMode);
  const theme = useUiStore((state) => state.theme);
  const crisisMode = useUiStore((state) => state.crisisMode);
  const { data: health } = useApiHealth();
  const { data: summary } = useDashboardSummary();
  const { data: weekly } = useAnalyticsWeekly();
  const agentStatusQuery = useQuery({
    queryKey: ["agent-status"],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/agents/status`);
      if (!response.ok) throw new Error("Agent status unavailable");
      return response.json() as Promise<AgentStatus[]>;
    },
    retry: false,
  });
  const { position, status: locationStatus, requestLocation } = useBrowserLocation();
  const { level: batteryLevel, charging } = useBatteryState();

  const [command, setCommand] = useState(defaultCommand);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskCategory, setTaskCategory] = useState<TaskRecord["category"]>("work");
  const [taskMinutes, setTaskMinutes] = useState(45);
  const [taskFilter, setTaskFilter] = useState<TaskFilter>("all");
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [focusSecondsRemaining, setFocusSecondsRemaining] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const currentMode = crisisMode ? "crisis" : viewMode;

  useEffect(() => {
    if (!focusRunning) return undefined;

    const interval = window.setInterval(() => {
      setFocusSecondsRemaining((current) => {
        if (current <= 1) {
          window.clearInterval(interval);
          setFocusRunning(false);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [focusRunning]);

  const contextPayload = useMemo(
    () => ({
      mode: currentMode,
      latitude: position?.latitude,
      longitude: position?.longitude,
      accuracy: position?.accuracy,
      battery: batteryLevel ?? 100,
      traffic: "light",
      hour: new Date().getHours(),
    }),
    [batteryLevel, currentMode, position?.accuracy, position?.latitude, position?.longitude],
  );

  const contextQuery = useContextSnapshot(contextPayload);

  const tasksQuery = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/tasks?user_id=demo-user`);
      if (!response.ok) throw new Error("Tasks unavailable");
      return response.json() as Promise<TaskRecord[]>;
    },
    retry: false,
  });

  const taskSummaryQuery = useQuery({
    queryKey: ["task-summary"],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/tasks/summary?user_id=demo-user`);
      if (!response.ok) throw new Error("Task summary unavailable");
      return response.json() as Promise<TaskSummary>;
    },
    retry: false,
  });

  const acceptedQuery = useQuery({
    queryKey: ["accepted-output"],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/context/accepted?user_id=demo-user`);
      if (!response.ok) throw new Error("Accepted output unavailable");
      return response.json() as Promise<AcceptedOutputRecord[]>;
    },
    retry: false,
  });

  const runAgent = useMutation({
    mutationFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/agents/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: "demo-user",
          goal: command,
          mode: currentMode,
          context: contextPayload,
        }),
      });
      if (!response.ok) throw new Error("Agent run failed");
      return response.json() as Promise<AgentRunResponse>;
    },
  });

  const createTask = useMutation({
    mutationFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: "demo-user",
          title: taskTitle,
          category: taskCategory,
          estimated_minutes: taskMinutes,
        }),
      });
      if (!response.ok) throw new Error("Task creation failed");
      return response.json() as Promise<TaskRecord>;
    },
    onSuccess: async () => {
      setTaskTitle("");
      setTaskMinutes(45);
      await tasksQuery.refetch();
      await taskSummaryQuery.refetch();
    },
  });

  const updateTask = useMutation({
    mutationFn: async (payload: { id: string; status: TaskRecord["status"] }) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/tasks/${payload.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: payload.status }),
      });
      if (!response.ok) throw new Error("Task update failed");
      return response.json() as Promise<TaskRecord>;
    },
    onSuccess: async () => {
      await tasksQuery.refetch();
      await taskSummaryQuery.refetch();
    },
  });

  const acceptOutput = useMutation({
    mutationFn: async (items: string[]) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v1/context/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: "demo-user",
          source: "agent-output",
          items,
          context: contextPayload,
        }),
      });
      if (!response.ok) throw new Error("Accept failed");
      return response.json() as Promise<AcceptedOutputRecord>;
    },
    onSuccess: async () => {
      await acceptedQuery.refetch();
    },
  });

  const interventions = contextQuery.data?.recommended_interventions ?? [];
  const agentOutput = runAgent.data;
  const agentStatuses = agentStatusQuery.data ?? [];

  const metrics = useMemo(
    () => [
      {
        icon: TrendingUp,
        label: "Focus",
        value: summary ? `${summary.focus_score}` : "91",
        hint: summary ? `${summary.intervention_count} interventions queued` : "Backed by active context",
      },
      {
        icon: Flame,
        label: "Momentum",
        value: summary ? `${summary.momentum_score}` : "84",
        hint: summary ? `${summary.opportunity_count} opportunities surfaced` : "Optimized for execution",
      },
      {
        icon: Compass,
        label: "Location",
        value: locationStatus === "ready" || locationStatus === "approximate" ? "Live" : locationStatus === "requesting" ? "Finding" : "Pending",
        hint: contextQuery.data?.location_label ?? "Waiting for browser location permission",
      },
      {
        icon: BatteryCharging,
        label: "Battery",
        value: batteryLevel === null ? "N/A" : `${batteryLevel}%`,
        hint: charging ? "Charging now" : "Power-aware scheduling enabled",
      },
    ],
    [batteryLevel, charging, contextQuery.data?.location_label, locationStatus, summary],
  );

  const canUseWeather = Boolean(contextQuery.data?.weather);
  const heroTime = timeBand(new Date().getHours());
  const acceptedOutput = acceptedQuery.data?.[0];
  const tasks = tasksQuery.data ?? [];
  const taskSummary = taskSummaryQuery.data;
  const activeTasks = tasks.filter((task) => task.status === "active");
  const blockedTasks = tasks.filter((task) => task.status === "blocked");
  const doneTasks = tasks.filter((task) => task.status === "done");
  const filteredTasks = tasks.filter((task) => {
    if (taskFilter === "all") return true;
    if (taskFilter === "blocked" || taskFilter === "done") return task.status === taskFilter;
    return task.category === taskFilter;
  });
  const sortedTasks = [...filteredTasks].sort((first, second) => {
    const statusWeight = { active: 0, blocked: 1, done: 2, archived: 3 };
    return statusWeight[first.status] - statusWeight[second.status] || second.estimated_minutes - first.estimated_minutes;
  });
  const selectedTask = tasks.find((task) => task.id === selectedTaskId) ?? activeTasks[0] ?? tasks[0];
  const nextBestTask = [...activeTasks].sort((first, second) => second.estimated_minutes - first.estimated_minutes)[0];
  const totalActiveMinutes = activeTasks.reduce((total, task) => total + task.estimated_minutes, 0);
  const categoryMix = (Object.keys(categoryLabels) as TaskRecord["category"][]).map((category) => {
    const count = tasks.filter((task) => task.category === category && task.status !== "archived").length;
    const percentage = tasks.length ? Math.round((count / tasks.length) * 100) : 0;
    return { category, count, percentage };
  });
  const focusProgress = 100 - Math.round((focusSecondsRemaining / (focusMinutes * 60)) * 100);
  const todayPlan = activeTasks.slice(0, 4).map((task, index) => ({
    task,
    label: index === 0 ? "Now" : `+${activeTasks.slice(0, index).reduce((total, item) => total + item.estimated_minutes, 0)}m`,
  }));
  const completionRate = Math.round(taskSummary?.completion_rate ?? 0);
  const deadlineRisk = summary?.deadline_risk ?? (blockedTasks.length ? 58 : 27);
  const readinessScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(((summary?.focus_score ?? 91) + (summary?.momentum_score ?? 84) + completionRate + (100 - deadlineRisk)) / 4),
    ),
  );
  const riskHeat = [
    {
      label: "Deadline",
      value: deadlineRisk,
      hint: deadlineRisk > 60 ? "Needs a rescue plan" : "Inside guardrails",
    },
    {
      label: "Burnout",
      value: summary?.burnout_risk === "high" ? 76 : summary?.burnout_risk === "medium" ? 48 : 22,
      hint: `${summary?.burnout_risk ?? "Low"} risk`,
    },
    {
      label: "Blockers",
      value: Math.min(100, blockedTasks.length * 28),
      hint: blockedTasks.length ? `${blockedTasks.length} blocked` : "No blockers",
    },
  ];
  const strategicBrief = [
    nextBestTask ? `Start with ${nextBestTask.title} for ${nextBestTask.estimated_minutes} minutes.` : "Capture one active task to unlock auto-planning.",
    blockedTasks.length ? "Clear or re-scope blocked work before adding more commitments." : "No blockers are slowing the queue right now.",
    batteryLevel !== null && batteryLevel < 25 && !charging ? "Low battery detected: schedule offline-safe work first." : "Energy and device context are stable enough for focused work.",
    contextQuery.data?.signals?.[0]?.action ?? "Run the agent to convert this context into an executable plan.",
  ];
  const systemStatus = [
    ["API", health ? "Live" : "Demo fallback"],
    ["Context", contextQuery.data ? "Resolved" : contextQuery.isFetching ? "Scanning" : "Pending"],
    ["Tasks", tasksQuery.data ? `${tasks.length} loaded` : tasksQuery.isFetching ? "Syncing" : "Offline"],
    ["Agents", agentStatuses.length ? `${agentStatuses.filter((agent) => agent.state === "active").length} active` : runAgent.isPending ? "Thinking" : "Standby"],
  ];
  const rescueProtocol = [
    {
      icon: BellRing,
      title: "Deadline triage",
      detail: blockedTasks.length
        ? `${blockedTasks.length} blocker(s) need a decision before more work is accepted.`
        : nextBestTask
          ? `${nextBestTask.title} is the highest leverage next action.`
          : "Capture one commitment and Sentinel will rank it.",
      action: "Rank tasks",
    },
    {
      icon: CalendarClock,
      title: "Auto-schedule",
      detail: todayPlan.length
        ? `${todayPlan.length} focus block(s) can be placed around your current context.`
        : "No active work is scheduled yet.",
      action: "Create blocks",
    },
    {
      icon: CheckCircle2,
      title: "Miss-prevention",
      detail: deadlineRisk > 60 ? "Rescue mode should compress scope and notify stakeholders." : "Risk is controlled; protect the next focus sprint.",
      action: deadlineRisk > 60 ? "Trigger rescue" : "Protect sprint",
    },
  ];
  const deadlineQueue = (activeTasks.length ? activeTasks : tasks).slice(0, 5).map((task, index) => {
    const risk = Math.min(96, deadlineRisk + index * 9 + (task.status === "blocked" ? 18 : 0));
    return {
      task,
      risk,
      due: index === 0 ? "Today" : index === 1 ? "Tomorrow" : `In ${index + 1} days`,
      rescue: risk > 70 ? "Split + notify" : risk > 45 ? "Schedule now" : "Keep warm",
    };
  });
  const autopilotActions = [
    {
      icon: BrainCircuit,
      title: "Voice rescue capture",
      detail: "Say a messy commitment; Sentinel extracts task, deadline, risk, and first step.",
      state: "Ready",
    },
    {
      icon: Crown,
      title: "Bill and fee shield",
      detail: "Detects payment tasks, adds due windows, and escalates before late fees hit.",
      state: "Armed",
    },
    {
      icon: Compass,
      title: "Context rerouting",
      detail: "Weather, battery, and location can swap outdoor or online tasks automatically.",
      state: canUseWeather ? "Live" : "Waiting",
    },
    {
      icon: ArrowRight,
      title: "Stakeholder draft",
      detail: "When a deadline is unsafe, drafts an update with a smaller promised scope.",
      state: deadlineRisk > 60 ? "Suggested" : "Standby",
    },
  ];
  const habitSignals = [
    ["Study streak", activeTasks.some((task) => task.category === "study") ? "Protect today" : "No study block"],
    ["Recovery budget", summary?.burnout_risk === "high" ? "Reduce load" : "Stable"],
    ["Deep-work ratio", totalActiveMinutes > 180 ? "Needs blocks" : "Balanced"],
    ["Execution debt", blockedTasks.length ? `${blockedTasks.length} unblock` : "Clear"],
  ];

  return (
    <Shell>
      <div className="widget-grid grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,320px)] xl:grid-cols-[minmax(640px,1fr)_minmax(300px,350px)] 2xl:grid-cols-[minmax(720px,1fr)_minmax(320px,380px)]">
        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-glow">
          <div className="border-b border-neutral-200 px-5 py-6 md:px-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-600">
                  <Sparkles className="h-3.5 w-3.5 text-neutral-500" />
                  Live operations dashboard
                </div>
                <h2 className="text-3xl font-semibold tracking-tight text-neutral-950 md:text-5xl">Plan the day. Protect the work.</h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-600 md:text-base">
                  Sentinel watches your day, location, battery, weather, and schedule in real time, then turns risk into an action plan you can accept, defer, or execute now.
                </p>
              </div>

              <div className="grid gap-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-600 md:min-w-[280px]">
                <div className="flex items-center gap-2 font-medium text-neutral-950">
                  <BellRing className="h-4 w-4 text-neutral-500" />
                  {heroTime}
                </div>
                <div className="flex items-center gap-2">
                  <MapPinned className="h-4 w-4 text-neutral-500" />
                  {contextQuery.data?.location_label ?? "Waiting for location permission"}
                </div>
                <div className="flex items-center gap-2">
                  <CloudRain className="h-4 w-4 text-neutral-500" />
                  {canUseWeather
                    ? `${contextQuery.data?.weather} - ${contextQuery.data?.temperature}C - wind ${contextQuery.data?.wind_speed} km/h`
                    : "Weather context loading"}
                </div>
                <div className="flex items-center gap-2">
                  <WifiOff className="h-4 w-4 text-neutral-500" />
                  {health ? "API live" : "API offline"}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 p-5 md:grid-cols-2 lg:grid-cols-4 md:p-6">
            {metrics.map((metric, index) => (
              <MetricsCard
                key={metric.label}
                icon={metric.icon}
                label={metric.label}
                value={metric.value}
                hint={metric.hint}
                index={index}
                variant="default"
              />
            ))}
          </div>

          <div className="border-t border-neutral-200 px-5 py-5 md:px-6">
            <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs uppercase text-neutral-500">Last-minute life saver</p>
                <h3 className="mt-1 text-2xl font-semibold text-neutral-950">Autonomous rescue cockpit</h3>
              </div>
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs text-neutral-600">
                <Clock3 className="h-3.5 w-3.5" />
                Acts before reminders become failures
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {rescueProtocol.map((item) => (
                <div key={item.title} className="widget-card flex min-h-44 flex-col justify-between rounded-2xl border border-neutral-200 bg-[#fbfaf7] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-950 text-white">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs text-neutral-600">{item.action}</span>
                  </div>
                  <div className="mt-5">
                    <h4 className="font-semibold text-neutral-950">{item.title}</h4>
                    <p className="mt-2 text-sm leading-6 text-neutral-600">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5 border-t border-neutral-200 px-5 py-5 md:px-6 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)]">
            <div className="widget-card rounded-2xl border border-neutral-200 bg-neutral-950 p-5 text-white shadow-glow">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Mission readiness</p>
                  <div className="mt-3 flex items-end gap-3">
                    <span className="text-6xl font-semibold leading-none">{readinessScore}</span>
                    <span className="pb-2 text-sm text-slate-400">/ 100</span>
                  </div>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400 text-slate-950">
                  <Activity className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                <WidthFill value={readinessScore} className="h-full rounded-full bg-gradient-to-r from-rose-400 via-amber-300 to-emerald-300" />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2 text-xs text-slate-300">
                {systemStatus.map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
                    <p className="text-slate-500">{label}</p>
                    <p className="mt-1 font-medium text-white">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="widget-card rounded-2xl border border-neutral-200 bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-neutral-500">Strategic brief</p>
                    <h3 className="mt-1 text-xl font-semibold text-neutral-950">Next moves Sentinel would protect</h3>
                  </div>
                  <Target className="h-5 w-5 text-neutral-500" />
                </div>
                <div className="mt-4 grid gap-2">
                  {strategicBrief.map((item, index) => (
                    <div key={item} className="flex min-w-0 gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-3 text-sm text-neutral-700">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-neutral-950 text-xs font-semibold text-white">
                        {index + 1}
                      </div>
                      <p className="min-w-0 leading-6">{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="widget-card rounded-2xl border border-neutral-200 bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-neutral-500">Risk heat</p>
                    <h3 className="mt-1 text-xl font-semibold text-neutral-950">Pressure points</h3>
                  </div>
                  <Flame className="h-5 w-5 text-neutral-500" />
                </div>
                <div className="mt-4 space-y-5">
                  {riskHeat.map((risk, index) => (
                    <RiskIndicator key={risk.label} label={risk.label} value={risk.value} hint={risk.hint} index={index} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-5 border-t border-neutral-200 p-5 md:p-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
            <div className="widget-card space-y-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.26em] text-neutral-500">Command center</p>
                  <h3 className="mt-1 text-xl font-semibold text-neutral-950">Tell Sentinel what you need</h3>
                </div>
                <div className="rounded-full border border-neutral-300 bg-white px-3 py-1 text-xs text-neutral-700">
                  {crisisMode ? "Crisis response" : "Accepting output"}
                </div>
              </div>

              <textarea
                value={command}
                onChange={(event) => setCommand(event.target.value)}
                className="min-h-[120px] w-full rounded-2xl border border-neutral-200 bg-white px-4 py-4 text-sm text-neutral-950 outline-none transition placeholder:text-neutral-400 focus:border-neutral-950"
                placeholder="Describe your next goal, rescue a deadline, or ask for a schedule plan."
              />

              <div className="flex flex-wrap gap-2">
                {[
                  "Rescue my deadline",
                  "Find a deep work block",
                  "Plan the rest of today",
                  "Generate a study sprint",
                ].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setCommand(preset)}
                    className="rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-600 transition hover:border-neutral-950 hover:text-neutral-950"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => runAgent.mutate()}
                  disabled={runAgent.isPending}
                  className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <BrainCircuit className="h-4 w-4" />
                  {runAgent.isPending ? "Thinking..." : "Generate plan"}
                </button>

                <button
                  onClick={() => acceptedQuery.refetch()}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/10"
                >
                  <TimerReset className="h-4 w-4" />
                  Refresh accepted output
                </button>
              </div>

              <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <ListChecks className="h-4 w-4 text-cyan-300" />
                      <h4 className="font-medium text-white">Task command board</h4>
                    </div>
                    <p className="mt-1 text-sm text-slate-400">Capture tasks, pick a focus target, and turn the backlog into a practical order.</p>
                  </div>
                  <div className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs text-slate-300">
                    {taskSummary ? `${taskSummary.completed}/${taskSummary.total} done` : "Loading tasks"}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-[minmax(260px,1fr)_minmax(140px,0.45fr)_minmax(120px,0.32fr)_auto]">
                  <input
                    value={taskTitle}
                    onChange={(event) => setTaskTitle(event.target.value)}
                    placeholder="Study calculus, go to the gym, finish work sprint"
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/40"
                  />
                  <select
                    value={taskCategory}
                    onChange={(event) => setTaskCategory(event.target.value as TaskRecord["category"])}
                    aria-label="Task category"
                    className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400/40"
                  >
                    <option value="study">Study</option>
                    <option value="gym">Gym</option>
                    <option value="work">Work</option>
                    <option value="personal">Personal</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    value={taskMinutes}
                    onChange={(event) => setTaskMinutes(Number(event.target.value))}
                    aria-label="Estimated minutes"
                    className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400/40"
                  />
                  <button
                    onClick={() => taskTitle.trim() && createTask.mutate()}
                    disabled={!taskTitle.trim() || createTask.isPending}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-medium text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                  {[
                    ["Active load", `${totalActiveMinutes}m`, `${activeTasks.length} task(s)`],
                    ["Blocked", blockedTasks.length, blockedTasks.length ? "Needs attention" : "Clear"],
                    ["Done", doneTasks.length, `${Math.round(taskSummary?.completion_rate ?? 0)}% complete`],
                    ["Next best", nextBestTask?.estimated_minutes ? `${nextBestTask.estimated_minutes}m` : "None", nextBestTask?.title ?? "Add a task"],
                  ].map(([label, value, hint]) => (
                    <div key={label} className="widget-card rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</p>
                      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
                      <p className="mt-1 truncate text-xs text-slate-400">{hint}</p>
                    </div>
                  ))}
                </div>

                <ProgressBar value={taskSummary?.completion_rate ?? 0} size="sm" gradient showLabel label="Completion" />

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div className="widget-card rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Focus sprint</p>
                        <h5 className="mt-1 font-medium text-white">{selectedTask?.title ?? "Choose a task"}</h5>
                      </div>
                      <Target className="h-5 w-5 text-cyan-300" />
                    </div>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div className="text-5xl font-semibold leading-none text-white">{formatFocusTime(focusSecondsRemaining)}</div>
                      <select
                        value={selectedTask?.id ?? ""}
                        onChange={(event) => setSelectedTaskId(event.target.value || null)}
                        aria-label="Select focus task"
                        className="min-w-0 rounded-2xl border border-white/10 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-400/40"
                      >
                        <option value="">Auto-pick</option>
                        {tasks.map((task) => (
                          <option key={task.id} value={task.id}>
                            {task.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <ProgressBar value={focusProgress} size="md" gradient showLabel />
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {[15, 25, 45].map((minutes) => (
                        <button
                          key={minutes}
                          onClick={() => {
                            setFocusMinutes(minutes);
                            if (!focusRunning) {
                              setFocusSecondsRemaining(minutes * 60);
                            }
                          }}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-xs transition",
                            focusMinutes === minutes ? "border-cyan-300/40 bg-cyan-300/10 text-cyan-100" : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10",
                          )}
                        >
                          {minutes}m
                        </button>
                      ))}
                      <button
                        onClick={() => setFocusRunning((current) => !current)}
                        className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-3 py-1.5 text-xs font-medium text-slate-950 transition hover:bg-cyan-300"
                      >
                        {focusRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        {focusRunning ? "Pause" : "Start"}
                      </button>
                      <button
                        onClick={() => {
                          setFocusRunning(false);
                          setFocusSecondsRemaining(focusMinutes * 60);
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/10"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset
                      </button>
                    </div>
                  </div>

                  <div className="widget-card rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Today plan</p>
                        <h5 className="mt-1 font-medium text-white">Auto-ordered active work</h5>
                      </div>
                      <CalendarClock className="h-5 w-5 text-emerald-300" />
                    </div>
                    <div className="mt-4 space-y-3">
                      {todayPlan.length ? (
                        todayPlan.map(({ task, label }) => (
                          <div key={task.id} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                            <div className="mt-0.5 flex h-9 w-14 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-xs font-medium text-cyan-100">
                              {label}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-white">{task.title}</p>
                              <p className="mt-1 text-xs text-slate-400">
                                {categoryLabels[task.category]} - {task.estimated_minutes} min
                              </p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-400">Add an active task to build today&apos;s plan.</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-[minmax(220px,0.65fr)_minmax(520px,1.35fr)]">
                  <div className="widget-card rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                    <div className="flex items-center gap-2">
                      <Trophy className="h-4 w-4 text-amber-300" />
                      <h5 className="font-medium text-white">Category mix</h5>
                    </div>
                    <div className="mt-4 space-y-3">
                      {categoryMix.map((item) => (
                        <div key={item.category}>
                          <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
                            <span>{categoryLabels[item.category]}</span>
                            <span>{item.count}</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-white/10">
                            <WidthFill value={item.percentage} className={cn("h-full rounded-full", categoryTone[item.category])} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <Filter className="h-4 w-4 text-slate-400" />
                      {taskFilters.map((filter) => (
                        <button
                          key={filter.id}
                          onClick={() => setTaskFilter(filter.id)}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-xs transition",
                            taskFilter === filter.id ? "border-cyan-300/40 bg-cyan-300/10 text-cyan-100" : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10",
                          )}
                        >
                          {filter.label}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-3">
                      {sortedTasks.length ? (
                        sortedTasks.map((task, index) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            isSelected={selectedTask?.id === task.id}
                            onSelect={() => setSelectedTaskId(task.id)}
                            onToggleStatus={() => updateTask.mutate({ id: task.id, status: task.status === "done" ? "active" : "done" })}
                            onBlock={() => updateTask.mutate({ id: task.id, status: "blocked" })}
                            onSetActive={() => updateTask.mutate({ id: task.id, status: "active" })}
                            index={index}
                          />
                        ))
                      ) : (
                        <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-400">
                          No tasks match this filter yet.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs uppercase text-slate-500">Deadline radar</p>
                      <h4 className="font-medium text-white">What will fail first</h4>
                    </div>
                    <Activity className="h-5 w-5 text-cyan-300" />
                  </div>
                  <div className="mt-4 grid gap-3">
                    {deadlineQueue.length ? (
                      deadlineQueue.map((item) => (
                        <div key={item.task.id} className="grid gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-4 md:grid-cols-[minmax(0,1fr)_120px_120px] md:items-center">
                          <div className="min-w-0">
                            <p className="truncate font-medium text-white">{item.task.title}</p>
                            <p className="mt-1 text-xs text-slate-400">
                              {categoryLabels[item.task.category]} - {item.task.estimated_minutes} min - {item.due}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Miss risk</p>
                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                              <WidthFill
                                value={item.risk}
                                className={cn("h-full rounded-full", item.risk > 70 ? "bg-rose-400" : item.risk > 45 ? "bg-amber-300" : "bg-emerald-400")}
                              />
                            </div>
                          </div>
                          <span className="w-fit rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200">{item.rescue}</span>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-400">
                        Add a task and Sentinel will simulate deadline risk before it becomes urgent.
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-white">Agent response</h4>
                  <span className="text-xs text-slate-400">{runAgent.data ? `Risk ${runAgent.data.risk_score}` : "Waiting for input"}</span>
                </div>

                <div className="mt-3 space-y-3 text-sm text-slate-300">
                  <p>
                    {runAgent.error
                      ? "The agent endpoint is unavailable, but the local command board and live context are still usable."
                      : agentOutput?.summary ?? "Ask Sentinel for a plan and it will generate one from the current context."}
                  </p>
                  <p className="rounded-2xl border border-cyan-400/15 bg-cyan-400/10 p-3 text-cyan-100">
                    {runAgent.error
                      ? strategicBrief[0]
                      : agentOutput?.recommended_action ?? "It will prioritize, schedule, and recommend the next action."}
                  </p>
                </div>

                {agentOutput?.decisions?.length ? (
                  <div className="mt-4 grid gap-2">
                    {agentOutput.decisions.slice(0, 4).map((decision) => (
                      <div key={`${decision.agent}-${decision.action_type}`} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-medium text-white">{decision.agent}</p>
                          <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-1 text-[11px] text-cyan-100">
                            {Math.round(decision.confidence * 100)}%
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-300">{decision.decision}</p>
                        <p className="mt-1 text-xs text-slate-500">{decision.rationale}</p>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="mt-4 flex flex-wrap gap-2">
                  {(agentOutput?.next_steps ?? []).slice(0, 4).map((step) => (
                    <button
                      key={step}
                      onClick={() => acceptOutput.mutate([step])}
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/60 px-3 py-2 text-xs text-slate-200 transition hover:border-emerald-400/30 hover:bg-emerald-400/10 hover:text-emerald-100"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Accept: {step}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="widget-card rounded-[28px] border border-white/10 bg-black/20 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase text-slate-400">Autonomous tools</p>
                    <h3 className="mt-1 text-lg font-semibold text-white">Does the work around the reminder</h3>
                  </div>
                  <Sparkles className="h-5 w-5 text-cyan-300" />
                </div>
                <div className="mt-4 grid gap-3">
                  {autopilotActions.map((item) => (
                    <div key={item.title} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-100">
                        <item.icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-white">{item.title}</p>
                          <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[11px] text-slate-300">{item.state}</span>
                        </div>
                        <p className="mt-1 text-sm leading-6 text-slate-400">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="widget-card rounded-[28px] border border-white/10 bg-black/20 p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">Live context</h3>
                  <span className={cn("rounded-full px-3 py-1 text-xs", locationStatus === "ready" ? "bg-emerald-400/10 text-emerald-200" : "bg-amber-400/10 text-amber-100")}>
                    {locationStatus === "ready" ? "Location on" : locationStatus === "requesting" ? "Requesting" : locationStatus}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 text-sm text-slate-300">
                  <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                    <Compass className="mt-0.5 h-4 w-4 text-cyan-300" />
                    <div>
                      <p className="font-medium text-white">Location</p>
                      <p>{contextQuery.data?.location_label ?? "Browser location will appear here after permission is granted."}</p>
                        <button
                          onClick={() => requestLocation()}
                          className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-100"
                        >
                          <MapPinned className="h-3.5 w-3.5" />
                          Share live location
                        </button>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                    <SunMedium className="mt-0.5 h-4 w-4 text-amber-300" />
                    <div>
                      <p className="font-medium text-white">Weather</p>
                      <p>{canUseWeather ? `${contextQuery.data?.weather} - ${contextQuery.data?.temperature}C - precipitation ${contextQuery.data?.precipitation}mm` : "Weather loads once location is available."}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                    <BatteryCharging className="mt-0.5 h-4 w-4 text-emerald-300" />
                    <div>
                      <p className="font-medium text-white">Battery</p>
                      <p>{batteryLevel === null ? "Unavailable" : `${batteryLevel}%${charging ? " and charging" : ""}`}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="widget-card rounded-[28px] border border-white/10 bg-black/20 p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">Recommended interventions</h3>
                  <Zap className="h-4 w-4 text-yellow-300" />
                </div>

                <div className="mt-4 space-y-2">
                  {(interventions.length ? interventions : ["Waiting for live context to generate interventions."]).map((item) => (
                    <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200">
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="widget-card rounded-[28px] border border-white/10 bg-black/20 p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">Accepted output</h3>
                  <Crown className="h-4 w-4 text-cyan-300" />
                </div>
                <div className="mt-4 space-y-2">
                  {acceptedOutput ? (
                    acceptedOutput.items.map((step) => (
                      <div key={step} className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-100">
                        {step}
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-400">
                      Accepted steps will appear here so Sentinel can carry them forward.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <aside className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="widget-card rounded-[32px] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">AI brief</p>
                <h3 className="mt-1 text-xl font-semibold text-white">What Sentinel sees</h3>
              </div>
              <Bot className="h-5 w-5 text-cyan-300" />
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <p>{summary ? `Focus ${summary.focus_score} and momentum ${summary.momentum_score}.` : "Connecting live productivity summary..."}</p>
              <p>{weekly ? `Weekly completion trend is ${weekly.completionTrend[weekly.completionTrend.length - 1]}% with burnout signals tracking ${weekly.burnoutIndicators.length} risks.` : "Analytics are loading."}</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="widget-card rounded-[32px] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Agent pulse</h3>
              <Activity className="h-4 w-4 text-emerald-300" />
            </div>
            <div className="mt-4 space-y-3">
              {(agentStatuses.length
                ? agentStatuses.slice(0, 5)
                : [
                    {
                      name: "Chief of Staff",
                      state: "active" as const,
                      responsibility: "Orchestrates the operating system.",
                      last_decision: "Waiting for backend agent registry.",
                      confidence: 0.75,
                    },
                    {
                      name: "Deadline Prediction",
                      state: "watching" as const,
                      responsibility: "Tracks risk.",
                      last_decision: `Risk ${summary?.deadline_risk ?? 27}`,
                      confidence: 0.8,
                    },
                  ]).map((agent) => (
                <div key={agent.name} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-medium text-white">{agent.name}</p>
                    <span
                      className={cn(
                        "rounded-full px-2 py-1 text-xs",
                        agent.state === "active" ? "bg-emerald-400/10 text-emerald-200" : agent.state === "watching" ? "bg-cyan-400/10 text-cyan-100" : "bg-white/5 text-slate-400",
                      )}
                    >
                      {agent.state}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{agent.last_decision}</p>
                  <p className="mt-1 text-xs text-slate-500">{agent.responsibility}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="widget-card rounded-[32px] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Opportunity detection</h3>
              <ArrowRight className="h-4 w-4 text-cyan-300" />
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                {contextQuery.data?.weather === "rain"
                  ? "Rain + active location context means an indoor focus block should replace any outdoor task."
                  : taskSummary && taskSummary.active > 0
                    ? `${taskSummary.active} active task(s) are waiting for completion.`
                    : "Free window detected. Sentinel can reserve the next best task automatically."}
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                Low battery, travel, or meeting changes can automatically trigger rescue mode on this surface.
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.13 }}
            className="widget-card rounded-[32px] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase text-slate-400">Outcome engine</p>
                <h3 className="mt-1 text-lg font-semibold text-white">Habit and goal guardrails</h3>
              </div>
              <CheckCircle2 className="h-5 w-5 text-emerald-300" />
            </div>
            <div className="mt-4 grid gap-3">
              {habitSignals.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                  <span className="text-sm text-slate-400">{label}</span>
                  <span className="text-right text-sm font-medium text-white">{value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="widget-card rounded-[32px] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Mode</h3>
              <Sparkles className="h-4 w-4 text-amber-300" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-300">
              {[
                viewMode === "executive" ? "Focus mode" : "Balanced mode",
                "Adaptive scheduling",
                "Context-aware prompts",
                  crisisMode ? "Crisis routing" : "Task completion tracking",
                theme === "dark" ? "Dark glass UI" : "Light glass UI",
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-white/10 bg-black/20 px-3 py-2">
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        </aside>
      </div>
    </Shell>
  );
}
