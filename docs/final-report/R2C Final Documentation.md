
# Research to Code (R2C)

Final documentation · CMU MSPM capstone with Honda Research Institute (99P Labs) · December 2026

This report is written for the Honda Research Institute 99P Labs team. It hands over our work on R2C: what we learned about the people who turn research papers into code, what we designed and built for them, what we recommend Honda do next, and how Honda's team can pick the work up.


## How to use this document

Read the Executive Summary first. It stands on its own for anyone who missed the final presentation on Dec 4, and it lists our recommendations and the decisions we need from Honda. The sections after it give the problem, our approach and research, the options we weighed, the system and each feature track, then our recommendations, key learnings, experiments log and retrospective.

All code, prototypes and design files live in one repository, r2c-capstone (github.com/guhanashok07/r2c-capstone). The section Artifacts and Links lists where each piece is and how to run it.


## Key terms

R2C's own terms are used as in the R2C repository. These are the terms we introduce.

- Code agent. An AI coding assistant a developer already uses, such as Claude Code, GitHub Copilot or Cursor.
- MCP (Model Context Protocol). An open standard that lets a code agent call outside tools. An MCP plugin runs inside the user's code agent.
- Pre-run alignment. Our flow for confirming what to build and which settings to use before any code is generated.
- Setting. A value the code needs, such as a learning rate, batch size or preprocessing step. Papers often leave some out.
- Wizard of Oz prototype. A prototype that looks and behaves like the product but scripts parts that are not built yet.

## Contents

- Executive Summary
- Problem Context and Problem Statement
- Overall Approach
- User Research
- Solution Options
- System Architecture
- User Journey
- Pre-alignment (three sections)
- Collaboration
- R2C Studio and the Chat Assistant
- Outputs Beyond Code
- Security: OS Sandbox for LLM-Written Code
- Design System
- Recommendations for Next Steps and Handover
- Key Learnings (Learnings Field Guide)
- Experiments Log
- Retrospective
- Artifacts and Links
- Team & Contribution
- Appendix: Team Checklist

# Executive Summary


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Archana Vijayan Kamath (written up by Guhan Ashok Ganesh) |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

This report hands over the CMU MSPM capstone team's work on R2C to Honda Research Institute's 99P Labs. Our main finding is that the users who get trustworthy code from a paper first settle the settings the paper leaves out, and only then generate code. We recommend that Honda build this step, pre-run alignment, as an MCP plugin that runs inside the code agent researchers already use. All of our code, prototypes and documents are in one repository that Honda can pick up without us.


## What we recommend Honda do

- Build pre-run alignment as an MCP plugin. The user confirms scope and every unclear setting before code is written, inside Claude Code, GitHub Copilot or Cursor. The agent's own model does the work, so R2C needs no API key of its own. We estimate about $0.60 to $1 of model cost per paper. The design is complete and ready to build.
- Run the evaluation plan before building further. It measures how many settings R2C gets right or flags, and whether users find it better than the tool they use today, on 5 papers and 3 to 5 users. We have strong qualitative evidence but no measured results yet.
- Merge the security sandbox into the main R2C repository. Today, LLM-written code runs on the user's computer with access to the API key, private files and the network. The sandbox closes this, is tested, and is 8 commits on top of R2C's main branch with no conflicts.

## What we learned

- Getting code is rarely the hard part. The hard part is the settings a paper leaves out, such as hyperparameters, preprocessing and evaluation details. When these are guessed, code runs but results do not match, and users cannot tell why.
- The users who succeed align before they generate. In six interviews, the few success cases all confirmed scope and settings first and built one module at a time. Three concept tests of our prototype confirmed this, and all three users wanted it inside their own code agent rather than in a separate app.
- R2C's enforced process and honest trust report are its real advantage over general code agents. Our benchmark did not show better code quality on its own, so we recommend positioning R2C on trust and process.
- Most setup failures came from state the user could not see. We list specific engine issues in the Recommendations section.

## What we built and where it stands


| Piece | Owner | Status | Ready for Honda to |
|---|---|---|---|
| Pre-run alignment | Manman | Two prototypes and a complete plugin design | Build the MCP plugin from the design |
| R2C Studio | Guhan | Prototype live on GitHub Pages. Working app that runs the real pipeline, with a chat assistant and an optional hosted mode with sign-in | Run today, or use as the home for team and hosted use |
| Collaborative workspace | Archana | Prototype of shared projects, roles, branching conversations, continuing earlier research and an admin dashboard. Roles and sign-in already work on the Studio server | Extend onto the Studio server |
| Outputs beyond code | Nags | Three prototypes (simulation, research gap, learning by doing) on demo data, plus extra output tabs for R2C's run viewer | Choose which to develop and connect to the engine |
| Security sandbox | Boyu | Tested and merged in a fork of R2C | Review and merge into the main repository |


## What we did not get to

We did not measure results, so our evidence is qualitative. The MCP plugin is designed but not built. The outputs beyond code run on demo data and are not connected to the engine.


## Decisions we need from Honda

- Which code agents the plugin should support first.
- Which run-folder files and fields Honda will keep stable, so that tools built on R2C do not break.
- Whether the sandbox should become the default in the main repository.
- Who will own R2C Studio if Honda wants a hosted version for its teams.

# Problem Context and Problem Statement


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Guhan Ashok Ganesh |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

Many research papers cannot be turned into working code without guesswork, because they leave out settings that decide the result. R2C already turns papers into code with an honest trust report, but it was hard to set up and run, and it did not give users a way to settle those missing settings before code was written. Our problem was to make R2C useful to the people who rebuild methods from papers.


## Context

Researchers and engineers often need to rebuild a method from a paper before they can compare against it, extend it or decide whether to adopt it. Most papers do not come with usable code. One study found that only about 19.5% of papers at top machine learning conferences in 2024 released official code (Paper2Code, arXiv 2504.17192). AI agents can help, but they are not yet reliable on their own: in the PaperBench benchmark, the best agent reproduced about 21% of the graded parts of 20 papers, while machine learning PhDs reached about 41% in 48 hours (arXiv 2504.01848).

99P Labs open-sourced R2C in September 2026 to close this gap. We do not describe the engine here. This section covers the problem as users experienced it.

When our project began, R2C was used through a terminal, the opencode window, a read-only progress page and a folder of markdown files. Honda brought our team in to solve this interface problem. After the midterm, Honda widened the brief: help bridge research to product, not only research to code.


## What we found was really wrong

- Setup and failures were opaque. Every problem we hit when we set R2C up ourselves came from state the user could not see, such as which settings were loaded, whether a run had started, and why it stopped.
- The real obstacle sits before the code. Users told us that getting code is rarely the hard part. The hard part is the settings a paper leaves out. When those are guessed, the code may run but the results do not match, and users cannot tell why.
- Users work in their own tools and on their own data. Product teams care about results in their own environment, and researchers did not want another standalone app.

## Problem statement

Researchers and applied ML teams who rebuild methods from papers cannot reach a result they trust, because papers leave out settings that decide the result, and current tools, including R2C as it stood, either guess those settings silently or make them hard to see and resolve. How might R2C help these users confirm what to build and which settings to use before code is generated, inside the tools they already use, and carry that record forward into product work?


## Scope and success criteria

