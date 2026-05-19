from __future__ import annotations

import sqlite3
from contextlib import contextmanager
from datetime import date
from pathlib import Path
from typing import Dict, List, Literal, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "leads.db"

PROPERTY_TYPES = ("Residential", "Commercial", "Industrial")
SOURCES = ("Website", "Referral", "Walk-in", "Social Media")
STATUSES = (
    "New Lead",
    "Contacted",
    "Site Visit Scheduled",
    "Proposal Sent",
    "Won",
    "Lost",
)


class LeadBase(BaseModel):
    full_name: str = Field(min_length=1, max_length=100)
    phone: str
    email: EmailStr
    location: str = Field(min_length=1, max_length=100)
    property_type: Literal["Residential", "Commercial", "Industrial"]
    system_size: float = Field(ge=1, le=100)
    source: Literal["Website", "Referral", "Walk-in", "Social Media"]

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        if not value.isdigit() or len(value) != 10:
            raise ValueError("Phone must be exactly 10 digits")
        return value


class LeadCreate(LeadBase):
    status: Literal[
        "New Lead",
        "Contacted",
        "Site Visit Scheduled",
        "Proposal Sent",
        "Won",
        "Lost",
    ] = "New Lead"


class LeadUpdate(LeadBase):
    status: Literal[
        "New Lead",
        "Contacted",
        "Site Visit Scheduled",
        "Proposal Sent",
        "Won",
        "Lost",
    ]


class LeadStatusUpdate(BaseModel):
    status: Literal[
        "New Lead",
        "Contacted",
        "Site Visit Scheduled",
        "Proposal Sent",
        "Won",
        "Lost",
    ]


class LeadResponse(LeadBase):
    id: int
    status: Literal[
        "New Lead",
        "Contacted",
        "Site Visit Scheduled",
        "Proposal Sent",
        "Won",
        "Lost",
    ]
    created_at: str
    updated_at: str

    model_config = ConfigDict(from_attributes=True)


class DashboardResponse(BaseModel):
    total_leads: int
    leads_by_status: Dict[
        Literal[
            "New Lead",
            "Contacted",
            "Site Visit Scheduled",
            "Proposal Sent",
            "Won",
            "Lost",
        ],
        int,
    ]
    conversion_rate: float
    recent_leads: List[LeadResponse]


SEED_DATA = [
    (
        "Rajesh Kumar",
        "9876543210",
        "rajesh@example.com",
        "Kochi",
        "Residential",
        5,
        "Website",
        "New Lead",
    ),
    (
        "Priya Menon",
        "8765432109",
        "priya@example.com",
        "Thrissur",
        "Commercial",
        20,
        "Referral",
        "Site Visit Scheduled",
    ),
    (
        "Arjun Nair",
        "7654321098",
        "arjun@example.com",
        "Trivandrum",
        "Industrial",
        50,
        "Walk-in",
        "Contacted",
    ),
    (
        "Sunitha Das",
        "6543210987",
        "sunitha@example.com",
        "Kozhikode",
        "Residential",
        8,
        "Social Media",
        "Proposal Sent",
    ),
    (
        "Mohammed Rafi",
        "9123456780",
        "rafi@example.com",
        "Kannur",
        "Commercial",
        30,
        "Website",
        "Won",
    ),
]


