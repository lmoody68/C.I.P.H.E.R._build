import sys
import time
import threading
import os
from datetime import datetime, timezone

"""Interactive C.I.P.H.E.R. demo with optional audio I/O."""

# Audio can cause issues on headless or sandboxed environments, so allow opt-out.
AUDIO_ENABLED = os.getenv("CIPHER_ENABLE_AUDIO", "0") == "1"

try:
    import speech_recognition as sr  # noqa: F401
except Exception:
    sr = None
    AUDIO_ENABLED = False

try:
    import pyttsx3  # noqa: F401
except Exception:
    pyttsx3 = None
    AUDIO_ENABLED = False
from sqlalchemy import create_engine, Column, String, DateTime, JSON
from sqlalchemy.orm import declarative_base, sessionmaker

from interview_engine import InterviewEngine
from grading_engine import GradingEngine, DOMAIN_KEYWORDS
from technical_resolution_engine import TechnicalResolutionEngine
from cybersecurity_resolution_engine import CybersecurityResolutionEngine
from multi_llm_provider import MultiLLMProvider
from modules.job_intelligence import JobScraperOrchestrator
from spell_checker import get_default_service

# =========================
# DATABASE SETUP FOR SESSION LOGGING (Cloud-Ready)
# =========================
Base = declarative_base()

# Cloud-ready: use environment variable for DB URL, fallback to SQLite locally
db_url = os.getenv("CIPHER_DB_URL", "sqlite:///cipher_sessions.db")
engine = create_engine(db_url, echo=False)
SessionLocal = sessionmaker(bind=engine)