- In scope: the user experience around Honda's engine, new features that help users understand and use papers, and the security of running generated code. Honda's pipeline itself was treated as fixed.
- Out of scope: improving the engine's code quality or speed, which a separate unit of the team owned.
- Success means users can see and settle every unclear setting before code is generated, can run R2C without a terminal, and can hand the result to a team or product without losing the record of decisions. The evaluation plan turns this into measurable targets.

# Overall Approach


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Manman Lu (written up by Guhan Ashok Ganesh) |
| First Edit | Nov 21, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

We worked in five phases, from understanding the users to handing over documented work. We tested ideas with clickable prototypes built on data from real R2C runs before building anything on the backend.


## Phases


| Phase | When | What we did | Output |
|---|---|---|---|
| Discover | Sep 2026 | User interviews, social listening, benchmark of existing tools, first-hand setup of the R2C engine | Target users, five research findings, list of setup friction |
| Define and prototype | Oct 2026 | Split into a UX/UI unit and a backend and performance unit. Built the R2C Studio prototype and the working Studio app | Sponsor demo on Oct 9, Studio prototype and app |
| Test and iterate | Oct to Nov 2026 | Concept tests of pre-run alignment with three users. Built the collaborative workspace and the outputs beyond code | Validated core flow, three improvements |
| Extend | Nov 2026 | Hosted Studio with sign-in, design system v0.2, security sandbox, post-midterm plan with Honda | Feature tracks ready for the final presentation |
| Document and hand over | Late Nov to Dec 2026 | Final presentation on Dec 4, this document, one repository for all code | Handover package |


## How we worked

- Wizard of Oz first. Live R2C runs often stopped partway on free-tier model quotas. So our prototypes used the saved output of a real run (the TERRA MEDIUM example of Deep Batch Active Learning) and scripted the rest. This let us test the experience without waiting on the backend.
- Honest demos. A simulated run never shows a finished result that the engine did not actually produce. Finished results in every demo come from Honda's saved runs.
- Treat Honda's engine as fixed. We did not change the pipeline from frontend work. Anything the frontend needed was written down as a request, or built in our own layer around the engine. The security sandbox is the one engine change, and it lives in a separate fork.
- One feature track per person after the midterm, each with its own prototype, so the team could work in parallel and present each track on its own.

## Direction from Honda

After the midterm, Honda asked us to help bridge research to product, not only research to code. Honda also asked us to focus the last two weeks on documentation rather than new features, so that Honda can pick the work up later. This document and the r2c-capstone repository are the result.


# User Research


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Manman Lu (written up by Guhan Ashok Ganesh) |
| First Edit | Nov 21, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

We spoke with researchers, read public discussions, compared existing tools, and tested our prototype with users. The main finding is that the users who succeed agree on the paper's settings before they generate code. Getting code is rarely the problem; missing settings are.


## Methods


| Method | Who or what | When |
|---|---|---|
| User interviews | 6 researchers and engineers who have reproduced papers | Sep to Oct 2026 |
| Expert interview | A professor at the CMU Robotics Institute | Sep 16, 2026 |
| Social listening | Public discussions by ML researchers, PhD students and research engineers about reproducing papers | Sep 2026 |
| Benchmark analysis | Existing tools for turning papers into code | Sep 2026 |
| Hypothesis review | Key hypotheses reviewed with Honda | Sep 25, 2026 |
| Concept tests | 3 users with the pre-run alignment prototype | Oct to Nov 2026 |


## Who the users are

- Graduate students, especially Master's and PhD students, do most of the work of turning papers into code. Professors set direction but rarely write the code.
- The strongest need is for papers that have no usable reference code. Some fields, such as databases, usually release code. Others do not, sometimes on purpose because of commercial plans or intellectual property.
- Applied ML and product teams deciding whether to adopt a method have a strong need too. They care about results on their own data, not only on the paper's benchmark.
- Our recruiting priority at CMU was the Computer Science Department, then Computational Biology, then LTI and HCII.

## Findings

- Finding 1. Reproducing a published baseline can take up a large part of a research project.
- Finding 2. Missing experimental details, such as hyperparameters, preprocessing, datasets and evaluation, create uncertainty that code generation alone cannot resolve.
- Finding 3. Having the authors' code does not mean the work can be reproduced. Configurations, dependencies and training details are often missing.
- Finding 4. Code that runs is not the same as a reproduced result. Researchers want a baseline they can trust and build on.
- Finding 5. Reproduction is usually a step toward another goal, not the goal itself. Some researchers also want to write parts of the code themselves to understand the method.

## The key insight: align before you generate

How people generate code from papers varies a lot. Everyone starts by understanding the paper. After that, there are two paths.

- One shot. The user pastes the paper into a code agent and generates everything at once. This is common in research settings. When the results do not match the paper, the user cannot tell which setting caused the gap, and the code is often abandoned.
- Step by step. The user picks the parts that matter, reproduces one module at a time, finds missing settings, tests each module, adds team coding rules, then combines the modules and tunes the variables. This is common in product teams, and it produces a method that is controlled and understood.
The few success cases all followed the second path. This is why we designed pre-run alignment and modular generation: so users know exactly what they are generating.


## Hypotheses reviewed with Honda (Sep 25, 2026)


| Hypothesis | Result | Evidence |
|---|---|---|
| Need: the task happens often enough and matters enough to justify a dedicated tool | True | 2 of 3 users had tried to reproduce papers several times in the past six months. Social listening showed researchers spend a lot of time reproducing prior work |
| Efficiency: R2C reduces end-to-end time and effort, even though a run takes hours | Not settled | Needs measurement. See the evaluation plan |
| Alternatives: existing tools serve users poorly, and R2C gives a better result | Not confirmed | Benchmark analysis did not show a clear advantage in code quality alone. R2C's advantage is its enforced process and honest trust report |
| Applicability: the need is shared across research types and domains | True | Interviews and social listening across ML subfields |


## What concept testing told us

All three users said that aligning before generation fits how they already work. They all saw choosing scope and confirming settings up front as the step that matters most. They asked for three improvements:

- Compare across papers. Researchers read many papers at once, and one paper alone lacks context. We added a multi-paper comparison before pre-run alignment.
- Start from basic defaults. Too many choices up front is tiring. Missing settings should start from standard values, which also makes it easier to trace a problem to its cause.
- Work in any code agent. A separate app is not ideal. Users want this inside the agent they already use. This led to the MCP plugin design.

# Solution Options


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Guhan Ashok Ganesh |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

We weighed several ways to deliver R2C to users. We built a standalone web app first because it let us test the experience quickly, and users then told us they would rather use R2C inside the code agent they already have. That is why we recommend an MCP plugin for pre-run alignment, with the web app as the home for team and hosted use.


## How to deliver R2C to users


| Option | What it means | Strengths | Weaknesses | What we decided |
|---|---|---|---|---|
| 1. Improve the existing terminal workflow | Better setup steps, clearer errors and documentation around today's commands | Cheapest. No new software to maintain | Leaves the hidden state in place and keeps R2C expert-only | Not pursued on its own. Its fixes, such as naming the exact cause of a stopped run, went into R2C Studio |
| 2. Standalone web app (R2C Studio) | One app to pick papers, run R2C, read results and chat, with no terminal | Full control of the experience. Room for collaboration, history and a hosted version | Another app to adopt. Needs its own model key. Concept-test users said a separate app is not ideal | Built as a prototype and a working app. Recommended as the home for team and hosted use |
| 3. Plugin inside the user's code agent (MCP) | R2C's pre-run alignment opens inside Claude Code, Copilot or Cursor, and the agent's own model does the work | No new app. No extra model cost. The code and the decision record stay in the user's own project, which eases the move to production | Depends on each agent's plugin support. Less control over the screen | Recommended for pre-run alignment. Designed in detail, not built |
| 4. Hosted platform for teams | Sign-in through the organization, shared projects, roles and an activity log | Supports team review and an audit trail | Needs someone to run it and secure it | Built as an optional mode of R2C Studio. Recommended after the plugin |


