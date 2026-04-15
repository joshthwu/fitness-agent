// ── Profile ──────────────────────────────────────────
export interface Profile {
  id: number;
  username: string;
  age: number | null;
  gender: string | null;
  height_cm: number | null;
  fitness_goal: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfileUpdate {
  username: string;
  age?: number | null;
  gender?: string | null;
  height_cm?: number | null;
  fitness_goal?: string | null;
  notes?: string | null;
}

// ── InBody Logs ──────────────────────────────────────
export interface InBodyLog {
  id: number;
  measured_at: string;
  weight_kg: number;
  skeletal_muscle_mass_kg: number;
  body_fat_percentage: number;
  bmi: number | null;
  body_water_percentage: number | null;
  basal_metabolic_rate: number | null;
  notes: string | null;
  created_at: string;
}

export interface InBodyLogCreate {
  measured_at: string;
  weight_kg: number;
  skeletal_muscle_mass_kg: number;
  body_fat_percentage: number;
  bmi?: number | null;
  body_water_percentage?: number | null;
  basal_metabolic_rate?: number | null;
  notes?: string | null;
}

// ── Workout Sets ─────────────────────────────────────
export interface WorkoutSet {
  id: number;
  performed_at: string;
  muscle_group: string;
  exercise_name: string;
  set_number: number | null;
  weight_kg: number | null;
  reps: number | null;
  duration_seconds: number | null;
  rpe: number | null;
  notes: string | null;
  created_at: string;
}

export interface WorkoutSetCreate {
  performed_at: string;
  muscle_group: string;
  exercise_name: string;
  set_number?: number | null;
  weight_kg?: number | null;
  reps?: number | null;
  duration_seconds?: number | null;
  rpe?: number | null;
  notes?: string | null;
}

// ── Chat ─────────────────────────────────────────────
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  message: string;
  thread_id?: string;
}

export const MUSCLE_GROUPS = [
  "chest",
  "back",
  "shoulder",
  "legs",
  "arms",
  "core",
  "cardio",
  "other",
] as const;

export const MUSCLE_GROUP_LABELS: Record<string, string> = {
  chest: "胸",
  back: "背",
  shoulder: "肩",
  legs: "腿",
  arms: "手臂",
  core: "核心",
  cardio: "有氧",
  other: "其他",
};
