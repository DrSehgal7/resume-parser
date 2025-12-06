from django.db import models
from pydantic import BaseModel, Field
from typing import Optional

# Create your models here.

# --- Pydantic Schema for Structured Output ---

class WorkExperience(BaseModel):
    """Schema for a single work experience entry."""
    company: str = Field(description="Company name, e.g., 'Google Inc.'")
    title: str = Field(description="Job title/designation, e.g., 'Senior Software Engineer'")
    start_date: str = Field(description="Start date in format 'YYYY-MM' or 'YYYY', e.g., '2020-01' or '2020'")
    end_date: str = Field(description="End date in format 'YYYY-MM', 'YYYY', or 'Present' for current role")
    duration: Optional[str] = Field(default=None, description="Duration of employment, e.g., '2 years 3 months'")


class Education(BaseModel):
    """Schema for a single education entry."""
    degree: str = Field(description="Degree name, e.g., 'Bachelor of Science', 'MBA', 'B.Tech'")
    institution: str = Field(description="Name of the educational institution, e.g., 'Stanford University'")
    field_of_study: str = Field(description="Major/specialization, e.g., 'Computer Science', 'Business Administration'")
    graduation_year: str = Field(description="Year of graduation in format 'YYYY', e.g., '2018'")


class CandidateProfile(BaseModel):
    """Schema for extracted candidate information from a resume."""
    name: str = Field(description="The full name of the candidate, e.g., 'Alex R. Peterson'.")
    email: str = Field(description="The primary professional email address.")
    phone: str = Field(description="The primary phone number, standardized.")
    work_experience: list[WorkExperience] = Field(
        description="Complete work history with ALL previous companies, titles, and active years. List in reverse chronological order (most recent first)."
    )
    skills: list[str] = Field(
        description="Comprehensive list of ALL skills mentioned in the resume including technical skills, programming languages, frameworks, tools, soft skills, certifications, etc. Extract everything relevant."
    )
    education: list[Education] = Field(
        description="All educational qualifications including degrees, institutions, fields of study, and graduation years. List in reverse chronological order."
    )
    confidence_score: float = Field(description="A score (0.0 to 1.0) indicating the LLM's confidence in the extraction quality.")