def row_to_dict(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "full_name": row["full_name"],
        "phone": row["phone"],
        "email": row["email"],
        "location": row["location"],
        "property_type": row["property_type"],
        "system_size": row["system_size"],
        "source": row["source"],
        "status": row["status"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


@contextmanager
def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS leads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name VARCHAR(100) NOT NULL,
                phone VARCHAR(10) NOT NULL,
                email VARCHAR(150) NOT NULL,
                location VARCHAR(100) NOT NULL,
                property_type VARCHAR(20) NOT NULL CHECK(property_type IN ('Residential', 'Commercial', 'Industrial')),
                system_size REAL NOT NULL CHECK(system_size >= 1 AND system_size <= 100),
                source VARCHAR(20) NOT NULL CHECK(source IN ('Website', 'Referral', 'Walk-in', 'Social Media')),
                status VARCHAR(30) NOT NULL DEFAULT 'New Lead' CHECK(status IN ('New Lead', 'Contacted', 'Site Visit Scheduled', 'Proposal Sent', 'Won', 'Lost')),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            """
        )
        conn.execute("CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_leads_location ON leads(location);")

        lead_count = conn.execute("SELECT COUNT(*) AS count FROM leads").fetchone()["count"]
        if lead_count == 0:
            conn.executemany(
                """
                INSERT INTO leads (
                    full_name, phone, email, location, property_type, system_size, source, status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                SEED_DATA,
            )


app = FastAPI(title="Solar Lead Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    init_db()


@app.post("/leads", response_model=LeadResponse, status_code=201)
def create_lead(payload: LeadCreate):
    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO leads (full_name, phone, email, location, property_type, system_size, source, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.full_name,
                payload.phone,
                payload.email,
                payload.location,
                payload.property_type,
                payload.system_size,
                payload.source,
                payload.status,
            ),
        )
        lead_id = cursor.lastrowid
        row = conn.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
        return row_to_dict(row)


@app.get("/leads", response_model=List[LeadResponse])
def get_leads(
    status: Optional[Literal["New Lead", "Contacted", "Site Visit Scheduled", "Proposal Sent", "Won", "Lost"]] = None,
    location: Optional[str] = None,
    start_date: Optional[date] = Query(default=None),
    end_date: Optional[date] = Query(default=None),
):
    query = "SELECT * FROM leads WHERE 1=1"
    params: list = []

    if status:
        query += " AND status = ?"
        params.append(status)
    if location:
        query += " AND location LIKE ?"
        params.append(f"%{location}%")
    if start_date:
        query += " AND DATE(created_at) >= DATE(?)"
        params.append(start_date.isoformat())
    if end_date:
        query += " AND DATE(created_at) <= DATE(?)"
        params.append(end_date.isoformat())

    query += " ORDER BY created_at DESC"

    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()
        return [row_to_dict(row) for row in rows]


@app.get("/leads/{lead_id}", response_model=LeadResponse)
def get_lead(lead_id: int):
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Lead not found")
        return row_to_dict(row)


@app.put("/leads/{lead_id}", response_model=LeadResponse)
def update_lead(lead_id: int, payload: LeadUpdate):
    with get_connection() as conn:
        existing = conn.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Lead not found")

        conn.execute(
            """
            UPDATE leads
            SET full_name = ?,
                phone = ?,
                email = ?,
                location = ?,
                property_type = ?,
                system_size = ?,
                source = ?,
                status = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (
                payload.full_name,
                payload.phone,
                payload.email,
                payload.location,
                payload.property_type,
                payload.system_size,
                payload.source,
                payload.status,
                lead_id,
            ),
        )
        row = conn.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
        return row_to_dict(row)


@app.patch("/leads/{lead_id}/status", response_model=LeadResponse)
def update_lead_status(lead_id: int, payload: LeadStatusUpdate):
    with get_connection() as conn:
        existing = conn.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Lead not found")

        conn.execute(
            """
            UPDATE leads
            SET status = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (payload.status, lead_id),
        )
        row = conn.execute("SELECT * FROM leads WHERE id = ?", (lead_id,)).fetchone()
        return row_to_dict(row)


@app.delete("/leads/{lead_id}", status_code=204)
def delete_lead(lead_id: int):
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM leads WHERE id = ?", (lead_id,))
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Lead not found")
    return None


@app.get("/dashboard", response_model=DashboardResponse)
def get_dashboard():
    with get_connection() as conn:
        total_leads = conn.execute("SELECT COUNT(*) AS count FROM leads").fetchone()["count"]

        status_counts = {
            status: 0
            for status in STATUSES
        }
        rows = conn.execute(
            "SELECT status, COUNT(*) AS count FROM leads GROUP BY status"
        ).fetchall()
        for row in rows:
            status_counts[row["status"]] = row["count"]

        won_count = status_counts["Won"]
        conversion_rate = (won_count / total_leads * 100) if total_leads > 0 else 0

        recent_rows = conn.execute(
            "SELECT * FROM leads ORDER BY created_at DESC LIMIT 5"
        ).fetchall()

        return {
            "total_leads": total_leads,
            "leads_by_status": status_counts,
            "conversion_rate": round(conversion_rate, 2),
            "recent_leads": [row_to_dict(row) for row in recent_rows],
        }
