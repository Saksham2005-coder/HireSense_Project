from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import Optional
from app.services.pdf_parser import download_and_parse_pdf
from app.services.gemini_service import call_gemini
from app.services.job_fetcher import fetch_live_job_descriptions
from app.prompts.analysis_prompt import build_analysis_prompt
import logging
import random

logger = logging.getLogger(__name__)
router = APIRouter()

# Role → relevant skills pool
ROLE_SKILLS_MAP = {
    "Software Engineer":       ["System Design", "Data Structures & Algorithms", "Docker", "Kubernetes", "CI/CD", "AWS", "Microservices", "REST APIs", "SQL", "Git"],
    "Frontend Developer":      ["React.js", "TypeScript", "Next.js", "Tailwind CSS", "State Management (Zustand/Redux)", "Web Performance", "Accessibility (WCAG)", "GraphQL", "Testing (Jest)", "Figma"],
    "Backend Developer":       ["Node.js", "Django/FastAPI", "PostgreSQL", "Redis", "Docker", "REST/gRPC", "System Design", "Message Queues", "CI/CD", "Cloud (AWS/GCP)"],
    "Full Stack Developer":    ["React.js", "Node.js", "PostgreSQL", "Docker", "TypeScript", "Next.js", "Redis", "REST APIs", "CI/CD", "AWS"],
    "Data Scientist":          ["Python", "Machine Learning", "Deep Learning", "Pandas/NumPy", "SQL", "TensorFlow/PyTorch", "Data Visualization", "Statistics", "NLP", "Big Data (Spark)"],
    "ML Engineer":             ["PyTorch", "TensorFlow", "MLOps", "Kubeflow", "Feature Engineering", "Model Deployment", "Docker", "Python", "Distributed Training", "LLMs"],
    "DevOps Engineer":         ["Kubernetes", "Terraform", "CI/CD Pipelines", "Docker", "AWS/GCP/Azure", "Ansible", "Monitoring (Prometheus/Grafana)", "Linux", "Shell Scripting", "Security (IAM)"],
    "Cloud Architect":         ["AWS Solutions Architect", "Terraform", "Kubernetes", "Cost Optimization", "Networking (VPC)", "Security", "Serverless", "Multi-cloud Strategy", "IAM", "Disaster Recovery"],
    "Product Manager":         ["Agile/Scrum", "Product Roadmapping", "User Research", "A/B Testing", "Data Analytics", "SQL", "Figma", "Stakeholder Management", "OKRs", "Market Research"],
    "UI/UX Designer":          ["Figma", "User Research", "Prototyping", "Design Systems", "Usability Testing", "Accessibility", "Motion Design", "Information Architecture", "Wireframing", "A/B Testing"],
    "Android Developer":       ["Kotlin", "Jetpack Compose", "MVVM Architecture", "Retrofit", "Room DB", "Coroutines/Flow", "Firebase", "CI/CD", "Unit Testing", "Play Store Optimization"],
    "iOS Developer":           ["Swift", "SwiftUI", "UIKit", "Core Data", "Combine", "ARKit", "XCTest", "Firebase", "CI/CD (Fastlane)", "App Store Optimization"],
    "QA Engineer":             ["Selenium", "Cypress", "Appium", "API Testing (Postman)", "Performance Testing (JMeter)", "Python/Java", "CI/CD", "BDD (Cucumber)", "Test Planning", "JIRA"],
    "Security Engineer":       ["OWASP Top 10", "Penetration Testing", "SIEM", "IAM", "Zero Trust Architecture", "Network Security", "Cloud Security (AWS)", "Python", "Container Security", "Threat Modeling"],
    "Data Engineer":           ["Apache Spark", "Kafka", "Airflow", "dbt", "Snowflake/BigQuery", "Python", "SQL", "ETL Pipelines", "AWS/GCP", "Delta Lake"],
    "Blockchain Developer":    ["Solidity", "Ethereum/EVM", "Web3.js/Ethers.js", "Smart Contract Auditing", "Hardhat", "IPFS", "DeFi Protocols", "Rust", "Layer 2 Solutions", "NFT Standards"],
    "Site Reliability Engineer": ["Kubernetes", "Prometheus/Grafana", "SLO/SLA/SLI", "Chaos Engineering", "Terraform", "Incident Management", "Go/Python", "AWS", "Linux", "CI/CD"],
    "Business Analyst":        ["SQL", "Power BI/Tableau", "Requirements Gathering", "BPMN", "Stakeholder Management", "Agile", "Excel/Google Sheets", "Jira", "Process Mapping", "Data Analysis"],
}

