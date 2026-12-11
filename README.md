# R2C Capstone: Handover Repository

All the code, prototypes, design files and documentation from the Research to Code (R2C) capstone, a CMU MSPM project with Honda Research Institute (99P Labs), Fall 2026.

R2C turns a research paper into working code. HRI's 99P Labs built and open-sourced the R2C engine. Our team designed and built the parts people use around it. This repository brings every team member's work into one place so a future team can pick it up.

Start with the final report: [`docs/final-report/R2C Final Report.pdf`](docs/final-report/R2C%20Final%20Report.pdf). Its HTML source is in `docs/final-report/source`. The earlier Word version (`R2C Final Documentation.docx`, also as Markdown) is in the same folder. The team's Dec 1 working draft is kept unchanged next to it, and its checklist is also an appendix of the final report.

## Live site

Everything that runs in a browser is hosted together at **[guhanashok07.github.io/r2c-capstone](https://guhanashok07.github.io/r2c-capstone/)**, with the final report.

| Piece | Link | Owner |
|---|---|---|
| Final report (online and PDF) | [https://guhanashok07.github.io/r2c-capstone/report/](https://guhanashok07.github.io/r2c-capstone/report/) | Team |
| R2C Studio prototype | [https://guhanashok07.github.io/r2c-capstone/studio/](https://guhanashok07.github.io/r2c-capstone/studio/) | Guhan, Archana |
| Pre-run alignment: paper map | [https://guhanashok07.github.io/r2c-capstone/pre-alignment/paper-map/](https://guhanashok07.github.io/r2c-capstone/pre-alignment/paper-map/) | Manman |
| Pre-run alignment: compare approaches | [https://guhanashok07.github.io/r2c-capstone/pre-alignment/compare-approaches/](https://guhanashok07.github.io/r2c-capstone/pre-alignment/compare-approaches/) | Manman |
| Output screen (a recorded R2C run) | [https://guhanashok07.github.io/r2c-capstone/output-screen/](https://guhanashok07.github.io/r2c-capstone/output-screen/#tab=experiment) | Nags |
| Research to Research Gap | [https://guhanashok07.github.io/r2c-capstone/research-gap/](https://guhanashok07.github.io/r2c-capstone/research-gap/) | Nags |
| Research to Simulation | [https://guhanashok07.github.io/r2c-capstone/simulation/](https://guhanashok07.github.io/r2c-capstone/simulation/) | Nags |
| Research to Learn by Doing | [https://guhanashok07.github.io/r2c-capstone/learn-by-doing/](https://guhanashok07.github.io/r2c-capstone/learn-by-doing/) | Nags |
| Design system v0.2 | [https://guhanashok07.github.io/r2c-capstone/design-system/](https://guhanashok07.github.io/r2c-capstone/design-system/) | Guhan, Manman |

The R2C Studio app and the security sandbox need an R2C engine checkout, so they are not hosted; see below for how to run them.

The site is built by [`site/build.sh`](site/build.sh) and deployed by [`.github/workflows/pages.yml`](.github/workflows/pages.yml) on every push to `main`. To preview it locally, run `bash site/build.sh` and serve `_site/` with `python3 -m http.server -d _site`.

## What is in here

| Folder | What it is | Owner | Needs |
|---|---|---|---|
| [`prototypes/r2c-studio-prototype`](prototypes/r2c-studio-prototype) | Clickable prototype of R2C Studio: researcher workspace, collaborative workspace, branching, continue from earlier research, admin dashboard | Guhan, Archana | A browser |
| [`prototypes/pre-alignment/paper-map-v1`](prototypes/pre-alignment/paper-map-v1) | Pre-run alignment prototype: review the paper, set the scope, confirm settings, alignment log | Manman | A browser |
| [`prototypes/pre-alignment/compare-approaches-dec4`](prototypes/pre-alignment/compare-approaches-dec4) | Dec 4 version with Compare approaches across papers | Manman | A browser |
| [`prototypes/beyond-code/research-to-simulation`](prototypes/beyond-code/research-to-simulation) | Turn a method into an interactive simulation | Nags | Python 3 |
| [`prototypes/beyond-code/research-to-research-gap`](prototypes/beyond-code/research-to-research-gap) | Findings, limitations, research gaps and next steps from a paper | Nags | Python 3 |
| [`prototypes/beyond-code/research-to-learn-by-doing`](prototypes/beyond-code/research-to-learn-by-doing) | Turn a method into a guided, hands-on lesson | Nags | Python 3 |
| [`prototypes/beyond-code/output-screen-tabs`](prototypes/beyond-code/output-screen-tabs) | Extra output tabs for the R2C run viewer | Nags | An R2C engine checkout |
| `prototypes/beyond-code/*/site` | Static builds of Nags's four prototypes, used by the live site | Nags | A browser |
| [`site`](site) | Landing page and build script for the live site | Guhan | |
| [`apps/r2c-studio`](apps/r2c-studio) | R2C Studio app: runs the real pipeline, chat assistant, optional hosted mode with sign-in | Guhan | An R2C engine checkout and a model key |
| [`apps/deploy`](apps/deploy) | Fly.io deploy scripts for hosted R2C Studio | Guhan | A Fly.io account |
| [`docs/final-report`](docs/final-report) | Final documentation | Team | |
| [`docs/presentations`](docs/presentations) | Final presentation (Dec 4) and HRI's open-source announcement | Manman | |
| [`docs/user-journey`](docs/user-journey) | Product user flow from sign-in to connectors (FigJam export) | Guhan, Archana | |
| [`docs/design-system`](docs/design-system) | Design system v0.2 and the pre-alignment design spec | Guhan, Manman | |
| [`engine/security-sandbox`](engine/security-sandbox) | OS sandbox for LLM-written code: full patch against HRI's engine plus every changed file | Boyu | An R2C engine checkout |
| [`engine`](engine) | Where to get the R2C engine, and which version to use | | |

## Run the prototypes

None of the prototypes needs a key or an account. Each one uses demo data.

**R2C Studio prototype**

```bash
python3 -m http.server 8000 --directory prototypes/r2c-studio-prototype
```

Open http://localhost:8000. Use **Prototype: scenario** at the bottom to switch between demo states, and **Profile menu, Switch researcher** to see different team roles. The same prototype is live at https://guhanashok07.github.io/r2c-frontend/.

**Pre-run alignment prototypes**

```bash
python3 -m http.server 8001 --directory prototypes/pre-alignment
```

Open http://localhost:8001, then `paper-map-v1/Main.dc.html` or `compare-approaches-dec4/Main-ds03.dc.html`. These are exports from a design tool, so treat their markup as a design reference, not production code.

**Outputs beyond code**

```bash
(cd prototypes/beyond-code/research-to-simulation && python3 server.py)      # http://127.0.0.1:8801
(cd prototypes/beyond-code/research-to-research-gap && python3 server.py)    # http://127.0.0.1:8802
(cd prototypes/beyond-code/research-to-learn-by-doing && python3 server.py)  # http://127.0.0.1:8803
```

Each folder has its own README and tests (`python3 test_demo.py`).

## Run R2C Studio against the real engine

R2C Studio drives the real pipeline, so it has to sit inside an engine checkout at `frontend/studio`. See [`engine/README.md`](engine/README.md) for which engine to use.

```bash
git clone https://github.com/Ender-600/research2code.git ../research2code
apps/install-into-engine.sh ../research2code
cd ../research2code
cp .env.example .env    # then add a model key to .env, never to .env.example
python3 -m venv frontend/studio/.venv
frontend/studio/.venv/bin/pip install -r frontend/studio/requirements.txt -r requirements.txt
frontend/studio/.venv/bin/python frontend/studio/server/studio.py
```

It opens http://127.0.0.1:5180. Add `?demo` to the address for the scripted demo. Details, hosted mode and tests are in [`apps/r2c-studio/README.md`](apps/r2c-studio/README.md). Hosting on Fly.io is in [`apps/deploy/README.md`](apps/deploy/README.md).

## Status

| Piece | State |
|---|---|
| R2C Studio prototype | Complete. Live on GitHub Pages |
| R2C Studio app | Works locally against the real engine, with tests. Hosted mode built and tested locally, not used by real users |
| Pre-run alignment | Prototypes and full design. The MCP plugin version is designed but not built |
| Outputs beyond code | Prototypes on demo data. Not connected to the R2C agents |
| Security sandbox | Merged in Boyu's fork of the engine and included here as a patch. Not yet offered to HRI's repository |
| Evaluation plan | Written, not run |

The recommended order of next work is in the final report, section **Future Scope and Handover**.

## Where each piece came from

This repository is a snapshot made on Dec 10, 2026. The original repositories keep their full history.

| Folder | Source |
|---|---|
| `prototypes/r2c-studio-prototype` | `archanavijayank/r2c-frontend`, `main` at `3fd2a24` (same prototype as `guhanashok07/r2c-frontend`) |
| `apps/r2c-studio`, `apps/deploy` | `guhanashok07/r2c-frontend`, branch `studio-backend` at `ee7f521` |
| `prototypes/beyond-code/research-to-*` | `nagh2312/CMU-X-research2code`, branches `redesign/rts-workbench-ui` (`8e3d4d7`), `redesign/rtrg-workbench-ui` (`d1c4581`), `redesign/rtlbd-workbench-ui` (`3aafd21`) |
| `prototypes/beyond-code/output-screen-tabs` | `nagh2312/CMU-X-research2code`, `main` at `7244be0` |
| `prototypes/beyond-code/*/site` | `nagh2312/research-to-research-gap` (`dbd561c`), `research-to-simulation` (`5a961a8`), `research-to-learn-by-doing` (`4746d8f`) and `r2c-output-screen` (`5ab634f`), copied Dec 11, 2026 |
| `prototypes/pre-alignment` | Manman's design exports (paper map v1, Nov 2026; Compare approaches, Dec 4, 2026) |
| `engine/security-sandbox` | `Ender-600/research2code`, `main` at `872e559`, diffed against `honda-research-institute/research2code` `main` |

## Team

Manman Lu, Archana Vijayan Kamath, Guhan Ashok Ganesh and Nags Hanumanthappa, with Boyu Liu and Yanze Lu from the Information Networking Institute. Contacts and roles are in the final report, section **Team & Contribution**. HRI counterpart: Ryan Lingo.

## Rules for working here

- Never commit keys. `.env` stays local, and `.env.example` holds no real values.
- The prototypes use demo data only. Check before publishing anything that is not demo data.
- Writing style for docs and UI text: plain words, full sentences, no em dashes.
- Design: no blue accents, neutral surfaces, plum for selection, status colors only for status. See `docs/design-system`.
