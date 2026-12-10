# The R2C engine

The engine is not copied into this repository. It is large, it has its own history, and Honda maintains it.

| Version | Where | Use it when |
|---|---|---|
| Honda's engine | https://github.com/honda-research-institute/research2code | You want the official version |
| Boyu's fork, with the security sandbox | https://github.com/Ender-600/research2code (`main`) | You will run code the LLM writes on your own computer. Recommended |

Boyu's fork is Honda's `main` plus 8 commits and is not behind it. It runs every step of LLM-written code inside an OS-level sandbox (Anthropic Sandbox Runtime: Seatbelt on macOS, bubblewrap on Linux). The step gets no network, cannot read `.env` or the home directory, and can write only to its own run. If the sandbox cannot start, the step fails instead of running unsandboxed. See `sandbox/README.md` and `scripts/exec_sandbox.py` in the fork.

## Running the engine on its own

See the engine's README. In short: put a model key in `.env` (not `.env.example`), start the server with `./r2c-start.sh 4096`, and launch a run by typing `/r2c-run <paper>` inside the opencode window, not in a shell. R2C Studio (`apps/r2c-studio`) does all of this for you.

## Things we learned the hard way

- The start script reuses a server that is already running, even if it started with old settings. After changing `.env`, stop the old server first: `kill $(lsof -tiTCP:4096 -sTCP:LISTEN)`.
- Free-tier model quotas often run out partway through a run. When a run stops, read the `.halt` file in the run's `.pipeline` folder for the exact cause. The plain-language report can blame the server for what is really a quota error.