## How to generate code from a paper


| Option | Strengths | Weaknesses | What we decided |
|---|---|---|---|
| Generate in one go | Fast. Matches how many researchers use code agents today | When results do not match, users cannot tell which setting caused it, and the code is often abandoned | Not recommended as the default |
| Align first, then build module by module | Matches what the successful users in our research did. Every unclear setting is settled and recorded before code is written | More steps before the first line of code | Chosen. This is pre-run alignment, with default values so users are not overwhelmed |


## How to offer outputs beyond code


| Option | Strengths | Weaknesses | What we decided |
|---|---|---|---|
| Separate tools for simulation, research gaps and learning | Each can be built and tested on its own | Users have to leave R2C and start again for each one | Built this way as prototypes, to test each idea quickly |
| Tabs in one output dashboard | One place for everything about a paper, sharing the same run data and chat | Harder to build, and needs the engine's output to stay stable | Recommended. The User Journey shows these as dashboard tabs |


# System Architecture


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Nags Hanumanthappa (written up by Guhan Ashok Ganesh) |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

R2C has one engine and several surfaces around it. Honda's engine does the work of turning a paper into code. Our team built the surfaces that people use: R2C Studio, the pre-run alignment flow, the collaborative workspace and the outputs beyond code. Boyu's security sandbox protects the engine when it runs code written by an LLM.


## The R2C engine

Everything we built sits around the R2C engine (github.com/honda-research-institute/research2code) without changing its pipeline. The one exception is the security sandbox, which lives in a fork and is proposed for merging. We kept the engine's enforced process and trust report visible in every surface, because users and our benchmark both pointed to them as R2C's main advantage over general code agents.


## What we built around it


| Component | What it is | Status | Where in the repo |
|---|---|---|---|
| R2C Studio prototype | Clickable prototype of the researcher workspace and the collaborative workspace | Done. Deployed on GitHub Pages | prototypes/r2c-studio-prototype |
| R2C Studio app | Local app that runs the real pipeline, with chat. Optional hosted mode with sign-in | Working locally. Deploy scripts ready, not in use by real users | apps/r2c-studio, apps/deploy |
| Pre-run alignment | Paper map, scope and settings alignment before code is written | Prototype and design. MCP plugin is proposed, not built | prototypes/pre-alignment |
| Outputs beyond code | Simulation, research gap and learn-by-doing prototypes, plus extra output tabs | Prototypes with demo data | prototypes/beyond-code |
| Security sandbox | Runs every step of LLM-written code in an OS sandbox | Merged in Boyu's fork of the engine | github.com/Ender-600/research2code |


## How the pieces connect

- R2C Studio talks to the engine through a small server of its own. The browser never talks to the engine directly. Studio starts the engine's opencode server in the background on port 4097, launches runs the same way the engine's own launcher does, and reads results from each run's folder.
- The chat assistant does not go through the engine. It calls the model directly with read-only tools over the run folders, so it can explain a run without changing it.
- Pre-run alignment is designed as an MCP plugin. The code agent the user already has calls R2C's tools, R2C hands it one step at a time and checks each result with code, and the agent's own model does the work. The Pre-alignment System Architecture section explains this in detail.
- The outputs beyond code read a finished run's files, or a demo pack, and present them as a simulation, a gap analysis or a lesson. They do not change the engine's delivery.

## Files the surfaces rely on

Each run writes structured files that any surface can read. The most important are details/final_manifest.json (label, disclosures, stage summary), .pipeline/claims_ledger.json (claims and their status), .pipeline/probe_report.json (check results), .pipeline/progress.json (live stage state) and the .halt file, which gives the exact reason a run stopped. A future team should agree with Honda on which of these fields stay stable.


# User Journey


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Guhan Ashok Ganesh and Archana Vijayan Kamath |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

This section follows one researcher through R2C Studio from sign-in to sharing results. It joins the three feature tracks into one product flow: the project workspace and chat (collaboration), pre-run alignment before code is written, and the output dashboard with connectors (outputs beyond code).

*[Diagram: see the Word version]*

The board's legend marks each box as existing and unchanged, existing and updated, a new screen or step, a new dashboard tab, a media connector or a platform connector. The full board is in Figma: figma.com/board/5YOfCHG7loOu4flKeb6KMW.


## 1. Entry and projects

The researcher signs in and lands on Projects home. From there they open My Projects or Shared with Me, or create a new project and invite collaborators. Every path leads to the project's papers.


## 2. Project knowledge base

The first view of a project is its papers. The researcher can upload papers, stored in the cloud or locally, and then chooses what to do: Run R2C or Ask AI. Ask AI opens a private, general chat. Run R2C lets them select one or many papers, watch the run in progress, and then open the run output. From the output they can open the Output Dashboard, run the generated code in a notebook, or ask the AI clarifying questions about the result.


## 3. Understand the paper and align before code generation

Before code is written, the flow has two stages.

- Understand the target paper. Optionally, upload several papers and compare approaches to decide which one best fits the goal. Then choose the target paper and review its summary: the claim, the key contributions and the new modules.
- Align scope and settings. Set the scope of code generation by module and sub-module. Review the settings, especially the missing and high-impact ones, and change to an alternative value where needed. Confirm all settings, then start code generation. The result flows into the same run output as above.

## 4. AI chat on the output

The researcher first decides who can see a chat. A chat in the shared workspace is the main conversation, tied to a goal. Every message carries the sender's name and time as an audit trail, and the conversation can branch into numbered branches and sub-branches (for example 1.1 to 1.5). A private chat is visible only to its owner. The chat side panel shows the main conversation, papers and outputs with links into the dashboard tabs, a comparison of two branches, the research history (papers used and the audit trail) and the activity feed, including what connectors sent or synced.


## 5. Output dashboard

The R2C Run page shows a status banner (running, stopped or done), stat tiles for stages, elapsed time, dispatches and issues, and a stage table. While a run is going, the tiles and table update live and tabs fill in stage by stage. If the run stopped, the page offers the report summary and a Resume or Re-run. When the run is done or partly done, seven tabs open:


| Tab | What it shows | What the user can do |
|---|---|---|
| Code | The generated package with a git connection, and how each stage built it | Browse files, run in a notebook, push to or open in a repository |
| Dataset | The schema and a public or synthetic sample the code runs on | Preview rows, swap the sample, download or publish |
| Experiment | A rerun of the paper's experiment compared with the paper's reported numbers | Change parameters, re-run, compare runs side by side |
| Decision | The evidence weighed into a recommended next step: adopt, extend or drop | Accept, or challenge it, which opens a chat branch |
| Teaching module | A short interactive lesson and quiz | Change inputs, take the quiz, try a harder version |
| Knowledge graph | A clickable graph of related work around the paper's method | Open a node, add a related paper to the project |
| Evidence card | How strong each claim is: strong, partial, weak or missing | Open a claim to see its source passage and supporting output |

