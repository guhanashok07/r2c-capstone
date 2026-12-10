"""Paths, ports, and model catalog for R2C Studio's local server."""

from __future__ import annotations

from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
WEB_DIR = REPO / "frontend" / "studio" / "web"
PROMPTS_DIR = Path(__file__).resolve().parent / "prompts"

RUNS_DIR = REPO / "r2c_runs"            # runs the pipeline writes
HISTORY_DIR = REPO / "example_output"   # saved deliveries shown as history
PAPERS_DIR = REPO / "input_papers"
ENV_FILE = REPO / ".env"

STATE_DIR = REPO / ".studio"            # gitignored: settings, chats, logs
CHATS_DIR = STATE_DIR / "chats"
LOGS_DIR = STATE_DIR / "logs"
SETTINGS_FILE = STATE_DIR / "settings.json"
LAUNCHES_FILE = STATE_DIR / "launches.json"
FEEDBACK_FILE = STATE_DIR / "feedback.log"

STUDIO_PORT = 5180
ENGINE_PORT = 4097                      # kept apart from a hand-started 4096

for d in (STATE_DIR, CHATS_DIR, LOGS_DIR):
    d.mkdir(parents=True, exist_ok=True)

# Providers and the .env variable that holds each key.
PROVIDERS = {
    "google": {"name": "Google Gemini", "env": "GOOGLE_GENERATIVE_AI_API_KEY"},
    "openai": {"name": "OpenAI", "env": "OPENAI_API_KEY"},
    "anthropic": {"name": "Anthropic", "env": "ANTHROPIC_API_KEY"},
    "groq": {"name": "Groq", "env": "GROQ_API_KEY"},
}

# Models offered for pipeline runs (R2C_MODEL ids, as opencode names them).
RUN_MODELS = [
    {"id": "google/gemini-2.5-flash", "name": "Gemini 2.5 Flash", "provider": "google",
     "note": "Free tier, daily quota", "tier": "free"},
    {"id": "google/gemini-3.5-flash", "name": "Gemini 3.5 Flash", "provider": "google",
     "note": "Free tier, its own daily quota. Not yet tested with R2C", "tier": "free"},
    {"id": "google/gemini-3.5-flash-lite", "name": "Gemini 3.5 Flash-Lite", "provider": "google",
     "note": "Free tier, its own daily quota. Lighter, may struggle with coding stages", "tier": "free"},
    {"id": "google/gemini-flash-latest", "name": "Gemini Flash Latest", "provider": "google",
     "note": "Free tier, often overloaded", "tier": "free"},
    {"id": "openai/gpt-5.6-luna", "name": "GPT-5.6 Luna", "provider": "openai",
     "note": "About $0.45 a run", "tier": "paid"},
    {"id": "openai/gpt-5.6-terra", "name": "GPT-5.6 Terra", "provider": "openai",
     "note": "About $5 a run, best label in 99P's tests", "tier": "paid"},
    {"id": "anthropic/claude-sonnet-5", "name": "Claude Sonnet 5", "provider": "anthropic",
     "note": "Pay as you go", "tier": "paid"},
    {"id": "groq/openai/gpt-oss-120b", "name": "GPT-OSS 120B", "provider": "groq",
     "note": "Free tier too small for R2C (8,000 tokens a minute)", "tier": "blocked"},
]

# Chat runs on Gemini directly (not through the pipeline engine). A separate
# key keeps chat from sharing the pipeline's free-tier quota.
CHAT_KEY_ENV = "R2C_STUDIO_CHAT_KEY"
CHAT_MODEL_ENV = "R2C_STUDIO_CHAT_MODEL"
DEFAULT_CHAT_MODEL = "gemini-3.5-flash-lite"
CHAT_MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash", "gemini-3.5-flash", "gemini-flash-lite-latest"]
