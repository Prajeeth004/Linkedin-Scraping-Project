import httpx
import asyncio
import re
from typing import List, Optional
from models import ProfileResult
from config import settings

SCRAPINGDOG_GOOGLE = "https://api.scrapingdog.com/google"

async def search_linkedin_profiles(
    company: str,
    roles: List[str],
    max_results: int = 50,
) -> tuple[List[ProfileResult], int]:
    """
    Search LinkedIn via Scrapingdog Google Search API for contacts at a given company
    matching the specified roles.
    Returns (list of ProfileResult, credits_used_estimate).
    """
    api_key = settings.scrapingdog_api_key
    if not api_key:
        raise ValueError(
            "Scrapingdog API key not configured. Set SCRAPINGDOG_API_KEY in backend/.env"
        )

    all_profiles: List[ProfileResult] = []
    credits_used = 0

    async with httpx.AsyncClient(timeout=60.0) as client:
        for role in roles:
            # e.g., site:linkedin.com/in "Project Manager" "Tesla"
            query = f'site:linkedin.com/in "{role}" "{company}"'
            page = 0
            per_role_limit = max_results // max(len(roles), 1)

            while len(all_profiles) < max_results:
                params = {
                    "api_key": api_key,
                    "query": query,
                    "page": str(page),
                    "results": 100
                }

                try:
                    response = await client.get(
                        SCRAPINGDOG_GOOGLE, params=params
                    )
                    response.raise_for_status()
                    data = response.json()
                    credits_used += 1
                except httpx.HTTPStatusError as e:
                    if e.response.status_code == 429:
                        raise ValueError("Scrapingdog API rate limit reached.")
                    elif e.response.status_code in (401, 403):
                        try:
                            err_json = e.response.json()
                            err_msg = err_json.get("message", "")
                            if err_msg:
                                raise ValueError(err_msg)
                        except Exception:
                            pass
                        raise ValueError("Invalid Scrapingdog API key. Please check your .env file.")
                    else:
                        raise ValueError(f"Scrapingdog API error: {e.response.status_code} - {e.response.text}")
                except ValueError:
                    raise
                except Exception as e:
                    raise ValueError(f"Network error calling Scrapingdog API: {str(e)}")

                results = data.get("organic_results", [])

                if not results:
                    break

                for res in results:
                    profile = _parse_google_result(res, role, company)
                    if profile and not _is_duplicate(profile, all_profiles):
                        all_profiles.append(profile)
                    if len(all_profiles) >= max_results:
                        break

                # Pagination logic
                if len(results) < 10 or len(all_profiles) >= per_role_limit * (roles.index(role) + 1):
                    break

                page += 1
                await asyncio.sleep(0.5)

    return all_profiles, credits_used


def _parse_google_result(res: dict, role: str, company: str) -> Optional[ProfileResult]:
    """Parse a Google SERP result into a ProfileResult."""
    try:
        linkedin_url = res.get("link", "")
        if "linkedin.com/in/" not in linkedin_url.lower():
            return None

        title = res.get("title", "")
        # Title usually looks like "John Doe - Manager - Company | LinkedIn"
        if " - " in title:
            name = title.split(" - ")[0].strip()
        elif " | " in title:
            name = title.split(" | ")[0].strip()
        else:
            name = title.strip()

        if not name or name.lower() == "linkedin":
            return None

        linkedin_id = ""
        match = re.search(r"linkedin\.com/in/([^/?#]+)", linkedin_url.lower())
        if match:
            linkedin_id = match.group(1)

        snippet = res.get("snippet", "")
        
        # Try to infer location lightly from common patterns before the dashes if possible, 
        # but safely fallback to empty.
        location = ""

        return ProfileResult(
            name=name,
            role=role, # We map it back to the role we searched for
            linkedin_url=linkedin_url,
            location=location,
            linkedin_id=linkedin_id,
            company=company,
            connections="",
            summary=str(snippet)[:500] if snippet else "",
        )
    except Exception:
        return None


def _is_duplicate(profile: ProfileResult, existing: List[ProfileResult]) -> bool:
    if profile.linkedin_url:
        for p in existing:
            if p.linkedin_url and p.linkedin_url == profile.linkedin_url:
                return True
    return False