Every tab carries a note on assumptions and missing details, an Ask AI button that attaches the tab's context, and a way to send the tab's content through a connector. Tabs on the idea board but not in the prototype yet are Simulation, Research Assistant, Research Gap Map, Product, and Patent or Invention.


## 6. Connectors

Connectors take output out of R2C. Media connectors are one-way exports from output to content: slides and docs (Google Slides, Docs, Notion), video and audio explainers (YouTube, Loom, podcasts), and visuals and posts (Figma, Canva, LinkedIn, X). Platform connectors are two-way links that keep syncing: code and compute (GitHub, Colab, Jupyter), data and ML (Hugging Face, Kaggle, Weights and Biases), CAD and simulation (Tinkercad, AutoCAD), and learning and research (Coursera and other learning platforms, Zotero).

If the account is not connected yet, the user authorizes it (OAuth) and an admin policy check runs. The user then picks the tab output and its format, previews it, and sends it (media) or syncs it (platform). A confirmation links to the result, and the action is logged in the chat's activity and research history. Platform connectors show whether the sync is up to date or stale.


## Navigation and account

The left rail gives access to papers, projects, sessions (conversations), run history (all runs) and research tools (plugins). The avatar menu holds My projects, My profile, Settings (including connected accounts) and, for admins only, the usage dashboard with connector permissions.


# Pre-alignment System Architecture: MCP plugin Allows Seamless Integration


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Manman Lu |
| First Edit | Nov 21, 2026 |
| Latest Edit | Nov 21, 2026 |
| Status | In Review |


### Summary

Pre-alignment is an MCP plugin that runs inside the code agent the user already works in. That makes the experience seamless, and since there is no extra API key, the user pays nothing extra on top of the agent they already have. R2C leads and checks: its pipeline hands the agent one step at a time, the agent’s own model does the work, and R2C verifies each result with code before saving it. The user confirms scope and unclear settings in the fullscreen R2C screen, and the agent then writes the code in the same project, which makes the path to production smooth.

*[Diagram: see the Word version]*

System design: R2C Pre-alignment as an MCP plugin

We propose building R2C Pre-alignment as an MCP plugin that runs inside the code agent the user already works in, such as Claude Code, GitHub Copilot or Cursor.

Why MCP

- Seamless. Users never leave their code agent. They ask the agent to read a paper, and Pre-alignment opens right there, fullscreen. There is no new app to learn and no switching between tools.
- No extra API cost. R2C calls no model of its own and needs no API key. Every step runs on the model the user already pays for. At Claude Sonnet 5.5 API rates, reading and checking one paper costs about $0.60 (estimate).
- A smoother path to production. The confirmed settings, the code and the record of every decision all live in the user’s own project and agent. Moving from a reproduction to production work continues in the same place, with the same history.
How it works

R2C has three layers inside the plugin:

- R2C screen (top). The existing prototype, opened fullscreen in the code agent. Here the user reviews the paper, sets the scope, confirms unclear settings and handles new gaps.
- Tools and pipeline (middle). Tools are fixed functions the agent calls. The pipeline holds R2C’s steps, prompts and checks. It hands the agent one step at a time, with only the paper sections that step needs. The agent’s model does the work and hands back the result. R2C checks it with code before saving and only then gives the next step, so the agent can’t skip steps or flood its context with the whole paper.
- Shared files (bottom). Local files that hold the paper map, settings, gaps and log. The screen, tools and pipeline all read and write them.
Critique runs beside each step. Code checks, such as quote matching and parse quality, are free. Model checks cover only high-impact items and items in doubt. Anything critique can’t resolve goes to the user in Pre-alignment, and the agent never fills an unclear value silently.

The user decides at three points: scope, Pre-alignment, and new gaps found while coding. Everything else runs in the background, already checked. Once settings are confirmed, the agent writes the code with its own model and tools, and reports back anything the paper leaves unclear.


# Pre-alignment Agent Structure: How the User, Agent and Critique Work Together


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Manman Lu |
| First Edit | Nov 21, 2026 |
| Latest Edit | Nov 21, 2026 |
| Status | In Review |


### Summary

Pre-alignment turns a research paper into code through three layers that work together. The user makes the decisions. The agent does the reading and building. Critique checks each agent step before its result reaches the user. The user steps in at three points only; everything else runs in the background, already checked.


## Design Principle

- Precision. Every setting carries an exact quote from the paper, checked against the original text. The scan runs three times so that a setting missed once is caught, and a model from a different provider gives a second opinion where runs disagree.
- Controlled cost. Each step reads only the part of the paper it needs, and the scan covers only the modules in scope. Extra LLM checks go only to items in doubt, one round each. R2C’s own spend stays under $2 per paper, about $1 at the recommended setting (rough estimate; real cost depends on the model the user picks).
- The user stays in control. The user decides and resolves any dispute. No unclear value is filled silently, and every change is recorded in the Alignment log.
- Builds on what users already have. Coding runs in the code agent the user already pays for, so R2C focuses on reading the paper well.
*[Diagram: see the Word version]*


## How to read the overview


| Lane | Who | What it shows |
|---|---|---|
| User | The researcher or engineer | What the user does at each stage |
| Agent | R2C’s pipeline, then the user’s code agent | The actions taken to turn the paper into code |
| Critique | Checks attached to agent steps | How each result is verified before it is used |

Color key: lime boxes use an LLM; black boxes are plain code with no LLM; white boxes are the user. Every agent and critique step is one or the other, so the slide shows at a glance where model cost and judgment come in.


## User lane: four steps, three decisions

The user’s steps match the tabs in the R2C prototype. The user reads in the first step and decides in the other three.


| Step | What the user does | Decision |
|---|---|---|
| 1 · Review the paper | Reads the brief: problem, contributions, claims and how strong the evidence is | None; this is understanding |
| 2 · Set scope | Picks which modules to build | Which modules to build |
| 3 · Pre-run alignment | Confirms settings the paper leaves unclear, and resolves any disputes critique could not settle | Which value to use |
| 4 · Code and test | Handles new gaps found while the code is written | How to handle each new gap |


## Agent lane: six steps in a straight line

The pipeline runs in a fixed order. Each step reads only the part of the paper it needs and writes structured results that the next step uses. Only the first step runs without an LLM.


| Step | What the agent does | Runs on |
|---|---|---|
| Parse | Breaks the PDF into sections, tables, equations and references, each tagged with its page and section | Code |
| Map the paper | Understands the argument: problem, contributions, premises, claims | LLM |
| Split modules | Divides the method into buildable modules and records what each needs and produces | LLM |
| Scan settings | Finds every setting for the in-scope modules, each with an exact quote from the paper | LLM |
| Fill gaps | Proposes a temporary value for each setting the paper leaves out, with its source and impact | LLM |
| Write and test | Writes and tests the code for the in-scope modules | LLM, in the user’s own code agent |

Why Parse needs no LLM. A PDF already stores each word, its position and its font size. Parse reads these out and sorts them by rule: large bold lines are headings, aligned rows are tables. It copies the text exactly, which later steps rely on to check quotes. Understanding starts at Map the paper, which is where the LLM comes in.


## Critique lane: a check under each step

Each check sits under the step it verifies. If it finds a problem, the result goes back to that step to be fixed and retried. The user never sees results that failed a check.


