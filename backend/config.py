from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    scrapingdog_api_key: str = ""
    app_name: str = "LinkedIn Contact Scraper"
    debug: bool = True
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
