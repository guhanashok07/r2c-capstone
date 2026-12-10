# R2C Studio

A local app for R2C: pick a paper, run the pipeline, watch it, read the results, and chat about them, without a terminal.

## Start it

One-time setup, from the repo root:

```bash
python3 -m venv frontend/studio/.venv
frontend/studio/.venv/bin/pip install -r frontend/studio/requirements.txt -r requirements.txt
```

Then:

```bash
frontend/studio/.venv/bin/python frontend/studio/server/studio.py
```

It opens http://127.0.0.1:5180. Add `?demo` to the address for the scripted Wizard of Oz demo. Stop it with Ctrl+C. If a run is still going, the pipeline engine is left running for it and the next start picks it up.

## Local and hosted modes

- Local (default): one person on this machine, no sign-in, admin of everything. Requests from other hosts are refused.
- Hosted: set `R2C_STUDIO_MODE=hosted`. People sign in with single sign-on (OpenID Connect). Required settings:
  - `R2C_STUDIO_PUBLIC_URL` (https address), `R2C_STUDIO_SECRET_KEY` (32+ random characters)
  - `R2C_OIDC_PROVIDERS` (for example `google,microsoft`) and `R2C_OIDC_<ID>_CLIENT_ID`, `R2C_OIDC_<ID>_CLIENT_SECRET`. Other OIDC issuers also need `R2C_OIDC_<ID>_METADATA_URL`.
  - Optional: `R2C_STUDIO_ADMIN_EMAILS`, `R2C_STUDIO_ALLOWED_DOMAINS`, `R2C_STUDIO_DATABASE_URL` (defaults to SQLite in `.studio/`).
  - Keys and models are shared by the server and only admins can change them. Keys are never sent to the browser in hosted mode.

## Access rules

Projects own papers. Members are owners, editors, or viewers. Viewers can read runs and chat privately. Editors can upload papers, start runs, and run notebooks. The chat can only read runs and papers in projects the person can see. Owners manage members. Conversations are private until the person who started one shares it with the project; only admins see key details and change keys or models. Every run, upload, membership change and sign-in is recorded in the project activity log (names and ids only, never paper text, code, chat text or keys).

## Tests

```bash
frontend/studio/.venv/bin/python -m pytest frontend/studio/tests -q
```

## What it does

- Starts and manages the pipeline engine (an opencode server on port 4097) with the keys and model from `.env`, and restarts it when they change. Users never see it.
- Reads every run in `r2c_runs/` and every saved delivery in `example_output/`, and every paper in `input_papers/`.
- Starts and resumes runs the same way R2C's own launcher does (`scripts/run_pipeline.py --paper <slug> --server-url <engine>`), one at a time from a queue.
- Explains why a run stopped from its `.halt` record, and offers the fix.
- Hosts the chat: R2C's companion prompt (read-only version) talking to Gemini directly, with read-only tools over the run folders, saved conversations, rolling summaries, and model fallback.

## Layout

- `server/studio.py`: entry point
- `server/api.py`: HTTP API and web app (FastAPI)
- `server/auth.py`: sign-in, request guard, security headers
- `server/settings.py`: local and hosted settings
- `server/db.py`, `server/projects.py`: people, projects, access rules, activity log
- `server/workspace.py`: shared engine, run queue, keys and models
- `server/engine.py`: pipeline engine lifecycle
- `server/runs.py`: reading, launching, stopping runs
- `server/papers.py`: papers and uploads
- `server/notebooks.py`: runs a notebook again in its own environment (`.studio/kernels/`), never writing to the run folder
- `server/chat.py`: chat harness (context, tools, memory, guardrails)
- `server/prompts/companion.md`: chat system prompt, adapted from `.opencode/agents/r2c-companion.md`
- `web/`: the app (HTML, CSS, vanilla JS)

Local state (settings, conversations, logs) lives in `.studio/` at the repo root and is gitignored. Keys live in `.env`.
