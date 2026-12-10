# Security sandbox (Boyu)

Boyu's changes to the R2C engine, copied here so the handover has them even if the fork moves. The source of truth is https://github.com/Ender-600/research2code, `main` at `872e559`.

## What it does

R2C runs code that an LLM wrote on the user's own computer. These changes run every step of that code inside an OS-level sandbox (Anthropic Sandbox Runtime: Seatbelt on macOS, bubblewrap on Linux).

| Before, generated code could | Now |
|---|---|
| Steal the model API key | The key never enters the step, and `.env` cannot be read |
| Read SSH keys or private files | The home directory cannot be read |
| Send data out or download payloads | No network. Package installs reach PyPI only |
| Call the local opencode server, which has no authentication | Localhost is blocked |
| Change the repository or past results | Writes only to its own run. Earlier evidence is read-only |
| Pollute the driver's packages | Each run installs into its own virtual environment |

If the sandbox cannot start, the step fails. It never runs unsandboxed.

The 8 commits also add an optional container for the whole pipeline (`sandbox/`), a hashed dependency lockfile, safer loading of `.pt` weight files, and shell-tool denial for three agents that had no permission rules.

## What is in this folder

| Path | What it is |
|---|---|
| `security-sandbox.patch` | The full change against Honda's `main` (8 commits, not behind it) |
| `files/` | Every file the change adds or modifies, at the same paths as in the engine |

## Apply it to Honda's engine

```bash
git clone https://github.com/honda-research-institute/research2code.git
cd research2code
git apply /path/to/r2c-capstone/engine/security-sandbox/security-sandbox.patch
```

Or clone Boyu's fork directly, which already has it.