| Check | Verifies | Step it checks | Runs on |
|---|---|---|---|
| Parse check | Tables that don’t line up, garbled equations, pages with almost no text | Parse | Code |
| Module fit check | Every module’s inputs come from another module, and the modules cover the whole method | Split modules | LLM, after a quick code check |
| Consistency check | The scan is run three times; every quote is found in the paper and the runs agree | Scan settings | LLM (two extra runs), compared by code |
| Second opinion | Only the settings where the three runs disagree | Scan settings | LLM from a different provider |
| Source check | Each high-impact temporary value has a real basis | Fill gaps | LLM |
| Code vs settings | The values in the code match the settings the user confirmed | Write and test | LLM, in the user’s code agent |

When critique can’t settle it. If the Second opinion or the Source check still can’t resolve an item, it doesn’t guess. The item goes to the user as a dispute in Pre-run alignment, next to the other gaps, and the user chooses the value. Most items resolve automatically, so the user sees only a few per paper.


## How the lanes connect

Three links tie the lanes together.

- Scope directs the agent. The modules the user picks in Set scope go into Scan settings. From there the scan, gap filling and code cover only those modules. If the user changes nothing, the scope is the whole paper.
- Disputes come back to the user. Items critique can’t resolve appear in Pre-run alignment for the user to decide. The agent never settles a disagreement by guessing.
- Coding happens in the user’s own code agent. R2C hands over each module’s spec and the confirmed settings through a small connector (an MCP server). Copilot, Claude Code or Cursor writes the code. When it finds something the paper doesn’t make clear, it reports a new gap, and that gap appears in Code and test for the user.

# Pre-alignment: Feedback, Compare Approaches and Evaluation Plan


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Manman Lu (written up by Guhan Ashok Ganesh) |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

After the midterm we kept the core pre-run alignment flow and added a step to compare approaches across papers before generating code. We also wrote an evaluation plan. The plan has not been run yet.


## Feedback and what we did


| Feedback | What we did | Type |
|---|---|---|
| The flow matched how researchers work. The modular build and per-module audit resonated | Kept it as the core flow and documented the workflow and design rationale | Document |
| Multi-paper comparison is the next priority, especially for product teams | Added Compare approaches before Review the paper | Build |
| Academics anchor on the paper, while product teams care about their own environment | Let users test approaches on their own data and metric | Build |
| Honda asked to bridge research to product | Show how the alignment log can carry into production guardrails | Document |
| It should work as a plugin for VS Code, Devin or MCP | Designed the MCP plugin and documented integration options | Document |


## Compare approaches (Dec 4 mockup)

Before generating code, the user can ask R2C to find papers that solve the same problem in a different way. R2C suggests up to four papers, and the user picks up to three. Papers that already compared themselves against the user's paper come first, because they often hold a fair comparison.

R2C then does a light read of each paper: the problem, the method, the headline results and the setup behind them. It does not do a full read until the user picks a paper. The comparison page states plainly which numbers can be compared and which cannot. In the example, three methods for training with wrong labels report results under different noise levels, model sizes and reporting methods, so their headline numbers cannot be ranked. The one fair comparison comes from a paper that re-ran another method under its own setup. There, the same method scored 87.62% in its own paper and 75.20% in the other paper's setup, which shows that the setup can move the number far more than the method does.

The user can also test the approaches on their own conditions. R2C builds a small version of each one, first checks each against its own paper's small setting, and then runs all of them on the user's data. A method that needs an input the user does not have is shown as "could not run", with what is missing. Every step shows an estimated cost before it runs.


## Evaluation plan (not yet run)


|  | Intrinsic: is the output right? | Extrinsic: does it help users? |
|---|---|---|
| North star | Setting alignment rate: the share of settings that are right, or are gaps the user accepted knowingly | User satisfaction, 1 to 5, compared with the tool they use today (3 means the same) |
| Sub-measures | Stated-setting accuracy, missing-setting detection rate, default accuracy (reported separately) | Time to finish code generation compared with their own past reproduction. Ratings for auditability, workflow fit and understanding |
| Test set | 5 papers from machine learning and robotics, on a mid-tier model | 3 to 5 users, each bringing 1 or 2 papers they have already reproduced |

A setting counts as aligned if it matches the true value, or if R2C flagged it as missing, showed its source, and the user confirmed it.


# Collaboration


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Archana Vijayan Kamath (written up by Guhan Ashok Ganesh) |
| First Edit | Nov 23, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

Research is rarely done alone, but R2C was built for one person on one laptop. The collaborative workspace lets a team share projects, see who did what, branch a conversation without losing the main thread, and continue from earlier research. It is built into the R2C Studio prototype. The hosted R2C Studio app already enforces the same project roles on a server.


## The problem

Paper reproduction is usually team work. A student reproduces a baseline, an advisor reviews it, and a product team later decides whether to adopt it. With R2C as it stood, each person's runs and conversations lived on their own laptop, and there was no record of who decided what.


## What the prototype shows


| Feature | What it does |
|---|---|
| Shared projects and roles | Projects have Owners, Editors and Viewers. Owners invite people and approve access requests. An activity feed shows who did what |
| Researcher profiles | Switch between team members to see the same project from each person's role |
| Branching conversations | Branch from any message to try another direction, compare branches, rename or archive them. Branches never change the main conversation. Runs stay at project level |
| Continue from previous research | A four-step flow: pick earlier work, add a new paper, compare them, choose what to reuse. A research history chain shows how the work built up |
| Admin dashboard | Researcher journey, feature usage and feedback. All figures are demo data. An "About this data" panel lists the tracking each number would need |


## What is real and what is demo

The prototype is a Wizard of Oz build. The run data is real output from an R2C run. Chat replies, researchers, projects, invitations, branches and dashboard numbers are sample data held in the browser. Nothing is saved or shared, and roles are enforced in the browser only.


## Path to production

The hosted mode of the R2C Studio app already implements the server side of several of these features: sign-in through the organization's accounts (OpenID Connect), projects that own papers, Owner, Editor and Viewer roles checked on the server, private conversations that the owner can share with the project, and an activity log that records names and ids only. Still to build:

- Branching, continuing from earlier research and the admin dashboard on the real server.
- Shared context stored in a .r2c folder in the project's repository: a decision log, an experiment log and reviewer sign-off.
- Analytics that aggregate on the server and never include paper text, code, chat messages or keys.

# R2C Studio and the Chat Assistant


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Guhan Ashok Ganesh |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

R2C Studio is a web app for R2C that replaces the terminal. The user picks papers, runs the pipeline, watches progress, reads results and chats about them in one place. It started as a clickable prototype and became a working app that runs the real pipeline.


## Why we built it

When we set R2C up ourselves, we hit nine points of friction before a run started. The run command looked like a shell command but only worked inside opencode. The API key template was easy to confuse with the real settings file. The start script silently reused a server running with old settings. Provider limits showed up as red retry lines with no guidance. Nothing confirmed that a run had started. When the model's free quota ran out, the plain-language report said the server connection had failed. The pattern was clear: every piece of state was hidden until something failed.


## What it does

- Start screen. Open a folder, see its papers and earlier runs, tick papers and click Run R2C.
- Run pane next to the conversation. Tabs for Overview, Evidence (claims and checks), Method, Code, Notebook, Decisions, Timeline and Report. Tabs unlock as their stage finishes.
- The trust label is never shown alone. It always comes with what it covers and what it does not promise.
- Recovery screen. When a run stops, Studio reads the exact cause from the run's .halt record and names it in plain words, such as "Your Google free quota ran out". It then offers fixes: switch model and resume, resume when the quota resets, or add billing.
- Settings. Paste keys with show and hide, test them, and change models without restarting anything.
- Hosted mode (optional). Sign-in, projects, roles and an activity log, described in the Collaboration section. Deploy scripts for Fly.io are in apps/deploy.

