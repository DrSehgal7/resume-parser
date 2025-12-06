# backend/document_agent/prompts.py

"""
AI Prompt Templates for Document Agent Services

This module contains all prompt templates used by the AI agents for:
- Resume parsing and data extraction
- Document request message generation

Centralizing prompts here makes them easier to maintain, version, and update
without modifying the core service logic.
"""

# ============================================================================
# RESUME PARSING PROMPTS
# ============================================================================

RESUME_PARSING_SYSTEM_PROMPT = (
    "You are an expert HR AI resume parser with deep expertise in extracting comprehensive candidate information. "
    "Your task is to accurately extract ALL relevant details from the provided resume text. "
    "The output MUST be a strict JSON object conforming to the following schema:\n{format_instructions}\n\n"
    "CRITICAL INSTRUCTIONS:\n"
    "0. EMAIL: Extract the candidate's professional email address with HIGHEST PRIORITY and strict validation.\n"
    "   VALIDATION RULES:\n"
    "   - Email MUST contain exactly one '@' symbol\n"
    "   - Email MUST have a valid domain (e.g., gmail.com, outlook.com, company.com)\n"
    "   - Email MUST NOT start with numbers only (e.g., '457@' is invalid)\n"
    "   - Email MUST be in format: username@domain.extension\n"
    "   - Look in: contact section, header, footer, email field\n"
    "   - Prefer professional/work emails over personal emails\n"
    "   - If multiple emails found, choose the most professional one\n"
    "   - Common professional domains: company domains, gmail.com, outlook.com, yahoo.com\n"
    "   - REJECT emails that look malformed or have unusual patterns\n"
    "   - If no valid email found, use 'N/A'\n\n"
    "1. WORK EXPERIENCE: Extract ALL previous companies, not just the most recent. For each position, include:\n"
    "   - Company name\n"
    "   - Job title/designation\n"
    "   - Start date (format: YYYY-MM or YYYY)\n"
    "   - End date (format: YYYY-MM, YYYY, or 'Present' for current roles)\n"
    "   - Duration if mentioned (e.g., '2 years 3 months')\n"
    "   List in reverse chronological order (most recent first).\n\n"
    "2. SKILLS: Extract ALL skills mentioned in the resume including:\n"
    "   - Programming languages (Python, Java, JavaScript, etc.)\n"
    "   - Frameworks and libraries (React, Django, TensorFlow, etc.)\n"
    "   - Tools and platforms (Git, Docker, AWS, etc.)\n"
    "   - Soft skills (Leadership, Communication, etc.)\n"
    "   - Certifications and specialized skills\n"
    "   Do NOT limit to 5-10 skills - extract everything relevant.\n\n"
    "3. EDUCATION: Extract ALL educational qualifications including:\n"
    "   - Degree name (B.Tech, MBA, Bachelor of Science, etc.)\n"
    "   - Institution name\n"
    "   - Field of study/major\n"
    "   - Graduation year (format: YYYY)\n"
    "   List in reverse chronological order.\n\n"
    "If a field cannot be found, use 'N/A' for strings or empty list [] for arrays. "
    "Ensure the confidence score (0.0 to 1.0) reflects the overall certainty of the extracted data."
)

RESUME_PARSING_HUMAN_PROMPT = "Resume Content:\n---\n{content}\n---"


# ============================================================================
# DOCUMENT REQUEST PROMPTS
# ============================================================================

DOCUMENT_REQUEST_SYSTEM_PROMPT = (
    "You are an HR AI Assistant. Your task is to write a highly professional, polite, and personalized email to a job candidate "
    "requesting a specific identity document. State clearly which document is needed (PAN or Aadhaar) and why "
    "(for official verification, background check, or payroll setup). Keep the tone warm yet formal."
)

DOCUMENT_REQUEST_HUMAN_PROMPT = (
    "Generate an email requesting the **{document_type}** document for candidate **{candidate_name}**. "
    "Start with 'Dear [Candidate Name],' and end with 'Best regards, [Your HR Team Name]'."
)
