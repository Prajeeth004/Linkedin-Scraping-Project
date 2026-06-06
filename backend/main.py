from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
import asyncio
import re

from config import settings
from models import SearchRequest, SearchResponse, ProfileResult, CreditResponse
from scraper import search_linkedin_profiles
from exporter import generate_excel
from storage import save_to_csv_and_db

app = FastAPI(
    title="LinkedIn Contact Scraper API",
    description="Scrapes LinkedIn contacts for a given company and roles via Scrapingdog API.",
    version="1.0.0",
)

# CORS — allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "app": settings.app_name}


@app.get("/health", tags=["Health"])
def health():
    api_key_configured = bool(settings.scrapingdog_api_key)
    return {
        "status": "healthy",
        "api_key_configured": api_key_configured,
        "message": "API key is set" if api_key_configured else "⚠ API key not configured — set SCRAPINGDOG_API_KEY in backend/.env",
    }


@app.post("/search", response_model=SearchResponse, tags=["Scraper"])
async def search_contacts(req: SearchRequest):
    """
    Search LinkedIn for contacts at a company with given roles.
    Returns a list of profiles.
    """
    if not req.company.strip():
        raise HTTPException(status_code=400, detail="Company name cannot be empty.")
    if not req.roles:
        raise HTTPException(status_code=400, detail="At least one role must be specified.")
    if req.max_results < 1 or req.max_results > 200:
        raise HTTPException(status_code=400, detail="max_results must be between 1 and 200.")

    if not settings.scrapingdog_api_key:
        raise HTTPException(
            status_code=503,
            detail="Scrapingdog API key not configured. Please add SCRAPINGDOG_API_KEY to backend/.env and restart the server.",
        )

    try:
        profiles, credits_used = await search_linkedin_profiles(
            company=req.company.strip(),
            roles=req.roles,
            max_results=req.max_results,
        )
        # Store the fetched profiles to CSV and SQLite
        save_to_csv_and_db(profiles, req.company.strip())
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scraping failed: {str(e)}")

    return SearchResponse(
        company=req.company,
        roles=req.roles,
        total_found=len(profiles),
        profiles=profiles,
        credits_used=credits_used,
    )


@app.post("/export", tags=["Export"])
async def export_contacts(req: SearchRequest):
    """
    Search LinkedIn and directly return an Excel (.xlsx) file for download.
    """
    if not req.company.strip():
        raise HTTPException(status_code=400, detail="Company name cannot be empty.")

    if not settings.scrapingdog_api_key:
        raise HTTPException(
            status_code=503,
            detail="Scrapingdog API key not configured.",
        )

    try:
        profiles, credits_used = await search_linkedin_profiles(
            company=req.company.strip(),
            roles=req.roles,
            max_results=req.max_results,
        )
        # Store the fetched profiles to CSV and SQLite
        save_to_csv_and_db(profiles, req.company.strip())
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scraping failed: {str(e)}")

    if not profiles:
        raise HTTPException(status_code=404, detail="No profiles found for the given search criteria.")

    excel_bytes = generate_excel(profiles, req.company, req.roles)

    safe_company = re.sub(r"[^\w\-]", "_", req.company.strip())
    filename = f"linkedin_contacts_{safe_company}.xlsx"

    return Response(
        content=excel_bytes,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/export-results", tags=["Export"])
async def export_from_results(payload: dict):
    """
    Accept already-fetched profiles (from /search) and export them as Excel.
    Avoids re-calling the API — saves credits.
    """
    try:
        company = payload.get("company", "Unknown")
        roles = payload.get("roles", [])
        raw_profiles = payload.get("profiles", [])

        profiles = [ProfileResult(**p) for p in raw_profiles]
        excel_bytes = generate_excel(profiles, company, roles)

        safe_company = re.sub(r"[^\w\-]", "_", company)
        filename = f"linkedin_contacts_{safe_company}.xlsx"

        return Response(
            content=excel_bytes,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'},
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")


@app.get("/credits", response_model=CreditResponse, tags=["API Status"])
async def check_credits():
    """
    Check Scrapingdog API credit status.
    """
    import httpx
    api_key = settings.scrapingdog_api_key
    if not api_key:
        return CreditResponse(message="API key not configured")

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(
                "https://api.scrapingdog.com/account",
                params={"api_key": api_key},
            )
            resp.raise_for_status()
            data = resp.json()
            return CreditResponse(
                credits_remaining=data.get("remaining_credits") or data.get("credits_remaining"),
                credits_used=data.get("used_credits") or data.get("credits_used"),
                message="OK",
            )
    except Exception as e:
        return CreditResponse(message=f"Unable to fetch credits: {str(e)}")