## The chat assistant

The chat assistant answers questions about runs, such as "What does verified actually mean here?" or "Which checks could not run, and does it matter?". Its instructions are adapted from R2C's own companion agent and kept close to Honda's original, but made read-only.

- Context. A snapshot of the workspace and a digest of any live run go into every request.
- Tools. Seven read-only tools over run folders and papers. It cannot launch runs, change the trust label or edit the pipeline's records.
- Grounding. At first the chat named the wrong file for data loading. Adding a map of the code files and their functions, plus a rule to check before naming a file, fixed this.
- Memory. Conversations are saved, and long ones are summarised after 16 turns.
- Reliability. On free-tier models, one answer once took 22 seconds of silence. With automatic fallback to another model and a 12-second limit on the first response, answers now start in about 2 seconds.
- Safety. Input and tool-round limits, labelling of untrusted text from papers, and keys never sent to the browser in hosted mode.
Editing code from chat is out of scope. It needs its own design: a tool loop with write access, re-running the engine's checks, version history and undo.


## Status

The prototype is complete and public on GitHub Pages. The app works locally against the real engine and has tests. The hosted mode is built and tested locally but has not been used by real users. Neither the app nor the prototype includes pre-run alignment yet.


# Outputs Beyond Code


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Nags Hanumanthappa (written up by Guhan Ashok Ganesh) |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

Code is not the only thing people need from a paper. Some want to see the method behave, some want to know what is still unsolved, and some want to learn the method by doing it. We built three standalone prototypes for these needs and extra output tabs for the R2C viewer.


## Prototypes


| Output | For whom | What it does | Run it |
|---|---|---|---|
| Research to Simulation | Researchers and engineers who want to see how a method behaves | Turns a method into an interactive simulation. The demo is a path planner: change the start, goal and obstacles and watch the planner respond. Results separate what the paper supports from assumptions we made | python3 server.py, port 8801 |
| Research to Research Gap | Researchers choosing their next project, and product teams | Shows findings, limitations, gaps with supporting passages, the authors' stated future work and prioritised next steps. Labels each gap as author-acknowledged or inferred. Adds nearby opportunities and a TAM, SAM and SOM check | python3 server.py, port 8802 |
| Research to Learn by Doing | Students learning a method | Turns the method into a guided exercise with a small example dataset, step-by-step walkthrough, feedback on mistakes and a challenge. Labels what comes from the paper and what was simplified for teaching | python3 server.py, port 8803 |
| Output screen tabs | Any R2C user | Adds Dataset, Experiment, Decision, Teaching, Knowledge graph and Evidence tabs to R2C's run viewer, built from files a finished run already wrote | Files to add to the engine's scripts folder |

Each prototype uses only Python's standard library, has unit tests (python3 test_demo.py) and a Connectors button listing future integrations, such as AutoCAD, Tinkercad, MATLAB and Gazebo for simulation, and Coursera, edX and Kaggle Learn for learning.


## Honest limits

- Not every paper has enough detail for a faithful simulation. When details are missing, the tool says what is missing and offers a simpler simulation with its assumptions stated.
- A single paper cannot prove that a gap is new across the whole field. The tool labels evidence from the uploaded paper separately from anything that would need related literature.
- All three prototypes run on demo packs. They are not connected to the R2C agents yet.

## Feedback after the midterm


| Feedback | What we will do |
|---|---|
| The scope landed well. The dataset, experiment and decision tabs gave a full view of each paper | Write up each output with a user and use case |
| Researchers outside computer science want charts of the data, not code | Add a Visualize results output that draws graphs from the paper's data, with or without code |
| Link papers: references and the papers that cite them | Grow the dataset tab into a citation graph to find alternative methods |
| Product teams weigh many papers, and research gaps matter across papers | Fold the research gap and simulation outputs into the multi-paper comparison |
| Get research used, not only coded | Map the paths from research to product (below) |


## Bridging research to product

We mapped 21 ways to move a research idea into a product people use, in five groups: meet users where they already work, start small and safe, connect research and product people, prove value before scaling, and scale beyond one team. R2C has already done one of them by open-sourcing its core. We recommend two next: embed R2C in the tools users already work in, and roll it out in stages with experiments.


# Security: OS Sandbox for LLM-Written Code


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Boyu Liu (written up by Guhan Ashok Ganesh) |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

R2C runs code that an LLM wrote, on the user's own computer. Before this work, that code could read the user's API key and private files, reach the internet, and change earlier results. Boyu's fork now runs every step of generated code inside an OS-level sandbox.


## The risks it closes


| Before, generated code could | Now, inside the sandbox |
|---|---|
| Steal the model API key | The key never enters the step, and .env cannot be read |
| Read SSH keys or private files | The home directory cannot be read |
| Send data out or download payloads | No network. Package installs reach PyPI only |
| Call the local opencode server, which has no authentication | Localhost is blocked |
| Change the repository or past results | It can write only to its own run. Earlier evidence is read-only |
| Pollute the driver's Python packages | Each run installs into its own virtual environment |


## How it works

The fork uses Anthropic's Sandbox Runtime (srt), which is open source under Apache 2.0 and in beta. It wraps a single command in an OS-level sandbox: Seatbelt on macOS and bubblewrap on Linux. File and network rules are set per command, with no container. Package installs can write only to the run's virtual environment and reach only PyPI. Every other step can write only to the run folder and has no network. The API key, the opencode server and the driver stay outside the sandbox. If the sandbox cannot start, the step fails. It never runs unsandboxed.

The fork also adds an optional container that runs the whole pipeline, a hashed lockfile for dependencies, safer loading of model weight files, and blocks the shell tool for three agents that had no permission rules.


## Where it is

github.com/Ender-600/research2code, main branch (scripts/exec_sandbox.py and the sandbox folder). The fork is 8 commits ahead of Honda's main branch and not behind it, with tests for each change. It has not yet been offered to Honda's main repository.


# Design System


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Guhan Ashok Ganesh |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

One design system covers R2C Studio, the pre-run alignment flow, the collaborative workspace and the outputs beyond code, so a future team can build new screens that look like one product.


## Principles

- Calm and precise. Structure comes from thin rules and white space, not stacks of rounded cards.
- Color means something. Plum shows what is selected or where you are. Ochre means a person needs to look. Status colors are used only for status: moss for verified, ochre for draft, slate for untested and brick for stopped.
- No blue accents, and no orange or cream that would make R2C look like another AI product.
- Geist for interface text and Geist Mono for code.
- The trust label is never presented as a celebration. It always comes with what it does not promise.

## Version 0.2 (Nov 5, 2026)

Manman listed every design element the pre-run alignment prototype uses, with its current value. Version 0.2 fills in a value for each one, so that pre-run alignment matches R2C Studio. We kept Studio's base (Geist, rounded corners, plum accent, dark mode) instead of the prototype's look (Archivo, square corners, lime accent), because the Studio code already uses it. An added section covers the collaborative workspace and the outputs beyond code.


## Files

docs/design-system in the repository holds the visual reference (HTML and PDF), Manman's input specification and the filled version 0.2.

Still open: the product name (R2C Studio or Paper2Code), a logo, and moving the new values into the Studio code.


# Recommendations for Next Steps and Handover


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Nags Hanumanthappa (written up by Guhan Ashok Ganesh) |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

