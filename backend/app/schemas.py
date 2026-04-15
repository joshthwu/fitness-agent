from pydantic import BaseModel, Field


# ── Profile ──────────────────────────────────────────────

class ProfileUpdate(BaseModel):
    username: str
    age: int | None = None
    gender: str | None = None
    height_cm: float | None = None
    fitness_goal: str | None = None
    notes: str | None = None


class ProfileResponse(BaseModel):
    id: int
    username: str
    age: int | None
    gender: str | None
    height_cm: float | None
    fitness_goal: str | None
    notes: str | None
    created_at: str
    updated_at: str

    model_config = {"from_attributes": True}


# ── InBody Logs ──────────────────────────────────────────

class InBodyLogCreate(BaseModel):
    measured_at: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    weight_kg: float
    skeletal_muscle_mass_kg: float
    body_fat_percentage: float
    bmi: float | None = None
    body_water_percentage: float | None = None
    basal_metabolic_rate: int | None = None
    notes: str | None = None


class InBodyLogUpdate(BaseModel):
    measured_at: str | None = Field(default=None, pattern=r"^\d{4}-\d{2}-\d{2}$")
    weight_kg: float | None = None
    skeletal_muscle_mass_kg: float | None = None
    body_fat_percentage: float | None = None
    bmi: float | None = None
    body_water_percentage: float | None = None
    basal_metabolic_rate: int | None = None
    notes: str | None = None


class InBodyLogResponse(BaseModel):
    id: int
    measured_at: str
    weight_kg: float
    skeletal_muscle_mass_kg: float
    body_fat_percentage: float
    bmi: float | None
    body_water_percentage: float | None
    basal_metabolic_rate: int | None
    notes: str | None
    created_at: str

    model_config = {"from_attributes": True}


# ── Workout Sets ─────────────────────────────────────────

class WorkoutSetCreate(BaseModel):
    performed_at: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    muscle_group: str
    exercise_name: str
    set_number: int | None = None
    weight_kg: float | None = None
    reps: int | None = None
    duration_seconds: int | None = None
    rpe: int | None = Field(default=None, ge=1, le=10)
    notes: str | None = None


class WorkoutSetUpdate(BaseModel):
    performed_at: str | None = Field(default=None, pattern=r"^\d{4}-\d{2}-\d{2}$")
    muscle_group: str | None = None
    exercise_name: str | None = None
    set_number: int | None = None
    weight_kg: float | None = None
    reps: int | None = None
    duration_seconds: int | None = None
    rpe: int | None = Field(default=None, ge=1, le=10)
    notes: str | None = None


class WorkoutSetResponse(BaseModel):
    id: int
    performed_at: str
    muscle_group: str
    exercise_name: str
    set_number: int | None
    weight_kg: float | None
    reps: int | None
    duration_seconds: int | None
    rpe: int | None
    notes: str | None
    created_at: str

    model_config = {"from_attributes": True}