DEFAULT_SKILLS = ["System Design", "Docker", "Cloud (AWS/GCP)", "CI/CD Pipelines", "REST APIs", "SQL", "Git", "Linux", "Testing", "Agile"]

EXPERIENCE_BULLETS = [
    ("Worked on backend development tasks", "Engineered RESTful APIs handling 80K+ daily requests, reducing P95 latency by 42% via query optimization and Redis caching"),
    ("Developed frontend components", "Built 15+ reusable React components with TypeScript, cutting UI development time by 30% across 3 product teams"),
    ("Worked on database design", "Designed normalized PostgreSQL schema supporting 5M+ records with sub-50ms query response times"),
    ("Participated in code reviews", "Led weekly code reviews for a 6-engineer team, reducing production bug rate by 28% quarter-over-quarter"),
    ("Fixed bugs and issues", "Resolved 40+ critical production issues, achieving 99.97% uptime SLA for a customer-facing payment service"),
]

RED_FLAGS_POOL = [
    {"type": "Missing Metrics", "description": "Bullet points lack quantifiable achievements (e.g., improved performance by X%)", "severity": "medium"},
    {"type": "Generic Summary", "description": "Professional summary is too vague and not tailored to the target role", "severity": "low"},
    {"type": "Unexplained Gap", "description": "Resume has an unexplained employment gap that may raise recruiter concerns", "severity": "medium"},
    {"type": "Keyword Mismatch", "description": "Resume uses outdated technology names that don't match current job description keywords", "severity": "high"},
    {"type": "Weak Action Verbs", "description": "Many bullets start with passive phrases like 'Responsible for' instead of strong action verbs", "severity": "low"},
    {"type": "Missing GitHub/Portfolio", "description": "No links to GitHub profile, portfolio, or live projects — critical for technical roles", "severity": "medium"},
    {"type": "Formatting Issues", "description": "Inconsistent date formatting and section ordering may confuse ATS parsers", "severity": "low"},
]

class AnalyseRequest(BaseModel):
    analysisId: str
    fileUrl: str
    jobRole: str
    targetCompany: Optional[str] = None
    userId: str