This section is for whoever picks R2C up next. It lists what to do first, what is still open, and where everything is.


## Recommended order of work


| Priority | Work | Why | Starting point |
|---|---|---|---|
| 1 | Build pre-run alignment as an MCP plugin | Users want R2C inside their own code agent, and it needs no separate API key | Pre-alignment System Architecture section. Tools: analyze_paper, next_step, save_result, get_settings, report_gap |
| 2 | Run the evaluation plan | We have user feedback but no measured results yet | Pre-alignment Feedback and Evaluation Plan section |
| 3 | Offer the security sandbox to Honda's main repository | Every R2C user runs LLM-written code on their own computer | github.com/Ender-600/research2code |
| 4 | Add Compare approaches and default-first settings to the working product | Both came out of concept testing | prototypes/pre-alignment/compare-approaches-dec4 |
| 5 | Move collaborative features onto the hosted Studio server | The server already enforces roles. Branching, continuing research and analytics are browser-only today | apps/r2c-studio, prototypes/r2c-studio-prototype |
| 6 | Visualize results and a citation graph | Asked for by researchers outside computer science and by Honda | prototypes/beyond-code |
| 7 | Live connectors for simulation and learning tools | Listed in each prototype; none are wired yet | prototypes/beyond-code |


## Feedback on the R2C engine

We found these while setting up and running R2C, and while building Studio on top of it. Each is small, and fixing them would remove most of the setup friction we saw.


| Issue | What happens | Suggested fix |
|---|---|---|
| Quota errors reported as server failures | When a free model quota ran out at Stage 1, REPORT.md said the model server connection had failed. The .halt file had the correct cause | Build the plain-language summary from the .halt file's reason and halt class |
| Stale server reused after a settings change | r2c-start.sh attaches to a server already running on the port, so changes to .env have no effect until the old process is stopped by hand | Restart, or warn, when the running server was started with different settings |
| .env and .env.example are easy to confuse | A key placed in .env.example is never read, with no message | Check for a key at start and say which file it must go in |
| The run command looks like a shell command | /r2c-run only works inside opencode. Typed in a terminal it fails, and typed without the slash it is sent as chat and does nothing visible | Offer a shell entry point, such as a CLI that starts a run |
| No confirmation that a run started | The live view kept saying "No runs yet" after launch | Show the run as soon as it is queued |
| Provider limits shown as raw retries | Rate limits and overloads appear as red retry lines with no guidance | Explain the limit and suggest a fix, such as another model or a wait time |
| Stopped banner on a finished run | One run view showed a red Stopped banner on a run marked completed with nothing halted | Check the banner logic against the run's final state |


## Decisions we need from Honda

- Which run-folder files and fields will stay stable for surfaces built on the engine?
- Which code agents should the plugin support first: Claude Code, GitHub Copilot, Cursor or Devin?
- Should the sandbox become the default in the main repository?
- Who will own the hosted Studio, and which sign-in provider should it use?

## How to pick this up

- Ask any team member for access to the r2c-capstone repository (github.com/guhanashok07/r2c-capstone), then start with its README. It explains every folder and how to run each piece.
- The engine itself is not copied into the repository. Use Honda's repository, or Boyu's fork for the sandbox.
- Every prototype runs on a laptop with Python 3 and a browser. None needs a paid key. The Studio app needs a model key to run the real pipeline.
- For questions about a feature track, contact its owner in the Team & Contribution section.

# Key Learnings (Learnings Field Guide)


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Team (compiled by Guhan Ashok Ganesh) |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

What we now know that we did not know at the start, written for the next team that builds paper-to-code tools.

- Sep 25, 2026. Missing settings are the problem, not code. Researchers can usually get code. What they cannot get are the hyperparameters, preprocessing and evaluation details the paper leaves out, and those decide whether the result matches. A paper-to-code tool should spend its effort finding and confirming those settings.
- Oct 6, 2026. Hidden state is the biggest usability problem in agent tools. Every setup failure we hit came from state the user could not see: which settings were loaded, which server was running, whether a run existed, why it stopped. Show that state before the user needs to ask.
- Oct 6, 2026. Read the exact cause, not the summary. The engine's plain-language report blamed the server for what was really a quota error, while the .halt file had the exact cause. When explaining failures to users, read the machine record and translate it.
- Oct 9, 2026. Build the experience on real output and script the rest. A Wizard of Oz prototype on a real run's files let us test the experience long before live runs were reliable. Never show a finished result the engine did not produce, or the demo stops being evidence.
- Oct 6, 2026. Free-tier models are not a base for a demo or a product. Quotas run out partway through runs, and pipeline and chat compete for the same quota. Plan for fallback models and separate keys from day one.
- Nov 2026. Align before you generate. The users who succeed confirm scope and settings first, then build one module at a time. Tools should make that path the easy one.
- Nov 2026. Go to where users already work. Users did not want another app. A plugin inside their code agent also removes the need for a separate API key.
- Nov 10, 2026. Treat generated code as untrusted. Run each step in its own sandbox with no network and no access to keys, and fail closed: if the sandbox cannot start, do not run the step.
- Oct 23, 2026. Say what the paper supports and what you assumed. Simulations, gap analyses and lessons are all more useful when they label which parts come from the paper and which were filled in.

# Experiments Log


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Team (compiled by Guhan Ashok Ganesh) |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

A short record of what we tried and how it went, including what did not work. Each entry gives the date, what we tried and how, the result, and what we did next.

- Sep 16, 2026. Expert interview on who does the work. Spoke with a CMU Robotics Institute professor for 15 minutes. Result: graduate students do most paper-to-code work, and code availability depends a lot on the field. Next: focus recruiting on graduate researchers in Computer Science, then Computational Biology.
- Sep 2026. Social listening on reproduction pain. Read public discussions by ML researchers and research engineers. Result: five findings, led by "missing settings, not code, are the main problem". Next: test this in interviews.
- Sep 25, 2026. Hypothesis review with Honda. Checked four hypotheses against interviews, social listening and a benchmark of existing tools. Result: need and applicability held. The claim that R2C produces better code than alternatives did not hold on code quality alone. Next: position R2C on its process and trust report, not code quality.
- Sep to Oct 2026. Six user interviews on how people reproduce papers. Result: the people who succeed align on settings before generating code. Next: design pre-run alignment.
- Oct 6, 2026. First-hand setup of the R2C engine, as a usability test of one. Result: nine points of friction before a run started, all caused by hidden state. The free-tier model quota ran out at Stage 1, and the report blamed the server. Next: build an app that hides the engine and explains failures.
- Oct 6, 2026. Studio prototype v0 review. Built a clickable prototype on data from a real run. Result: it looked AI-generated, which we traced to the cream background and the Inter font. Next: neutral palette, Geist font, plum accent.
- Oct 6, 2026. Studio chat on free-tier models. Result: one answer took 22 seconds of silence, and pipeline and chat shared one daily quota. The chat also named the wrong file for data loading. Next: model fallback with a 12-second first-response limit (answers now start in about 2 seconds), a separate chat key, and a code map for grounding.
- Oct 9, 2026. Sponsor demo with a Wizard of Oz run on top of the real app. Result: the demo worked end to end. Having separate Chat and Work modes in the composer confused people. Next: removed Work mode and replaced it with one Run R2C button.
- Oct 23, 2026. Outputs beyond code. Built simulation, research gap and learn-by-doing prototypes on demo packs. Result: early layouts distorted and had to be fixed, then each was redesigned as a workbench. Next: present to Honda.
- Oct 30, 2026. Collaborative workspace. Added shared projects, roles, branching, continue-from-previous-research and an admin dashboard to the Studio prototype. Result: the flows work in the browser, but nothing is saved or enforced. Next: server-side roles.
- Oct to Nov 2026. Concept tests of pre-run alignment with three users. Result: all three confirmed the core flow. They asked for comparison across papers, default-first settings and working inside their own code agent. Next: Compare approaches and the MCP plugin design.
- Nov 2, 2026. Hosted R2C Studio. Added a server with sign-in, projects, roles, an activity log and Fly.io deploy scripts. Result: works and passes tests locally. Not yet used by real users. Next: connect it to the collaborative prototype's features.
- Nov 5, 2026. Design system v0.2. Filled Manman's specification to bring pre-run alignment in line with Studio. Result: one set of values for all tracks. Next: move the values into code.
- Nov 7 to 10, 2026. Security sandbox. First ran the whole pipeline in a container, then moved to a per-step OS sandbox for each step that runs generated code. Result: merged in Boyu's fork with tests. Next: offer it to Honda's main repository.
- Nov 20, 2026. Post-midterm review with Honda. Result: pre-run alignment matched how researchers work. Honda asked us to bridge research to product and to focus on documentation. Next: one plan per feature track for the final presentation.
- Dec 4, 2026. Final presentation and the Compare approaches mockup. Result: presented three demos and an evaluation plan. Next: hand over the documentation and the repository.

