import os
import csv
import sqlite3
from typing import List
from models import ProfileResult

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "output")
DB_PATH = os.path.join(OUTPUT_DIR, "linkedin_contacts.db")

def init_storage():
    """Ensure output directory and SQLite database table exist."""
    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR)
        
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            role TEXT,
            company TEXT,
            location TEXT,
            linkedin_url TEXT UNIQUE,
            linkedin_id TEXT,
            connections TEXT,
            summary TEXT
        )
    ''')
    conn.commit()
    conn.close()

def save_to_csv_and_db(profiles: List[ProfileResult], company: str):
    """Save profiles to a CSV file in the output directory and insert into SQLite DB."""
    if not profiles:
        return

    init_storage()
    
    # 1. Save to CSV
    safe_company = "".join([c if c.isalnum() else "_" for c in company]).strip("_")
    csv_filename = os.path.join(OUTPUT_DIR, f"{safe_company}_contacts.csv")
    
    file_exists = os.path.exists(csv_filename)
    
    with open(csv_filename, mode="a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        if not file_exists:
            writer.writerow(["Name", "Role", "Company", "Location", "LinkedIn URL", "LinkedIn ID", "Connections", "Summary"])
            
        for p in profiles:
            writer.writerow([
                p.name, p.role, p.company or company, p.location, p.linkedin_url, p.linkedin_id, p.connections, p.summary
            ])
            
    # 2. Save to SQLite Database
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    for p in profiles:
        # Use INSERT OR IGNORE to prevent duplicate linkedin_url insertions if we run across same profiles
        cursor.execute('''
            INSERT OR IGNORE INTO contacts (
                name, role, company, location, linkedin_url, linkedin_id, connections, summary
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            p.name, p.role, p.company or company, p.location, p.linkedin_url, p.linkedin_id, p.connections, p.summary
        ))
        
    conn.commit()
    conn.close()
