from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "sqlite:///./fitness.db"
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    checkpointer_db_path: str = "checkpoints.db"

    model_config = {"env_file": ".env"}


settings = Settings()
