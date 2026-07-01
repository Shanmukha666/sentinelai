export type TaskRecord = {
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