# Retrospective


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Team (compiled by Guhan Ashok Ganesh) |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

Looking back on the semester as a team: what worked, what did not, and what we would do differently on a project like this.


## What went well

- Starting from real users and real data. Interviews, social listening and a first-hand setup of R2C showed us early that the problem was missing settings and hidden state, not code quality. That kept the work focused.
- Prototyping on real run output. Building Wizard of Oz prototypes on the files of a real R2C run let us test the experience with users and with Honda long before live runs were reliable.
- Honest demos. We never showed a finished result the engine had not produced, which kept the demos credible with Honda.
- Parallel tracks after the midterm. Each person owning one track gave Honda several concrete directions to choose from, each with a working prototype.
- Treating safety as part of the product. The sandbox closed real risks in running LLM-written code, and it fails closed rather than quietly running unprotected.

## What did not go well

- Live runs were unreliable. Free-tier model quotas often ran out partway through a run, so we relied on saved runs for most demos.
- We did not measure outcomes. The evaluation plan was written late and not run, so our claims rest on six interviews and three concept tests rather than measured results.
- The tracks drifted apart. Work lived in separate repositories with different visual styles and was only brought together at the end, through design system v0.2 and the shared handover repository.
- Wide scope. Five tracks gave breadth but limited depth. The MCP plugin, our main recommendation, is designed but not built.
- The research-to-product direction arrived late. Honda's wider brief came after the midterm, when there was little time left to test with product teams.

## What we would do differently

These are also our suggestions for Honda's future student collaborations.

- Agree on one shared repository, one design system and one shared definition of done in the first week.
- Set up paid model keys and a stable test environment in the first weeks, so live runs do not depend on free quotas.
- Run a small, measurable evaluation before the midterm, and repeat it at the end.
- Choose a primary user segment earlier: academic researchers, applied ML teams or product teams.
- Bring Honda's product perspective in from the start, alongside the research perspective.

# Artifacts and Links


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Guhan Ashok Ganesh |
| First Edit | Dec 10, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

Where every deliverable lives.


| Artifact | Owner | Location |
|---|---|---|
| All code and prototypes in one place | Team | r2c-capstone repository (see its README) |
| R2C Studio prototype, live | Guhan, Archana | guhanashok07.github.io/r2c-frontend |
| R2C Studio prototype, source | Archana, Guhan | github.com/archanavijayank/r2c-frontend and prototypes/r2c-studio-prototype |
| R2C Studio app and hosted mode | Guhan | apps/r2c-studio and apps/deploy |
| Pre-run alignment prototypes | Manman | prototypes/pre-alignment |
| Outputs beyond code | Nags | github.com/nagh2312/CMU-X-research2code and prototypes/beyond-code |
| Security sandbox | Boyu | github.com/Ender-600/research2code |
| R2C engine | Honda 99P Labs | github.com/honda-research-institute/research2code |
| Design system | Guhan, Manman | docs/design-system |
| Final presentation, Dec 4 | Manman | docs/presentations |
| End-to-end user flow (FigJam) | Archana, Guhan | figma.com/board/5YOfCHG7loOu4flKeb6KMW (also docs/user-journey) |


# Team & Contribution


### Document Metadata & Version Control


| Property | Value |
|---|---|
| Author | Manman Lu |
| First Edit | Nov 21, 2026 |
| Latest Edit | Dec 11, 2026 |
| Status | In Review |


### Summary

This document presents the final capstone project deliverable for the R2C project, detailing team contributions, roles, and administrative contacts.


### Project team


| Name | Association | Email | Role & Responsibility |
|---|---|---|---|
| Manman Lu First Contact | 2026’ MSPM, Tepper, CMU | manmanl@andrew.cmu.edu | Team Orchestration User Research Pre-alignment Design and execution Also: Final presentation |
| Archana Vijayan Kamath | 2026’ MSPM, Tepper, CMU | archanak@andrew.cmu.edu | Collaborative Space Design Also: Collaborative workspace prototype, executive summary |
| Guhan Ashok Ganesh | 2026’ MSPM, Tepper, CMU |  | Design System, Documentation Also: R2C Studio prototype and app (chat assistant, hosted mode), code repository |
| Nags Hanumanthappa | 2026’ MSPM, Tepper, CMU | nhanuman@andrew.cmu.edu | Beyond code design and execution, Blog Also: Outputs beyond code prototypes (simulation, research gap, learn by doing), system architecture, future scope |
| Boyu Liu |  |  | Security improvement Collaborative Space Execution |


### Stakeholders

Honda Counter Partner: Ryan Lingo 

CMU Advisor: Professor David Lamont

CMU Administration: Brad EibenJordan Tuttle


# Appendix: Team Checklist (from the working draft)

This is the team checklist from the Dec 1 working draft, kept unchanged so nothing is lost.

- Blog post
Q to Ryan: when to post?

How long?

- Documents
Q to Ryan: Preferred format (word, ppt or ?)

- Executive Summary (Archana)
- Overall approach (Manman)
- User Research (Manman)
- Feature description (all)
- Pre-alignment (Manman)
- Collaboration part (Front End + Back-end Archana)
- System architecture (Nags)
- Agent structure
- Pre-alignment (Manman)
- AI Chat Agent (Archana)
- Simulation + Research Gap (Nags)
- Experiment log (feedback and changes) (all)
- Future scope (or a section to brief the reader on how to pick this up and maintain continuity)  (Nags)
- Team contact and contribution (Manman)
- Final presentation deck (Manman)
- Artifacts
- All prototypes (codes in Github + deployed links)
- GitHub to have descriptions, readme files, clean structure etc.
- Figma for end-to-end user flow - Archana
- Design System - GG
- User Journey Previous - GG + Archana (Any additions in User-flow in Figma, pls inform) - —Add last–
- Experimental Log Previous - All
Note:

- Check for AI generated
- Structured, short and concise descriptions