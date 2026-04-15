from datetime import date, timedelta

from langchain_core.tools import tool
from sqlalchemy import func

from app.database import SessionLocal
from app.models import InBodyLog, Profile, WorkoutSet


def _get_db():
    db = SessionLocal()
    try:
        return db
    except Exception:
        db.close()
        raise


@tool
def get_profile() -> dict:
    """取得用戶的基本資料，包含健身目標和身體狀況備註。
    在提供個人化建議前，應先呼叫此工具了解用戶背景。"""
    db = _get_db()
    try:
        profile = db.query(Profile).first()
        if profile is None:
            return {"error": "用戶尚未建立個人檔案"}
        return {
            "username": profile.username,
            "age": profile.age,
            "gender": profile.gender,
            "height_cm": profile.height_cm,
            "fitness_goal": profile.fitness_goal,
            "notes": profile.notes,
        }
    finally:
        db.close()


@tool
def query_workouts(
    muscle_group: str | None = None,
    days: int = 7,
    exercise_name: str | None = None,
    limit: int = 50,
) -> list[dict]:
    """查詢訓練紀錄。可依肌群 (chest/back/shoulder/legs/arms/core/cardio/other)、
    天數範圍、動作名稱篩選。預設回傳最近 7 天的紀錄。"""
    db = _get_db()
    try:
        cutoff = (date.today() - timedelta(days=days)).isoformat()
        q = db.query(WorkoutSet).filter(WorkoutSet.performed_at >= cutoff)
        if muscle_group:
            q = q.filter(WorkoutSet.muscle_group == muscle_group)
        if exercise_name:
            q = q.filter(WorkoutSet.exercise_name.contains(exercise_name))
        rows = q.order_by(
            WorkoutSet.performed_at.desc(), WorkoutSet.set_number
        ).limit(limit).all()
        return [
            {
                "date": r.performed_at,
                "muscle_group": r.muscle_group,
                "exercise": r.exercise_name,
                "set": r.set_number,
                "weight_kg": r.weight_kg,
                "reps": r.reps,
                "duration_seconds": r.duration_seconds,
                "rpe": r.rpe,
                "notes": r.notes,
            }
            for r in rows
        ]
    finally:
        db.close()


@tool
def get_workout_summary(
    days: int = 30,
    muscle_group: str | None = None,
) -> dict:
    """取得訓練統計摘要，包含各肌群的訓練天數、總組數、平均 RPE。
    適合用來分析訓練頻率和強度分佈。"""
    db = _get_db()
    try:
        cutoff = (date.today() - timedelta(days=days)).isoformat()
        q = db.query(
            WorkoutSet.muscle_group,
            func.count(WorkoutSet.id).label("total_sets"),
            func.count(func.distinct(WorkoutSet.performed_at)).label("training_days"),
            func.avg(WorkoutSet.rpe).label("avg_rpe"),
            func.max(WorkoutSet.weight_kg).label("max_weight_kg"),
        ).filter(WorkoutSet.performed_at >= cutoff).group_by(WorkoutSet.muscle_group)

        if muscle_group:
            q = q.filter(WorkoutSet.muscle_group == muscle_group)

        rows = q.all()
        return {
            "period_days": days,
            "muscle_groups": [
                {
                    "muscle_group": r.muscle_group,
                    "total_sets": r.total_sets,
                    "training_days": r.training_days,
                    "avg_rpe": round(r.avg_rpe, 1) if r.avg_rpe else None,
                    "max_weight_kg": r.max_weight_kg,
                }
                for r in rows
            ],
        }
    finally:
        db.close()


@tool
def get_inbody_trend(days: int = 90) -> list[dict]:
    """取得 InBody 量測趨勢（體重、骨骼肌重、體脂率）。
    適合分析身體組成變化，預設回傳最近 90 天的資料。"""
    db = _get_db()
    try:
        cutoff = (date.today() - timedelta(days=days)).isoformat()
        rows = (
            db.query(InBodyLog)
            .filter(InBodyLog.measured_at >= cutoff)
            .order_by(InBodyLog.measured_at.asc())
            .all()
        )
        return [
            {
                "date": r.measured_at,
                "weight_kg": r.weight_kg,
                "skeletal_muscle_mass_kg": r.skeletal_muscle_mass_kg,
                "body_fat_percentage": r.body_fat_percentage,
                "bmi": r.bmi,
                "notes": r.notes,
            }
            for r in rows
        ]
    finally:
        db.close()


@tool
def get_recent_activity(days: int = 7) -> dict:
    """取得近 N 天的所有活動，包含訓練紀錄和 InBody 量測。
    適合快速了解用戶的近期狀況。"""
    db = _get_db()
    try:
        cutoff = (date.today() - timedelta(days=days)).isoformat()

        workouts = (
            db.query(WorkoutSet)
            .filter(WorkoutSet.performed_at >= cutoff)
            .order_by(WorkoutSet.performed_at.desc(), WorkoutSet.set_number)
            .all()
        )
        inbody = (
            db.query(InBodyLog)
            .filter(InBodyLog.measured_at >= cutoff)
            .order_by(InBodyLog.measured_at.desc())
            .all()
        )

        return {
            "period_days": days,
            "workouts": [
                {
                    "date": w.performed_at,
                    "muscle_group": w.muscle_group,
                    "exercise": w.exercise_name,
                    "set": w.set_number,
                    "weight_kg": w.weight_kg,
                    "reps": w.reps,
                    "rpe": w.rpe,
                }
                for w in workouts
            ],
            "inbody_logs": [
                {
                    "date": i.measured_at,
                    "weight_kg": i.weight_kg,
                    "skeletal_muscle_mass_kg": i.skeletal_muscle_mass_kg,
                    "body_fat_percentage": i.body_fat_percentage,
                }
                for i in inbody
            ],
        }
    finally:
        db.close()


ALL_TOOLS = [
    get_profile,
    query_workouts,
    get_workout_summary,
    get_inbody_trend,
    get_recent_activity,
]