class ResolutionSession(Base):
    __tablename__ = "resolution_sessions"
    session_id = Column(String, primary_key=True, index=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    issue_type = Column(String)
    summary = Column(String)
    resolution_paths = Column(JSON)

Base.metadata.create_all(bind=engine)

# =========================
# PROVIDER MANAGEMENT
# =========================
class ProviderError(Exception):
    pass

class BaseProvider:
    name = "BaseProvider"
    network_required = False

    def validate(self):
        return True

    def invoke(self, *args, **kwargs):
        raise NotImplementedError

class LocalProvider(BaseProvider):
    name = "Local (Offline)"
    network_required = False

    def invoke(self, *args, **kwargs):
        return "Local provider active (no external calls)."

class ClaudeMCPProvider(BaseProvider):
    """STUB ONLY — DO NOT ENABLE NETWORK ACCESS"""
    name = "Claude MCP (DISABLED)"
    network_required = True

    def validate(self):
        raise ProviderError(
            "Claude MCP provider is stubbed but hard-blocked. "
            "Network access is not yet implemented."
        )

    def invoke(self, *args, **kwargs):
        raise ProviderError("Claude MCP invocation blocked.")

class ProviderRegistry:
    def __init__(self):
        self.providers = {
            "local": LocalProvider(),
            "claude_mcp": ClaudeMCPProvider()
        }
        self.active_provider_key = "local"

    def list_providers(self):
        return self.providers

    def set_active(self, key: str):
        if key not in self.providers:
            raise ProviderError("Invalid provider selection.")
        provider = self.providers[key]
        provider.validate()
        self.active_provider_key = key

    def get_active(self):
        return self.providers[self.active_provider_key]

PROVIDER_REGISTRY = ProviderRegistry()
# Surface LLM provider readiness (env-driven keys) for status display.
LLM_STATUS = MultiLLMProvider(enable_free_only=True)

# =========================
# TOGGLE OPTIONS
# =========================
VOICE_HINTS_ENABLED = False

# =========================
# VOICE ENGINE SETUP
# =========================
if AUDIO_ENABLED and pyttsx3 is not None:
    try:
        tts_engine = pyttsx3.init()
        tts_engine.setProperty("rate", 175)
    except Exception:
        # If audio init fails, fall back to text-only mode.
        AUDIO_ENABLED = False
        tts_engine = None
else:
    tts_engine = None

def speak(text: str):
    print(f"\n[C.I.P.H.E.R.] {text}")
    if AUDIO_ENABLED and tts_engine is not None:
        try:
            tts_engine.say(text)
            tts_engine.runAndWait()
        except Exception:
            pass

def listen(timeout=6):
    if not AUDIO_ENABLED or sr is None:
        return None
    r = sr.Recognizer()
    try:
        with sr.Microphone() as source:
            print("\n[Listening...]")
            r.adjust_for_ambient_noise(source, duration=0.5)
            audio = r.listen(source, timeout=timeout)
            return r.recognize_google(audio)
    except Exception:
        return None

# =========================
# HEART MONITOR STARTUP
# =========================
ANSI = os.getenv("CIPHER_COLOR", "1") == "1"

def _pulse_text(text: str, beat_idx: int) -> str:
    # Heartbeat-style pulse for each letter in C.I.P.H.E.R.
    # Intensify a single letter per frame, with subtle glow effect.
    out = []
    for i, ch in enumerate(text):
        if not ANSI:
            out.append(ch)
            continue
        if ch.isalpha() and i == beat_idx:
            # Bright cyan pulse with bold
            out.append("\033[1;96m" + ch + "\033[0m")
        else:
            # Dim cyan baseline
            out.append("\033[2;36m" + ch + "\033[0m")
    return "".join(out)

def heartbeat_banner(stop_event):
    label = "C.I.P.H.E.R."
    beat = 0
    while not stop_event.is_set():
        pulse = _pulse_text(label, beat)
        bar_phase = (beat % 4)
        bar = ["▁", "▂", "▅", "█"][bar_phase] if ANSI else ["-", "=", "#", "■"][bar_phase]
        sys.stdout.write(f"\r{pulse}  [{bar}{bar}{bar}{bar}{bar}     ]")
        sys.stdout.flush()
        time.sleep(0.12)
        beat = (beat + 1) % len(label)

def startup_sequence():
    os.system("cls" if os.name == "nt" else "clear")
    stop_event = threading.Event()
    t = threading.Thread(target=heartbeat_banner, args=(stop_event,))
    t.start()
    time.sleep(4.5)
    stop_event.set()
    t.join()
    print("\n\nC.I.P.H.E.R. ONLINE")
    speak("Systems online. Cognitive Interview and Processing Engine ready.")

# =========================
# AUTOMATIC DOMAIN SELECTION
# =========================
def select_domains_from_text(text: str, top_n: int = 2) -> list:
    text = text.lower()
    text = ''.join([c if c.isalnum() or c.isspace() else ' ' for c in text])
    domain_scores = {}
    for domain, keywords in DOMAIN_KEYWORDS.items():
        matches = sum(1 for kw in keywords if kw.lower() in text)
        domain_scores[domain] = matches
    sorted_domains = sorted(domain_scores.items(), key=lambda x: x[1], reverse=True)
    selected = [domain for domain, score in sorted(domain_scores.items(), key=lambda x: x[1], reverse=True) if score > 0]
    return selected[:top_n] if selected else ["General IT"]

# =========================
# MOCK INTERVIEW MODULE
# =========================
def mock_interview():
    global VOICE_HINTS_ENABLED
    speak("Mock Interview Module initialized.")

    print("\nActive Provider:", PROVIDER_REGISTRY.get_active().name)

    print("\nSelect input method:")
    print("1. Paste resume text")
    print("2. Paste job description")
    print("3. Select job role only")

    choice = input("\nSelection: ").strip()
    resume_text = ""
    job_text = ""

    if choice == "1":
        speak("Paste your resume text. Press Enter twice when finished.")
        resume_text = sys.stdin.read()
    elif choice == "2":
        speak("Paste the job description. Press Enter twice when finished.")
        job_text = sys.stdin.read()
    else:
        speak("Select a job role.")
        job_text = input("Job Role: ")
        # Auto spell-check role input (non-destructive if no suggestions)
        sc = get_default_service()
        if sc.is_available():
            findings = sc.find_misspellings(job_text)
            if findings:
                mapping = {it["word"]: (it["suggestions"][0] if it["suggestions"] else it["word"]) for it in findings}
                corrected = sc.apply_corrections(job_text, mapping)
                if corrected != job_text:
                    print(f"(Auto-corrected: '{job_text}' → '{corrected}')")
                    job_text = corrected

    engine = InterviewEngine(
        resume_text=resume_text,
        job_title=job_text,
        job_description=job_text
    )

    combined_text = f"{resume_text} {job_text}"
    domains = select_domains_from_text(combined_text, top_n=2)
    engine.select_domains(domains=domains)

    word_count = len(combined_text.split())
    num_questions = 7 if word_count > 150 else 5 if word_count > 50 else 3
    questions_per_domain = max(1, min(num_questions, 10 // len(domains)))

    engine.generate_questions(questions_per_domain=questions_per_domain)

    for idx, q in enumerate(engine.questions, 1):
        speak(f"Question {idx}. {q}")
        if VOICE_HINTS_ENABLED:
            hint = engine.get_hint(q)
            if hint:
                speak(f"Hint: {hint}")
        response = listen() or input("Type answer: ")
        engine.record_answer(q, response)

    grader = GradingEngine()
    graded = grader.grade_session(engine.get_session_data())

    speak("Interview complete. Review results above.")
    print("\n--- INTERVIEW FEEDBACK ---")
    for i, q in enumerate(engine.questions, 1):
        result = graded.get(q, {})
        score = result.get("score", 0.0)
        feedback = result.get("feedback", "")
        matched = result.get("matched_keywords", [])
        print(f"\nQ{i}: {q}")
        print(f"Matched Keywords: {matched}")
        print(f"Score: {score}")
        print(f"Feedback: {feedback}")

# =========================
# TECHNICAL QUESTION MODULE
# =========================
def ask_technical_question():
    speak("Please describe your technical question or issue.")
    question = input("Enter your technical question: ")

    # Auto spell-check pass (technical terms-aware)
    sc = get_default_service()
    if sc.is_available():
        findings = sc.find_misspellings(question)
        if findings:
            mapping = {it["word"]: (it["suggestions"][0] if it["suggestions"] else it["word"]) for it in findings}
            corrected = sc.apply_corrections(question, mapping)
            if corrected != question:
                print(f"(Auto-corrected: '{question}' → '{corrected}')")
                question = corrected
    engine = TechnicalResolutionEngine()
    result = engine.analyze_issue(question)

    # Save session to DB
    db = SessionLocal()
    db.add(ResolutionSession(
        session_id=engine.session_id,
        timestamp=datetime.now(timezone.utc),
        issue_type="Technical",
        summary=result.summary,
        resolution_paths=[{"description": p["description"], "steps": p["steps"]} for p in result.resolution_paths]
    ))
    db.commit()
    db.close()

    print("\n--- TECHNICAL RESOLUTION ---")
    print(f"Summary: {result.summary}")
    for path in result.resolution_paths:
        print(f"\nPath: {path['description']}")
        for step in path["steps"]:
            print(f"- {step}")
    speak("Technical analysis complete. Review the steps above.")

# =========================
# CYBERSECURITY QUESTION MODULE
# =========================
def ask_cybersecurity_question():
    speak("Please describe your cybersecurity question or scenario.")
    question = input("Enter your cybersecurity question: ")

    # Auto spell-check pass (technical terms-aware)
    sc = get_default_service()
    if sc.is_available():
        findings = sc.find_misspellings(question)
        if findings:
            mapping = {it["word"]: (it["suggestions"][0] if it["suggestions"] else it["word"]) for it in findings}
            corrected = sc.apply_corrections(question, mapping)
            if corrected != question:
                print(f"(Auto-corrected: '{question}' → '{corrected}')")
                question = corrected
    engine = CybersecurityResolutionEngine()
    result = engine.analyze_issue(question)

    # Save session to DB
    db = SessionLocal()
    db.add(ResolutionSession(
        session_id=engine.session_id,
        timestamp=datetime.now(timezone.utc),
        issue_type="Cybersecurity",
        summary=result.summary,
        resolution_paths=[{"description": p["description"], "steps": p["steps"]} for p in result.resolution_paths]
    ))
    db.commit()
    db.close()

    print("\n--- CYBERSECURITY RESOLUTION ---")
    print(f"Summary: {result.summary}")
    for path in result.resolution_paths:
        print(f"\nPath: {path['description']}")
        for step in path["steps"]:
            print(f"- {step}")
    speak("Cybersecurity analysis complete. Review the steps above.")

# =========================
# SESSION HISTORY MODULE
# =========================
def view_session_history():
    db = SessionLocal()
    sessions = db.query(ResolutionSession).order_by(ResolutionSession.timestamp.desc()).all()
    if not sessions:
        speak("No past sessions found.")
        print("\nNo past sessions found.")
        db.close()
        return

    speak(f"Found {len(sessions)} past sessions. Displaying the most recent 5:")
    print("\n--- SESSION HISTORY (Most Recent 5) ---")
    for s in sessions[:5]:
        print(f"\nSession ID: {s.session_id}")
        print(f"Timestamp: {s.timestamp}")
        print(f"Issue Type: {s.issue_type}")
        print(f"Summary: {s.summary}")
        print("Resolution Paths:")
        for path in s.resolution_paths:
            print(f"- {path['description']}")
            for step in path["steps"]:
                print(f"  * {step}")
        speak(f"{s.issue_type} session from {s.timestamp} with summary: {s.summary}")
    db.close()

# =========================
# PROVIDER MENU
# =========================
def provider_menu():
    print("\n--- PROVIDER SELECTION ---")
    for key, provider in PROVIDER_REGISTRY.list_providers().items():
        print(f"{key} -> {provider.name}")

    print("\n--- LLM PROVIDER STATUS (env-driven) ---")
    for entry in LLM_STATUS.get_status_report():
        configured = "✓" if entry["configured"] else "✗"
        tier = "FREE" if entry["free_tier"] else "PAID"
        env_hint = ""
        if not entry["configured"] and entry["missing_env"]:
            env_hint = f" (set {'/'.join(entry['missing_env'])})"
        print(
            f"{configured} {entry['name']} [{tier}, priority {entry['priority']}]"
            f" key='{entry['key']}'{env_hint}"
        )

    choice = input("\nSelect provider key: ").strip()
    try:
        PROVIDER_REGISTRY.set_active(choice)
        speak(f"Provider set to {PROVIDER_REGISTRY.get_active().name}")
    except ProviderError as e:
        speak(str(e))

# =========================
# MAIN MENU
# =========================
def scrape_jobs():
    """Scrape job listings and display market insights."""
    print("\n--- JOB MARKET INTELLIGENCE ---")
    job_title = input("Job title to search for: ").strip()
    # Auto spell-check job title
    sc = get_default_service()
    if sc.is_available() and job_title:
        findings = sc.find_misspellings(job_title)
        if findings:
            mapping = {it["word"]: (it["suggestions"][0] if it["suggestions"] else it["word"]) for it in findings}
            corrected = sc.apply_corrections(job_title, mapping)
            if corrected != job_title:
                print(f"(Auto-corrected: '{job_title}' → '{corrected}')")
                job_title = corrected
    if not job_title:
        speak("No job title entered.")
        return
    
    location = input("Location (city, state or 'Remote'): ").strip()
    if sc.is_available() and location:
        findings = sc.find_misspellings(location)
        if findings:
            mapping = {it["word"]: (it["suggestions"][0] if it["suggestions"] else it["word"]) for it in findings}
            corrected = sc.apply_corrections(location, mapping)
            if corrected != location:
                print(f"(Auto-corrected: '{location}' → '{corrected}')")
                location = corrected
    if not location:
        location = "Remote"
    
    print(f"\nSearching for '{job_title}' in {location}...")
    speak(f"Searching for {job_title} positions")
    
    try:
        scraper = JobScraperOrchestrator()
        jobs = scraper.scrape_jobs('indeed.com', job_title, location, max_results=10)
        
        if jobs:
            print(f"\n✓ Found {len(jobs)} jobs\n")
            
            # Display first few jobs
            for i, job in enumerate(jobs[:5], 1):
                print(f"Job {i}:")
                print(f"  Title:    {job['title']}")
                print(f"  Company:  {job['company']}")
                print(f"  Location: {job['location']}")
                
                if job['salary']['min']:
                    print(f"  Salary:   ${job['salary']['min']:,.0f} - ${job['salary']['max']:,.0f}")
                
                if job['skills']:
                    print(f"  Skills:   {', '.join(job['skills'][:3])}")
                
                print(f"  Type:     {job['employment_type']}")
                print()
            
            # Show market insights
            all_skills = []
            for job in jobs:
                all_skills.extend(job['skills'])
            
            from collections import Counter
            skill_counts = Counter(all_skills)
            
            print("\nTop Skills in Market:")
            for skill, count in skill_counts.most_common(5):
                print(f"  • {skill}: {count} jobs")
            
            speak(f"Found {len(jobs)} jobs. Top skills displayed.")
        else:
            print("No jobs found. Try different search terms.")
            speak("No jobs found")
    
    except Exception as e:
        print(f"Error scraping jobs: {e}")
        speak("Error occurred during scraping")


def analyze_skills_gap():
    """Analyze skills gap between user resume and job market."""
    print("\n--- SKILLS GAP ANALYSIS ---")
    print("This will analyze your skills against current job market demands.\n")
    
    # Get sample resume or ask user
    use_sample = input("Use sample resume for demo? (y/n): ").strip().lower()
    
    if use_sample == 'y':
        from modules.job_intelligence.skills_gap_analyzer import create_sample_resume
        resume_text = create_sample_resume()
        print("Using sample resume...")
        speak("Using sample resume for analysis")
    else:
        print("Paste your resume (or summarize your experience). Type 'END' on a new line when done:")
        lines = []
        while True:
            line = input()
            if line.strip().upper() == 'END':
                break
            lines.append(line)
        resume_text = '\n'.join(lines)

    # Advisory spell-check for resume (non-destructive)
    sc = get_default_service()
    if sc.is_available():
        findings = sc.find_misspellings(resume_text)
        if findings:
            print("\nAdvisory: Potential typos identified in resume text:")
            for item in findings[:10]:
                sugg = ", ".join(item["suggestions"]) if item["suggestions"] else "(no suggestions)"
                print(f"  • {item['word']}  →  {sugg}")
    
    if not resume_text or len(resume_text) < 20:
        print("Resume too short. Please provide more details.")
        speak("Resume content too short")
        return
    
    print("\nSearching job market (this may take a moment)...")
    speak("Analyzing job market")
    
    try:
        scraper = JobScraperOrchestrator()
        
        # Scrape from all available boards to get comprehensive market view
        all_jobs = []
        for site in ['indeed.com', 'dice.com', 'ziprecruiter.com']:
            try:
                jobs = scraper.scrape_jobs(site, 'developer engineer manager', 'remote', max_results=15)
                all_jobs.extend(jobs)
            except Exception as e:
                print(f"Note: Could not scrape {site}: {e}")
        
        if not all_jobs:
            print("Could not retrieve job listings. Please try again.")
            speak("Unable to retrieve job data")
            return
        
        print(f"Analyzing {len(all_jobs)} jobs across multiple boards...\n")
        speak(f"Analyzing {len(all_jobs)} job listings")
        
        # Perform skills gap analysis
        results = scraper.analyze_skills_gap(resume_text, all_jobs)
        
        # Display report
        report = scraper.get_skills_gap_report()
        print(report)
        
        # Get recommendations
        recommendations = scraper.get_skills_recommendations()
        if recommendations:
            print("\nACTION ITEMS:")
            for rec in recommendations:
                print(f"  → {rec}")
        
        speak("Skills gap analysis complete")
        
    except Exception as e:
        print(f"Error analyzing skills gap: {e}")
        speak("Error occurred during analysis")


def main_menu():
    global VOICE_HINTS_ENABLED
    while True:
        print("\n--- C.I.P.H.E.R. MAIN MENU ---")
        print("1. Mock Interview")
        print("2. Ask Technical Question")
        print("3. Ask Cybersecurity Question")
        print("4. View Session History")
        print("5. Job Market Intelligence")
        print("6. Skills Gap Analysis")
        print("7. Toggle Voice Hints ({})".format("ON" if VOICE_HINTS_ENABLED else "OFF"))
        print("8. Select Provider")
        print("9. Quit")

        choice = input("\nSelect option: ").strip()
        if choice == "1":
            mock_interview()
        elif choice == "2":
            ask_technical_question()
        elif choice == "3":
            ask_cybersecurity_question()
        elif choice == "4":
            view_session_history()
        elif choice == "5":
            scrape_jobs()
        elif choice == "6":
            analyze_skills_gap()
        elif choice == "7":
            VOICE_HINTS_ENABLED = not VOICE_HINTS_ENABLED
            speak(f"Voice hints turned {'ON' if VOICE_HINTS_ENABLED else 'OFF'}")
        elif choice == "8":
            provider_menu()
        elif choice == "9":
            speak("Shutting down.")
            sys.exit(0)
        else:
            speak("Invalid selection.")

# =========================
# ENTRY POINT
# =========================
if __name__ == "__main__":
    startup_sequence()
    main_menu()