def _mock_result(job_role: str) -> dict:
    """Return a dynamic realistic mock analysis when all AI providers are unavailable."""
    # Random scores
    ats = random.randint(48, 78)
    hm  = random.randint(max(40, ats - 15), min(85, ats + 12))

    # Role-specific skills pool
    skills_pool = ROLE_SKILLS_MAP.get(job_role, DEFAULT_SKILLS)
    # Pick 3-5 random missing skills (never repeat)
    num_missing = random.randint(3, min(5, len(skills_pool)))
    chosen_skills = random.sample(skills_pool, num_missing)
    priorities = ["high", "high", "medium", "medium", "low"]
    missing_skills = [
        {
            "skill": skill,
            "demand_pct": random.randint(62, 94),
            "priority": priorities[i] if i < len(priorities) else "medium",
            "salary_impact_inr": random.choice([100000, 150000, 200000, 250000, 300000, 350000, 400000]),
        }
        for i, skill in enumerate(chosen_skills)
    ]

    # Random red flags (pick 1-3)
    num_flags = random.randint(1, 3)
    red_flags = random.sample(RED_FLAGS_POOL, num_flags)

    # Random suggestions
    num_suggestions = random.randint(1, 3)
    chosen_bullets = random.sample(EXPERIENCE_BULLETS, min(num_suggestions, len(EXPERIENCE_BULLETS)))
    suggestions = [
        {"section": "Experience", "original": orig, "rewritten": rewritten, "type": "quantify_impact"}
        for orig, rewritten in chosen_bullets
    ]
    suggestions.append({
        "section": "Skills",
        "original": f"Current skills section is missing key technologies for {job_role}",
        "rewritten": f"Add {', '.join(chosen_skills[:2])} to your skills section to match 80%+ of {job_role} job descriptions",
        "type": "add_skills"
    })

    # Salary (roughly scaled by ATS score)
    base_min = 600000 + (ats - 48) * 15000
    base_max = base_min + random.randint(300000, 600000)
    improved_min = base_min + random.randint(250000, 450000)
    improved_max = base_max + random.randint(400000, 700000)

    # Roadmap using top missing skills
    roadmap = [
        {
            "skill": chosen_skills[i] if i < len(chosen_skills) else "Cloud fundamentals",
            "week": i + 1,
            "resources": random.sample([
                "Official documentation", "YouTube tutorials", "Udemy course",
                "freeCodeCamp", "Google Cloud Skills Boost", "AWS Free Tier",
                "KodeKloud", "Coursera", "The Odin Project", "roadmap.sh"
            ], 2)
        }
        for i in range(min(3, len(chosen_skills)))
    ]

    fingerprints = [
        "Solid technical generalist with growth potential. Needs to better quantify impact with metrics.",
        "Strong domain knowledge but missing modern tooling experience expected at this level.",
        "Good foundational skills. Resume undersells contributions — needs stronger action verbs and numbers.",
        "Technically competent but resume lacks differentiation. Add projects or open-source contributions.",
        "Shows breadth across the stack but depth in core areas like system design needs strengthening.",
    ]

    return {
        "ats_score": ats,
        "hm_score": hm,
        "personality_fingerprint": random.choice(fingerprints),
        "missing_skills": missing_skills,
        "red_flags": red_flags,
        "suggestions": suggestions,
        "salary_range_before": {"min": base_min, "max": base_max, "currency": "INR"},
        "salary_range_after": {"min": improved_min, "max": improved_max, "currency": "INR"},
        "roadmap": roadmap,
        "_mock": True,
        "_mock_reason": "AI service quota exhausted — showing role-calibrated demo analysis."
    }


@router.post("/analyse")
async def analyse_resume(request: AnalyseRequest):
    """
    Full resume analysis pipeline:
    1. Parse PDF → extract text
    2. Fetch live JDs for the role
    3. Build Gemini prompt
    4. Call Gemini Flash (with HuggingFace fallback)
    5. Return structured JSON (or mock if all AI unavailable)
    """
    try:
        logger.info(f"[Analyse] Starting analysis {request.analysisId} for role: {request.jobRole}")

        # Step 1: Parse PDF
        parsed = await download_and_parse_pdf(request.fileUrl)
        if parsed["extraction_quality"] < 5:
            logger.warning("[Analyse] Warning: Low text extraction quality")

        # Step 2: Fetch live job data
        live_jds = await fetch_live_job_descriptions(request.jobRole, count=8)

        # Step 3: Build prompt
        prompt = build_analysis_prompt(
            resume_text=parsed["raw_text"],
            job_role=request.jobRole,
            company_type=request.targetCompany or "Indian Product Company",
            live_jds=live_jds,
        )

        # Step 4: Call Gemini Flash (with caching + HuggingFace fallback)
        try:
            result = call_gemini(prompt, use_cache=True, ttl=86400)
        except RuntimeError as ai_err:
            # Both Gemini and HuggingFace failed (quota exhausted / no token)
            logger.warning(f"[Analyse] All AI providers unavailable: {ai_err}. Returning mock result.")
            result = _mock_result(request.jobRole)

        # Step 5: Add metadata
        result["extraction_quality"] = parsed["extraction_quality"]
        result["sections_found"] = list(parsed["sections"].keys())

        logger.info(f"[Analyse] Complete — ATS: {result.get('ats_score')}, HM: {result.get('hm_score')}")
        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[Analyse] Failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
