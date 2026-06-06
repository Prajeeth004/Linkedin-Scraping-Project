from pydantic import BaseModel
from typing import List, Optional


class SearchRequest(BaseModel):
    company: str
    roles: List[str] = ["HR", "Talent Acquisition", "Project Manager"]
    max_results: int = 50


class ProfileResult(BaseModel):
    name: str
    role: str
    linkedin_url: str
    location: Optional[str] = ""
    linkedin_id: Optional[str] = ""
    company: Optional[str] = ""
    connections: Optional[str] = ""
    summary: Optional[str] = ""


class SearchResponse(BaseModel):
    company: str
    roles: List[str]
    total_found: int
    profiles: List[ProfileResult]
    credits_used: Optional[int] = 0


class CreditResponse(BaseModel):
    credits_remaining: Optional[int] = None
    credits_used: Optional[int] = None
    message: str = ""
