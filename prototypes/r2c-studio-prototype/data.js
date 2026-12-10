window.R2C_DATA = {
 "slug": "deep-batch-active-learning",
 "paper": {
  "title": "Deep Batch Active Learning by Diverse, Uncertain Gradient Lower Bounds",
  "authors": "Jordan T. Ash Princeton University Chicheng Zhang University of Arizona Akshay Krishnamurthy Microsoft Research NYC",
  "abstract": "We design a new algorithm for batch active learning with deep neural network models. Our algorithm, Batch Active learning by Diverse Gradient Embeddings (BADGE), samples groups of points that are disparate and high magnitude when represented in a hallucinated gradient space, a strategy designed to incorporate both predictive uncertainty and sample diversity into every selected batch. Crucially, BADGE trades off between uncertainty and diversity without requiring any hand-tuned hyperparameters. While other approaches sometimes succeed for particular batch sizes or architectures, BADGE consistently performs as well or better, making it a useful option for real world active learning problems."
 },
 "label": "verified",
 "probe_counts": {
  "pass": 12,
  "unprobeable": 4
 },
 "demo_verdict": {
  "schema_version": null,
  "verdict": "succeeded",
  "evidence_line": "round 5: labels=600, selected=100, training loss=0.257, test accuracy=0.876 (peak 0.876 vs chance 0.10)",
  "evidence_cell": 32,
  "decided_by": "beats_chance",
  "reason": null,
  "evidence_status": null
 },
 "disclosures": [
  {
   "source": "probe",
   "id": "AL-1",
   "message": "loop cell needs unknown name 'F' \u2014 extend the seeding table or probe by hand \u2014 This finding carries probe ref `al_loop.microharness`, but the methodology contract declares no such verification ref. The finding remains unbound; this is a probe-side or analyzer-side coverage gap, not evidence about the paper.",
   "verdict": "unprobeable",
   "observed_verdict": null,
   "severity": null,
   "evidence": "notebook.ipynb:3cb9319a"
  },
  {
   "source": "probe",
   "id": "AL-3",
   "message": "in-loop training builds a fresh model each round (fresh-weights behavior is AL-4's complementary check) \u2014 This finding carries known probe ref `al_loop.fresh_retrain`, but declares no callable or element anchor that could reach a methodology obligation. The result is unanchored coverage, not certification evidence.",
   "verdict": "binding_gap",
   "observed_verdict": "pass",
   "severity": null,
   "evidence": null
  },
  {
   "source": "probe",
   "id": "AL-7",
   "message": "post-acquisition learning-curve points are retrained/evaluated after the label merge \u2014 This finding carries probe ref `al_loop.eval_label_alignment`, but the methodology contract declares no such verification ref. The finding remains unbound; this is a probe-side or analyzer-side coverage gap, not evidence about the paper.",
   "verdict": "binding_gap",
   "observed_verdict": "pass",
   "severity": null,
   "evidence": null
  },
  {
   "source": "probe",
   "id": "AL-6",
   "message": "the delivered demo config exercises the acquisition loop (initial_labeled=100 < pool_size=12000; budget 500 fits the remaining 11900) \u2014 This finding carries probe ref `al_loop.demo_config_reachability`, but the methodology contract declares no such verification ref. The finding remains unbound; this is a probe-side or analyzer-side coverage gap, not evidence about the paper.",
   "verdict": "binding_gap",
   "observed_verdict": "pass",
   "severity": null,
   "evidence": null
  },
  {
   "source": "probe",
   "id": "CT-1",
   "message": "selection differs from the degenerate nulls (first-k, seeded-random idioms) across 3 trial pools \u2014 This finding carries known probe ref `claims.contribution_floor`, but declares no callable or element anchor that could reach a methodology obligation. The result is unanchored coverage, not certification evidence.",
   "verdict": "binding_gap",
   "observed_verdict": "pass",
   "severity": null,
   "evidence": null
  },
  {
   "source": "probe",
   "id": "AL-S1-1",
   "message": "no module-level callable matches the core-set naming convention (name containing 'core_set'/'coreset') \u2014 the Stage-1 probes cannot bind \u2014 This finding carries probe ref `al_stage1.coreset_construction`, but the methodology contract declares no such verification ref. The finding remains unbound; this is a probe-side or analyzer-side coverage gap, not evidence about the paper.",
   "verdict": "unprobeable",
   "observed_verdict": null,
   "severity": null,
   "evidence": null
  },
  {
   "source": "probe",
   "id": "AL-S1-2",
   "message": "no module-level callable matches the core-set naming convention (name containing 'core_set'/'coreset') \u2014 the Stage-1 probes cannot bind \u2014 This finding carries probe ref `al_stage1.coreset_construction`, but the methodology contract declares no such verification ref. The finding remains unbound; this is a probe-side or analyzer-side coverage gap, not evidence about the paper.",
   "verdict": "unprobeable",
   "observed_verdict": null,
   "severity": null,
   "evidence": null
  },
  {
   "source": "probe",
   "id": "AL-S1-3",
   "message": "no module-level callable matches the core-set naming convention (name containing 'core_set'/'coreset') \u2014 the Stage-1 probes cannot bind \u2014 This finding carries probe ref `al_stage1.coreset_construction`, but the methodology contract declares no such verification ref. The finding remains unbound; this is a probe-side or analyzer-side coverage gap, not evidence about the paper.",
   "verdict": "unprobeable",
   "observed_verdict": null,
   "severity": null,
   "evidence": null
  }
 ],
 "claims_tally": {
  "verified_at_scale": 2,
  "contradicted": 0,
  "suspect_our_implementation": 0,
  "untested_at_this_scale": 1,
  "directionally_checked": 0
 },
 "claims": [
  {
   "id": "experiment-badge-robustness",
   "name": "BADGE robustness evaluation",
   "text": "We evaluate the performance of BADGE against several algorithms from the literature. In our experiments, we seek to answer the following question: How robust are the learning algorithms to choices of neural network architecture, batch size, and dataset?",
   "section": "Section 4",
   "status": "untested_at_this_scale",
   "reasoning": "We did not verify this claim. It is a scale-bound experiment claim, and the paper-map text does not contain one unambiguous metric value that can be matched to the executed notebook.",
   "what_would_verify": "a full-scale run on the paper's dataset, training budget, and seed count"
  },
  {
   "id": "behavioral:differs-from-null",
   "name": "the method selects differently from random acquisition",
   "text": "the method selects differently from random acquisition",
   "section": "",
   "status": "verified_at_scale",
   "reasoning": "We verified at smoke scale that the method selects differently from random acquisition. This check fails for the contribution-removed baseline, so it is meaningful. It is a scale-free behavioral property and does not confirm the paper's full-scale headline numbers.",
   "what_would_verify": ""
  },
  {
   "id": "behavioral:scoring-terms-live",
   "name": "every claimed scoring term can change the selection",
   "text": "every claimed scoring term can change the selection",
   "section": "",
   "status": "verified_at_scale",
   "reasoning": "We verified at smoke scale that every claimed scoring term can change the selection. This check fails for the contribution-removed baseline, so it is meaningful. It is a scale-free behavioral property and does not confirm the paper's full-scale headline numbers.",
   "what_would_verify": ""
  }
 ],
 "checks": [
  {
   "id": "US-10",
   "verdict": "pass",
   "message": "6 file(s) lint-clean (1 warning(s); engine: pyflakes)",
   "tier": "static"
  },
  {
   "id": "US-1",
   "verdict": "pass",
   "message": "params provenance probes clean over 8 entries",
   "tier": "static"
  },
  {
   "id": "US-8",
   "verdict": "pass",
   "message": "notebook markdown has 0 checked parameter claim(s), all matching params.json",
   "tier": "static"
  },
  {
   "id": "UB-6",
   "verdict": "pass",
   "message": "metric series beats chance (peak 0.876, chance 0.10)",
   "tier": "behavioral"
  },
  {
   "id": "AL-1",
   "verdict": "unprobeable",
   "message": "loop cell needs unknown name 'F' \u2014 extend the seeding table or probe by hand",
   "tier": "behavioral"
  },
  {
   "id": "AL-3",
   "verdict": "pass",
   "message": "in-loop training builds a fresh model each round (fresh-weights behavior is AL-4's complementary check)",
   "tier": "static"
  },
  {
   "id": "AL-7",
   "verdict": "pass",
   "message": "post-acquisition learning-curve points are retrained/evaluated after the label merge",
   "tier": "static"
  },
  {
   "id": "AL-6",
   "verdict": "pass",
   "message": "the delivered demo config exercises the acquisition loop (initial_labeled=100 < pool_size=12000; budget 500 fits the remaining 11900)",
   "tier": "static"
  },
  {
   "id": "UB-5",
   "verdict": "pass",
   "message": "live config trains to 0.992 train accuracy (chance 0.33, lr=0.001)",
   "tier": "behavioral"
  },
  {
   "id": "UB-7",
   "verdict": "pass",
   "message": "all 2 term channels influence select_batch's selection",
   "tier": "behavioral"
  },
  {
   "id": "CT-1",
   "verdict": "pass",
   "message": "selection differs from the degenerate nulls (first-k, seeded-random idioms) across 3 trial pools",
   "tier": "behavioral"
  },
  {
   "id": "AL-5",
   "verdict": "pass",
   "message": "contract holds (4 unique in-range indices) and the selection responds to model weights",
   "tier": "behavioral"
  },
  {
   "id": "AL-S1-1",
   "verdict": "unprobeable",
   "message": "no module-level callable matches the core-set naming convention (name containing 'core_set'/'coreset') \u2014 the Stage-1 probes cannot bind",
   "tier": "behavioral"
  },
  {
   "id": "AL-S1-2",
   "verdict": "unprobeable",
   "message": "no module-level callable matches the core-set naming convention (name containing 'core_set'/'coreset') \u2014 the Stage-1 probes cannot bind",
   "tier": "behavioral"
  },
  {
   "id": "AL-S1-3",
   "verdict": "unprobeable",
   "message": "no module-level callable matches the core-set naming convention (name containing 'core_set'/'coreset') \u2014 the Stage-1 probes cannot bind",
   "tier": "behavioral"
  },
  {
   "id": "CT-3",
   "verdict": "pass",
   "message": "claims ledger built: 1 lifted claim(s) + 2 behavioral row(s); 0 lifted number comparison(s) matched to executed notebook output; 2 verified at smoke scale, 0 suspect-our-implementation, 1 untested \u2014 the verification gap is visible, never silent",
   "tier": "claims"
  }
 ],
 "stages": [
  {
   "id": "stage_0",
   "name": "Read the paper",
   "blurb": "Load and parse the paper",
   "status": "completed",
   "duration_s": 0,
   "notes": "paper.md present at <repo>/r2c_runs/deep-batch-active-learning/.pipeline/paper.md"
  },
  {
   "id": "stage_1",
   "name": "Map the method",
   "blurb": "Find sections, claims, and the method spec",
   "status": "completed",
   "duration_s": 174.0,
   "notes": "analyzer + paper_map + feasibility + review clean"
  },
  {
   "id": "stage_1x",
   "name": "Explain the method",
   "blurb": "Write METHOD.md, equation by equation",
   "status": "completed",
   "duration_s": 141.0,
   "notes": "METHOD.md generated with 8 explanations"
  },
  {
   "id": "stage_2a",
   "name": "Scaffold package",
   "blurb": "Lay out the code package",
   "status": "completed",
   "duration_s": 1.0,
   "notes": "scaffolder + validator clean"
  },
  {
   "id": "stage_2b",
   "name": "Model and training",
   "blurb": "Write model.py and training.py",
   "status": "completed",
   "duration_s": 158.0,
   "notes": "architecture-coder + validator + review clean"
  },
  {
   "id": "stage_2c",
   "name": "Method code",
   "blurb": "Write method.py",
   "status": "completed",
   "duration_s": 117.0,
   "notes": "method-coder + validator + review clean"
  },
  {
   "id": "stage_2d",
   "name": "Finalize package",
   "blurb": "Exports and requirements",
   "status": "completed",
   "duration_s": 454.0,
   "notes": "init_finalizer + import validation + arch contract + dry-run clean + element tests"
  },
  {
   "id": "stage_2x",
   "name": "Derive parameters",
   "blurb": "Pick demo-scale settings",
   "status": "completed",
   "duration_s": 34.0,
   "notes": "derive_params + validator + review clean"
  },
  {
   "id": "stage_3a",
   "name": "Write notebook",
   "blurb": "Draft the tutorial",
   "status": "completed",
   "duration_s": 142.0,
   "notes": "notebook-generator + render + validator + review clean"
  },
  {
   "id": "stage_3b",
   "name": "Render notebook",
   "blurb": "Build notebook.ipynb",
   "status": "completed",
   "duration_s": 1.0,
   "notes": "render clean"
  },
  {
   "id": "stage_3c",
   "name": "Run notebook",
   "blurb": "Execute it end to end",
   "status": "completed",
   "duration_s": 37.0,
   "notes": "smoke gate clean (iteration 0)"
  },
  {
   "id": "stage_4",
   "name": "Fidelity review",
   "blurb": "Compare code against the paper",
   "status": "completed",
   "duration_s": 26.0,
   "notes": "paper-fidelity review + validator clean"
  },
  {
   "id": "stage_5",
   "name": "Verify and report",
   "blurb": "Behavioral checks and REPORT.md",
   "status": "completed",
   "duration_s": 0,
   "notes": "1 nice-to-have logged; 2 stage-review caveat(s) logged"
  }
 ],
 "events": [
  {
   "type": "run_started",
   "stage": null,
   "summary": "R2C run started for deep-batch-active-learning",
   "time": "2026-09-04T16:37:35Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_0",
   "summary": "Stage 0 - Setup & Paper Ingestion started",
   "time": "2026-09-04T16:37:35Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_0",
   "summary": "paper.md present at <repo>/r2c_runs/deep-batch-active-learning/.pipeline/paper.md",
   "time": "2026-09-04T16:37:35Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_1",
   "summary": "Stage 1 - Paper Decomposition & Method Analysis started",
   "time": "2026-09-04T16:37:35Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-decomposer dispatch completed",
   "time": "2026-09-04T16:38:25Z"
  },
  {
   "type": "equation_quotes_reanchored",
   "stage": null,
   "summary": "stage 1 re-anchored 2 render-equivalent equation quote(s) to paper.md's own bytes",
   "time": "2026-09-04T16:38:25Z"
  },
  {
   "type": "validation_failed",
   "stage": "stage_1",
   "summary": "validate_paper_map.py failed",
   "time": "2026-09-04T16:38:26Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-halt-judge dispatch completed",
   "time": "2026-09-04T16:38:41Z"
  },
  {
   "type": "judge_decision_recorded",
   "stage": null,
   "summary": "recorded halt-judge decision for stage_1 iteration 0",
   "time": "2026-09-04T16:38:41Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-decomposer dispatch completed",
   "time": "2026-09-04T16:38:51Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_1",
   "summary": "validate_paper_map.py passed",
   "time": "2026-09-04T16:38:51Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-analyzer dispatch completed",
   "time": "2026-09-04T16:40:00Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_1",
   "summary": "validate_method_spec.py --strict passed",
   "time": "2026-09-04T16:40:01Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_1",
   "summary": "check_feasibility.py passed",
   "time": "2026-09-04T16:40:01Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-stage-reviewer dispatch completed",
   "time": "2026-09-04T16:40:29Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_1",
   "summary": "analyzer + paper_map + feasibility + review clean",
   "time": "2026-09-04T16:40:29Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_1x",
   "summary": "Stage 1.x - Method Explanation (METHOD.md) started",
   "time": "2026-09-04T16:40:29Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-explainer dispatch completed",
   "time": "2026-09-04T16:40:39Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-explainer dispatch completed",
   "time": "2026-09-04T16:40:46Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-explainer dispatch completed",
   "time": "2026-09-04T16:40:57Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-explainer dispatch completed",
   "time": "2026-09-04T16:41:05Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-explainer dispatch completed",
   "time": "2026-09-04T16:41:13Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-explainer dispatch completed",
   "time": "2026-09-04T16:41:21Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-explainer dispatch completed",
   "time": "2026-09-04T16:41:30Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-explainer dispatch completed",
   "time": "2026-09-04T16:41:39Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-analyzer dispatch completed",
   "time": "2026-09-04T16:41:45Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-analyzer dispatch completed",
   "time": "2026-09-04T16:41:55Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-analyzer dispatch completed",
   "time": "2026-09-04T16:42:01Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-analyzer dispatch completed",
   "time": "2026-09-04T16:42:07Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-analyzer dispatch completed",
   "time": "2026-09-04T16:42:16Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-analyzer dispatch completed",
   "time": "2026-09-04T16:42:26Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-analyzer dispatch completed",
   "time": "2026-09-04T16:42:36Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-analyzer dispatch completed",
   "time": "2026-09-04T16:42:50Z"
  },
  {
   "type": "math_claim_dropped",
   "stage": "stage_1x",
   "summary": "eq-kmeanspp-distance: 1 extracted claim(s) dropped by the quote-anchoring floor (not a byte-substring of the entry, or an unknown formula label)",
   "time": "2026-09-04T16:42:50Z"
  },
  {
   "type": "math_claim_dropped",
   "stage": "stage_1x",
   "summary": "eq-kmeanspp-probability: 1 extracted claim(s) dropped by the quote-anchoring floor (not a byte-substring of the entry, or an unknown formula label)",
   "time": "2026-09-04T16:42:50Z"
  },
  {
   "type": "math_claim_dropped",
   "stage": "stage_1x",
   "summary": "eq-cross-entropy: 2 extracted claim(s) dropped by the quote-anchoring floor (not a byte-substring of the entry, or an unknown formula label)",
   "time": "2026-09-04T16:42:50Z"
  },
  {
   "type": "math_claim_dropped",
   "stage": "stage_1x",
   "summary": "eq-softmax-gradient-block: 1 extracted claim(s) dropped by the quote-anchoring floor (not a byte-substring of the entry, or an unknown formula label)",
   "time": "2026-09-04T16:42:50Z"
  },
  {
   "type": "math_claim_dropped",
   "stage": "stage_1x",
   "summary": "eq-softmax-cross-entropy: 1 extracted claim(s) dropped by the quote-anchoring floor (not a byte-substring of the entry, or an unknown formula label)",
   "time": "2026-09-04T16:42:50Z"
  },
  {
   "type": "math_claim_dropped",
   "stage": "stage_1x",
   "summary": "eq-gradient-norm: 1 extracted claim(s) dropped by the quote-anchoring floor (not a byte-substring of the entry, or an unknown formula label)",
   "time": "2026-09-04T16:42:50Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_1x",
   "summary": "METHOD.md generated with 8 explanations",
   "time": "2026-09-04T16:42:50Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_2a",
   "summary": "Stage 2.a - Package Scaffold started",
   "time": "2026-09-04T16:42:50Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_2a",
   "summary": "validate_scaffolder_output.py passed",
   "time": "2026-09-04T16:42:51Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_2a",
   "summary": "scaffolder + validator clean",
   "time": "2026-09-04T16:42:51Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_2b",
   "summary": "Stage 2.b - Architecture & Training started",
   "time": "2026-09-04T16:42:51Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-architecture-coder dispatch completed",
   "time": "2026-09-04T16:44:52Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_2b",
   "summary": "validate_architecture_coder_output.py passed",
   "time": "2026-09-04T16:44:54Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-stage-reviewer dispatch completed",
   "time": "2026-09-04T16:45:29Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_2b",
   "summary": "architecture-coder + validator + review clean",
   "time": "2026-09-04T16:45:29Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_2c",
   "summary": "Stage 2.c - Method Implementation started",
   "time": "2026-09-04T16:45:29Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-method-coder dispatch completed",
   "time": "2026-09-04T16:46:43Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_2c",
   "summary": "validate_method_coder_output.py passed",
   "time": "2026-09-04T16:46:53Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-stage-reviewer dispatch completed",
   "time": "2026-09-04T16:47:26Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_2c",
   "summary": "method-coder + validator + review clean",
   "time": "2026-09-04T16:47:26Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_2d",
   "summary": "Stage 2.d - Package Finalization started",
   "time": "2026-09-04T16:47:26Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_2d",
   "summary": "validate_package_imports.py passed",
   "time": "2026-09-04T16:47:31Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_2d",
   "summary": "validate_arch_contract.py passed",
   "time": "2026-09-04T16:47:31Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_2d",
   "summary": "validate_arch_contract_runtime.py passed",
   "time": "2026-09-04T16:47:33Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:48:08Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:48:40Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:49:07Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:49:54Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:50:16Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:50:35Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:51:01Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:51:17Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:51:47Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:52:11Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:52:33Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:52:56Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-test-generator dispatch completed",
   "time": "2026-09-04T16:54:13Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_2d",
   "summary": "init_finalizer + import validation + arch contract + dry-run clean + element tests",
   "time": "2026-09-04T16:55:00Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_2x",
   "summary": "Stage 2.x - Parameter Derivation started",
   "time": "2026-09-04T16:55:00Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_2x",
   "summary": "validate_params_output.py passed",
   "time": "2026-09-04T16:55:01Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-stage-reviewer dispatch completed",
   "time": "2026-09-04T16:55:34Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_2x",
   "summary": "derive_params + validator + review clean",
   "time": "2026-09-04T16:55:34Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_3a",
   "summary": "Stage 3.a - Notebook Authoring started",
   "time": "2026-09-04T16:55:34Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-notebook-generator dispatch completed",
   "time": "2026-09-04T16:57:01Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_3a",
   "summary": "render_notebook.py passed",
   "time": "2026-09-04T16:57:05Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_3a",
   "summary": "validate_notebook_output.py passed",
   "time": "2026-09-04T16:57:07Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_3a",
   "summary": "validate_package_imports.py passed",
   "time": "2026-09-04T16:57:16Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_3a",
   "summary": "lint_generated_code.py passed",
   "time": "2026-09-04T16:57:16Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-stage-reviewer dispatch completed",
   "time": "2026-09-04T16:57:56Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_3a",
   "summary": "notebook-generator + render + validator + review clean",
   "time": "2026-09-04T16:57:56Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_3b",
   "summary": "Stage 3.b - Notebook Rendering started",
   "time": "2026-09-04T16:57:56Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_3a",
   "summary": "render_notebook.py passed",
   "time": "2026-09-04T16:57:57Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_3b",
   "summary": "render clean",
   "time": "2026-09-04T16:57:57Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_3c",
   "summary": "Stage 3.c - Smoke Execution started",
   "time": "2026-09-04T16:57:57Z"
  },
  {
   "type": "smoke_passed",
   "stage": "stage_3c",
   "summary": "smoke_run_notebook.py passed",
   "time": "2026-09-04T16:58:34Z"
  },
  {
   "type": "demo_verdict_recorded",
   "stage": "stage_3c",
   "summary": "post-smoke demo-success verdict: succeeded",
   "time": "2026-09-04T16:58:34Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_3c",
   "summary": "smoke gate clean (iteration 0)",
   "time": "2026-09-04T16:58:34Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_4",
   "summary": "Stage 4 - Paper-Fidelity Review started",
   "time": "2026-09-04T16:58:34Z"
  },
  {
   "type": "agent_dispatch_completed",
   "stage": null,
   "summary": "r2c-paper-fidelity-reviewer dispatch completed",
   "time": "2026-09-04T16:59:00Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_4",
   "summary": "validate_review_report.py passed",
   "time": "2026-09-04T16:59:00Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_4",
   "summary": "paper-fidelity review + validator clean",
   "time": "2026-09-04T16:59:00Z"
  },
  {
   "type": "stage_started",
   "stage": "stage_5",
   "summary": "Stage 5 - Findings Routing started",
   "time": "2026-09-04T16:59:00Z"
  },
  {
   "type": "stage_completed",
   "stage": "stage_5",
   "summary": "1 nice-to-have logged; 2 stage-review caveat(s) logged",
   "time": "2026-09-04T16:59:00Z"
  },
  {
   "type": "delivery_label_derived",
   "stage": "stage_5",
   "summary": "0 demoting reason(s), 8 disclosure(s)",
   "time": "2026-09-04T16:59:04Z"
  },
  {
   "type": "validation_passed",
   "stage": "stage_5",
   "summary": "validate_final_manifest.py passed",
   "time": "2026-09-04T16:59:04Z"
  },
  {
   "type": "run_finished",
   "stage": null,
   "summary": "R2C run finished with status=completed",
   "time": "2026-09-04T16:59:04Z"
  }
 ],
 "totals": {
  "stages_done": 13,
  "stages_total": 13,
  "elapsed_s": 1289.0,
  "degrades": 0,
  "halts": 0,
  "dispatches_started": 42,
  "dispatches_finished": 42,
  "dispatches_succeeded": 42,
  "dispatches_failed": 0,
  "dispatches_recovered": 0,
  "dispatches_completed": 42
 },
 "tokens": {
  "cache_read": 5701999,
  "cache_write": 1445890,
  "input": 642,
  "output": 51889,
  "prompt": 5702641,
  "reasoning": 19479
 },
 "cost_usd": 5.4,
 "model": "gpt-5.6-terra \u00b7 medium",
 "docs": {
  "report": "# Run Report\n\nRun: `deep-batch-active-learning`\n\nDelivery label: **verified**.\n\nLabel scale, least to most reliable: explanation only \u2192 uncertified \u2014 new territory \u2192 draft \u2192 **verified**. This run sits at 4 of 4.\n\nMachine-readable manifest: `details/final_manifest.json`.\n\nAfter this report, open: [`notebook.ipynb`](notebook.ipynb) \u2014 the tutorial; `method/` \u2014 the importable package; [`METHOD.md`](METHOD.md) \u2014 the method explained.\n\n## Verification \u2014 what we could and could not confirm\n\nThis is the claims ledger. The honest default is untested at smoke scale. A claim is marked verified only when a scale-free behavioral check passes and also fails for a baseline with the contribution removed, so the check is meaningful. Where our run fell short, the ledger says so and attributes it to our own implementation, never to the paper.\n\n**Claims checked:** 2 verified at smoke scale (behavioral properties), 0 contradicted, 0 need a fix on our side, 1 untested at this scale.\n\n| Claim | Verdict | What this means |\n|---|---|---|\n| BADGE robustness evaluation | Untested at this scale | We did not verify this claim. It is a scale-bound experiment claim, and the paper-map text does not contain one unambiguous metric value that can be matched to the executed notebook. To verify it: a full-scale run on the paper's dataset, training budget, and seed count. |\n| the method selects differently from random acquisition | Verified at smoke scale | We verified at smoke scale that the method selects differently from random acquisition. This check fails for the contribution-removed baseline, so it is meaningful. It is a scale-free behavioral property and does not confirm the paper's full-scale headline numbers. |\n| every claimed scoring term can change the selection | Verified at smoke scale | We verified at smoke scale that every claimed scoring term can change the selection. This check fails for the contribution-removed baseline, so it is meaningful. It is a scale-free behavioral property and does not confirm the paper's full-scale headline numbers. |\n\n## Automated checks\n\nEvery delivered package runs a battery of automated behavioral checks against the generated code. The counts cover all of them; the details below list only the ones that need your attention.\n\nResults: 12 passed, 4 not checked.\n\n### Checks that could not run\n\nThese checks did not produce a verdict. Each line names the artifact, environment capability, or method shape that blocked it.\n\n- **active-learning loop bookkeeping is correct.** loop cell needs unknown name 'F' \u2014 extend the seeding table or probe by hand \u2014 This finding carries probe ref `al_loop.microharness`, but the methodology contract declares no such verification ref. The finding remains unbound; this is a probe-side or analyzer-side coverage gap, not evidence about the paper.\n- **the selector returns valid, unique picks.** no module-level callable matches the core-set naming convention (name containing 'core_set'/'coreset') \u2014 the Stage-1 probes cannot bind \u2014 This finding carries probe ref `al_stage1.coreset_construction`, but the methodology contract declares no such verification ref. The finding remains unbound; this is a probe-side or analyzer-side coverage gap, not evidence about the paper.\n- **selections are not stuck in the first cluster.** no module-level callable matches the core-set naming convention (name containing 'core_set'/'coreset') \u2014 the Stage-1 probes cannot bind \u2014 This finding carries probe ref `al_stage1.coreset_construction`, but the methodology contract declares no such verification ref. The finding remains unbound; this is a probe-side or analyzer-side coverage gap, not evidence about the paper.\n- **the paper's selection parameter has a live effect.** no module-level callable matches the core-set naming convention (name containing 'core_set'/'coreset') \u2014 the Stage-1 probes cannot bind \u2014 This finding carries probe ref `al_stage1.coreset_construction`, but the methodology contract declares no such verification ref. The finding remains unbound; this is a probe-side or analyzer-side coverage gap, not evidence about the paper.\n\n## Where the run had trouble\n\nThe pipeline's quality gates recorded 1 problem in its own output before delivery:\n\n- Stage 1 - Paper Decomposition & Method Analysis: the `validate_paper_map.py` check rejected the produced output (id prefix consistency check failed (1 error(s)):); a later attempt passed the same `validate_paper_map.py` check, and the step completed.\n\nNo unresolved failures remained at delivery.\n\n## Issues To Review\n\nThese rows consolidate the issue files. The source files remain available for the full details.\n\n| Source | File | Summary |\n|---|---|---|\n| Method explanation | `METHOD.md` | produced; no pending explanation markers found; the math checks had nothing to verify in 8 of 8 explanation sections (disclosure only, not a defect) |\n| Automatic assumptions | `details/assumptions.md` | 1 assumption entry |\n| Deferred review findings | `details/deferred_findings.md` | 3 deferred findings |\n| Known delivery limits | `details/KNOWN_ISSUES.md` | not produced |\n| Per-element tests | `method/tests/README.md` | 5 of 12 eligible elements covered by a per-element test shown to distinguish correct from broken code; 4 weak tests that could not demonstrate that distinction |\n",
  "method": "<!-- method-md {\"explained_equations\": [\"eq-gradient-embedding\", \"eq-kmeanspp-distance\", \"eq-kmeanspp-probability\", \"eq-classifier-prediction\", \"eq-cross-entropy\", \"eq-softmax-gradient-block\", \"eq-softmax-cross-entropy\", \"eq-gradient-norm\"], \"inputs\": {\"explanations\": \"method_explanations.json\", \"method_spec\": true, \"paper_map\": true, \"params\": true}, \"schema_version\": \"1.0.0\"} -->\n# DEEP BATCH ACTIVE LEARNING BY DIVERSE, UNCERTAIN GRADIENT LOWER BOUNDS \u2014 the method, explained\n\nThis document explains the paper's method on its own: what the key equations do, why they're novel, and the intuition behind them, with every claim anchored to the paper. It is generated from the pipeline's paper decomposition and survives any downstream failure \u2014 code or no code, this explanation stands alone.\n\n**How to read this document.** The equation sections follow the paper's own order. If you prefer to start from the algorithm and follow the math from there, jump to the [algorithm walkthrough](#algorithm-walkthrough) \u2014 its steps link back to each equation's explanation.\n\n## What this method does\n\nBADGE represents each unlabeled example by the cross-entropy gradient at the final layer under its predicted label, then applies k-MEANS++ seeding to those embeddings to select an uncertain and diverse batch.\n\n## The key equations\n\nEach section below covers one equation the pipeline implements or demonstrates in code. The **The paper states** block quotes the paper's own verbatim statement of the equation, so you can check the explanation against the paper's words (a marked paraphrase appears when the verbatim quote was not captured). Equations with any other role are not explained here; they are indexed in the [source map](#source-map) at the end.\n\n### <a id=\"eq-gradient-embedding\"></a>BADGE gradient embedding\n\n*Algorithm 1 \u00b7 role: implement*\n\n<!-- derived-block: begin {\"kind\": \"implemented_by\", \"spec\": {\"element_id\": \"eq-gradient-embedding\"}} -->\n**Implemented by:** [`compute_gradient_embeddings`](method/method.py) (`method/method.py:20`) \u00b7 demonstrated in [the notebook](notebook.ipynb#sec-42-hallucinated-gradient-embeddings)\n<!-- derived-block: end -->\n\n**The paper states:**\n\n$g_x = \\frac{\\partial}{\\partial \\theta_{\\text{out}}} \\ell_{\\text{CE}}(f(x;\\theta), \\hat{y}(x))|_{\\theta=\\theta_t}$\n\n```text\ng_x = d/d(theta_out) cross_entropy(f(x; theta), y_hat(x)) evaluated at theta_t\n```\n\n**What it does:** For an unlabeled input x, this computes g_x, the gradient of the cross-entropy loss with respect to the output-layer parameters theta_out. The loss is evaluated using the network's current predicted label y_hat(x) as a stand-in for the unavailable true label, with all parameters evaluated at the current model theta_t. This vector is the point's representation in BADGE's hallucinated gradient space, which is subsequently used to choose a batch.\n\n**Why it's novel:** Cross-entropy and a last-layer gradient are standard machinery; the distinctive use here is to form that gradient with the hallucinated label y_hat(x) for each unlabeled point. BADGE then selects points that are both high magnitude and disparate in this gradient representation, rather than using predictive uncertainty or input-space diversity alone.\n\n**The intuition:** Treat the model's current guess as a provisional label and ask how the output layer would need to move to support that guess. A confident prediction produces a gradient consistent with little need to change, whereas uncertainty can yield a larger or more informative update direction. Points whose g_x vectors point in different directions represent potentially different ways the model could need to change, so selecting separated vectors avoids filling a batch with nearly identical uncertain examples.\n\n*Builds on: [eq-classifier-prediction](#eq-classifier-prediction), [eq-cross-entropy](#eq-cross-entropy)*\n\n### <a id=\"eq-kmeanspp-distance\"></a>Nearest-center distance\n\n*Appendix A, Algorithm 2 \u00b7 role: implement*\n\n<!-- derived-block: begin {\"kind\": \"implemented_by\", \"spec\": {\"element_id\": \"eq-kmeanspp-distance\"}} -->\n**Implemented by:** [`kmeans_plus_plus_seeding`](method/method.py) (`method/method.py:61`) \u00b7 demonstrated in [the notebook](notebook.ipynb#sec-43-k-means-gradient-batch-seeding)\n<!-- derived-block: end -->\n\n**The paper states:**\n\n> D_t(x) := \\min_{c \\in C_{t-1}} \\|x - c\\|_2.\n\n```text\nD_t(x) = min(norm(x - c, 2) for c in C)\n```\n\n**What it does:** For a candidate point x, D_t(x) is the Euclidean distance from x to its nearest already selected center in C_{t-1}. It produces one nonnegative distance score used to characterize how close the candidate is to the current set of centers.\n\n**Why it's novel:** This is standard nearest-center distance machinery rather than a novel equation by itself. In BADGE's broader selection strategy, it supplies the diversity component: a point far from every existing center is distinct in the representation space where the method performs selection.\n\n**The intuition:** Imagine that the selected centers already mark regions represented in the batch. A candidate with small D_t(x) lies near one of those marked regions and is therefore redundant under this distance measure; a candidate with large D_t(x) reaches into a region not yet covered. The equation does not itself measure uncertainty\u2014it only says how separated a candidate is from the current centers.\n\n### <a id=\"eq-kmeanspp-probability\"></a>k-MEANS++ sampling probability\n\n*Appendix A, Algorithm 2 \u00b7 role: implement*\n\n<!-- derived-block: begin {\"kind\": \"implemented_by\", \"spec\": {\"element_id\": \"eq-kmeanspp-probability\"}} -->\n**Implemented by:** [`kmeans_plus_plus_seeding`](method/method.py) (`method/method.py:61`) \u00b7 demonstrated in [the notebook](notebook.ipynb#sec-43-k-means-gradient-batch-seeding)\n<!-- derived-block: end -->\n\n**The paper states:**\n\n> c_t \\leftarrow \\text{Sample } x \\text{ from } G \\text{ with probability } \\frac{D_t(x)^2}{\\sum_{x \\in G} D_t(x)^2}.\n\n```text\nsample x from G with weights D_t(x)^2\n```\n\n**What it does:** This rule draws the next center c_t from the gradient-embedding set G. Each candidate x receives weight D_t(x)^2, where D_t(x) is its distance to the nearest center already selected; normalizing these weights by their sum turns them into sampling probabilities. The selected center is therefore one part of the batch-construction procedure rather than a deterministic highest-distance choice.\n\n**Why it's novel:** The squared-distance sampling rule is standard k-MEANS++ machinery, not a new equation by itself. In BADGE, it is used to construct a batch from the paper's hallucinated gradient embeddings, so the standard rule supplies the diversity component alongside the embedding magnitudes that encode predictive uncertainty.\n\n**The intuition:** A point already close to a chosen center represents much the same region of G, so it gets little chance of being selected again. A point far from every chosen center has a much larger squared-distance weight and is more likely to represent a new region. Squaring the distance accentuates that preference while retaining randomness, rather than forcing every next choice to be the single farthest point.\n\n*Builds on: [eq-kmeanspp-distance](#eq-kmeanspp-distance)*\n\n### <a id=\"eq-classifier-prediction\"></a>Neural classifier prediction\n\n*Section 2 \u00b7 role: implement*\n\n<!-- derived-block: begin {\"kind\": \"implemented_by\", \"spec\": {\"element_id\": \"eq-classifier-prediction\"}} -->\n**Implemented by:** [`GradientEmbeddingMLP.forward`](method/model.py) (`method/model.py:35`) \u00b7 also used in `compute_gradient_embeddings` (`method/method.py:20`)\n<!-- derived-block: end -->\n\n**The paper states:**\n\n$h_{\\theta}(x) = \\operatorname{argmax}_{y \\in [K]} f(x; \\theta)_y$\n\n```text\ny_hat = argmax(f(x; theta))\n```\n\n**What it does:** For an input x, the neural network f(x; \u03b8) produces one score or probability f(x; \u03b8)_y for each of K classes. The classifier h_\u03b8(x) returns the class index y with the largest such output. In BADGE, this predicted class supplies the hallucinated label used when forming a gradient embedding for an unlabeled point.\n\n**Why it's novel:** This argmax prediction rule is standard multiclass-classification machinery, not a new contribution by itself. Its role here is to provide the predicted label that BADGE uses in its hallucinated gradient construction, which the paper positions as a way to combine uncertainty and diversity in batch selection.\n\n**The intuition:** The network is making its best current guess: among all class outputs, take the largest one. That guess lets BADGE ask, in effect, how the model's parameters would be pushed if this unlabeled example really had the class the model currently favors; the later gradient representation can then distinguish confident, redundant guesses from informative ones.\n\n*Used in the [algorithm walkthrough](#algorithm-walkthrough): [Hallucinated gradient embedding computation](#alg-gradient-embedding)*\n\n### <a id=\"eq-cross-entropy\"></a>Cross-entropy training loss\n\n*Section 2 \u00b7 role: implement*\n\n<!-- derived-block: begin {\"kind\": \"implemented_by\", \"spec\": {\"element_id\": \"eq-cross-entropy\"}} -->\n**Implemented by:** [`train_from_scratch`](method/training.py) (`method/training.py:22`) \u00b7 demonstrated in [the notebook](notebook.ipynb#sec-34-bootstrap-labeled-set)\n<!-- derived-block: end -->\n\n**The paper states:**\n\n$\\ell_{\\mathrm{CE}}(p, y) = \\sum_{i=1}^K I(y=i) \\ln 1/p_i = \\ln 1/p_y$ .\n\n```text\ncross_entropy(p, y) = -log(p[y])\n```\n\n**What it does:** This loss takes the classifier's predicted class-probability vector p and the true class y. The indicator I(y=i) selects only the probability assigned to the true class, so the K-class sum reduces to ln(1/p_y), equivalently -log(p_y); training minimizes this quantity over labeled examples.\n\n**Why it's novel:** This is standard cross-entropy training loss, not a novel component of BADGE. It supplies the ordinary supervised objective for the neural classifier rather than introducing a separate uncertainty-diversity trade-off.\n\n**The intuition:** The loss asks one simple question: how much probability did the model give the answer that turned out to be correct? Assigning the true class probability close to one gives a loss near zero, whereas assigning it a very small probability produces a large penalty, so minimizing the loss pushes probability toward the observed label.\n\n*Builds on: [eq-classifier-prediction](#eq-classifier-prediction)*\n\n*Used in the [algorithm walkthrough](#algorithm-walkthrough): [BADGE batch active learning](#alg-badge), [Hallucinated gradient embedding computation](#alg-gradient-embedding)*\n\n### <a id=\"eq-softmax-gradient-block\"></a>Per-class gradient embedding block\n\n*Section 3, Equation (1) \u00b7 role: implement*\n\n<!-- derived-block: begin {\"kind\": \"implemented_by\", \"spec\": {\"element_id\": \"eq-softmax-gradient-block\"}} -->\n**Implemented by:** [`GradientEmbeddingMLP.forward_with_embedding`](method/model.py) (`method/model.py:40`) \u00b7 also used in `compute_gradient_embeddings` (`method/method.py:20`)\n<!-- derived-block: end -->\n\n**The paper states:**\n\n$$(g_x)_i = \\frac{\\partial}{\\partial W_i} \\ell_{CE}(f(x;\\theta), \\hat{y}) = (p_i - I(\\hat{y} = i))z(x; V). \\tag{1}$$\n\n```text\ng_x[i] = (p[i] - indicator(y_hat == i)) * z(x; V) for each class i\n```\n\n**What it does:** For each output class i, this computes that class's block of the gradient of cross-entropy loss with respect to the final-layer weights W_i. The block is the penultimate-layer feature vector z(x; V), scaled by p_i minus an indicator that the hallucinated label y_hat equals i. Concatenating these class blocks gives the gradient embedding used to represent an unlabeled example for batch selection.\n\n**Why it's novel:** The derivative itself is standard softmax cross-entropy machinery. In BADGE, its distinctive use is to form a gradient embedding with the hallucinated predicted label y_hat: the residual p_i - I(y_hat = i) combines the model's class probabilities with z(x; V), so examples are compared in this gradient space rather than by uncertainty scores or feature-space diversity alone.\n\n**The intuition:** Think of each block as the update the final classifier would receive if its current most likely class were treated as the label. A confident prediction makes p_i close to the indicator for its predicted class and leaves a small gradient, whereas uncertainty leaves larger residuals across classes. The feature vector then says which kind of input would cause that update, allowing BADGE to seek examples whose potential updates are both substantial and different from one another.\n\n*Builds on: [eq-gradient-embedding](#eq-gradient-embedding), [eq-softmax-cross-entropy](#eq-softmax-cross-entropy)*\n\n### <a id=\"eq-softmax-cross-entropy\"></a>Softmax cross-entropy at the final layer\n\n*Section 3, multiclass softmax example \u00b7 role: implement*\n\n<!-- derived-block: begin {\"kind\": \"implemented_by\", \"spec\": {\"element_id\": \"eq-softmax-cross-entropy\"}} -->\n**Implemented by:** [`compute_gradient_embeddings`](method/method.py) (`method/method.py:20`) \u00b7 demonstrated in [the notebook](notebook.ipynb#sec-42-hallucinated-gradient-embeddings)\n<!-- derived-block: end -->\n\n**The paper states:**\n\n$$\\ell_{\\text{CE}}(f(x;\\theta), y) = \\ln \\left( \\sum_{j=1}^{K} e^{W_j \\cdot z(x;V)} \\right) - W_y \\cdot z(x;V).$$\n\n```text\nloss = log(sum_j(exp(dot(W_j, z)))) - dot(W_y, z)\n```\n\n**What it does:** This is the multiclass softmax cross-entropy loss for an input x with true class y. It takes the penultimate-layer representation z(x;V), scores it with each final-layer class weight vector W_j, and returns the log of the summed exponentiated scores minus the score W_y dot z(x;V) of the true class. Minimizing it raises the true class's score relative to the other K class scores.\n\n**Why it's novel:** This is standard softmax cross-entropy machinery, not the paper's novelty. It is included because writing the loss in terms of the final-layer weights W_j and representation z(x;V) exposes the quantities from which the method's gradient-based representation is built.\n\n**The intuition:** Think of the final layer as holding one prototype direction W_j per class, while z(x;V) describes the input just before classification. The loss is small when the true class direction W_y aligns much more strongly with that representation than the competing class directions. If a dog image receives a high cat score as well as a dog score, the log-sum-exp term remains large, so the loss indicates that the classifier still needs to separate those alternatives.\n\n*Builds on: [eq-cross-entropy](#eq-cross-entropy)*\n\n### <a id=\"eq-gradient-norm\"></a>Last-layer gradient norm\n\n*Section 3, Proposition 1 \u00b7 role: demonstrate*\n\n**The paper states:**\n\n$$||g_x^y||^2 = \\Big(\\sum_{i=1}^K p_i^2 + 1 - 2p_y\\Big)||z(x;V)||^2.$$\n\n```text\ngradient_norm_sq(y) = (sum_i(p[i]^2) + 1 - 2*p[y]) * norm(z)^2\n```\n\n**What it does:** This equation computes the squared Euclidean norm of the last-layer gradient embedding g_x^y for input x under a chosen label y. It multiplies the squared norm of the penultimate representation z(x;V) by a probability-dependent factor: the sum of squared class probabilities p_i^2, plus 1, minus twice the probability p_y assigned to y. Thus both the feature scale and how the model scores the selected label determine the gradient's magnitude.\n\n**Why it's novel:** The norm identity itself is standard algebra from the last-layer softmax-gradient blocks, rather than a new loss or optimization objective. Its role in BADGE is to make explicit why a hallucinated-label gradient can encode uncertainty: choosing a label y with low p_y increases the displayed factor, while the gradient embedding can also be used for batch diversity.\n\n**The intuition:** Think of the gradient magnitude as how strongly the final classifier would need to move if this point were assigned label y. If the network already gives y high probability, the negative term -2p_y makes that hypothetical correction smaller; if y has low probability, the correction is larger. The representation norm then scales this signal by how large the point's last hidden-layer feature vector is.\n\n*Builds on: [eq-softmax-gradient-block](#eq-softmax-gradient-block)*\n\n## <a id=\"algorithm-walkthrough\"></a>Algorithm walkthrough\n\n### <a id=\"alg-badge\"></a>BADGE batch active learning\n\n*Algorithm 1*\n\n<!-- derived-block: begin {\"kind\": \"implemented_by\", \"spec\": {\"element_id\": \"alg-badge\"}} -->\n**Implemented by:** [`select_batch`](method/method.py) (`method/method.py:118`) \u00b7 demonstrated in [the notebook](notebook.ipynb#sec-51-the-acquisition-loop)\n<!-- derived-block: end -->\n\nBADGE repeatedly embeds unlabeled points with hallucinated last-layer gradients, selects a diverse batch, queries labels, and retrains.\n\n```text\nInitialize S with M random labeled pool examples. Train theta on S. For each round: predict y_hat and compute g_x for each unlabeled x; choose B embeddings with k-means++ seeding; query their labels; add them to S; retrain theta from scratch. Return theta.\n```\n\n*Equations in this algorithm, explained above: [Cross-entropy training loss](#eq-cross-entropy)*\n\n### <a id=\"alg-gradient-embedding\"></a>Hallucinated gradient embedding computation\n\n*Algorithm 1 and Section 3*\n\n<!-- derived-block: begin {\"kind\": \"implemented_by\", \"spec\": {\"element_id\": \"alg-gradient-embedding\"}} -->\n**Implemented by:** [`GradientEmbeddingMLP.forward_with_embedding`](method/model.py) (`method/model.py:40`) \u00b7 also used in `compute_gradient_embeddings` (`method/method.py:20`)\n<!-- derived-block: end -->\n\nFor every unlabeled point, use the model's predicted label as a surrogate label and compute the cross-entropy gradient with respect to the output layer.\n\n```text\np = model(x); y_hat = argmax(p); g_x = gradient(cross_entropy(p, y_hat), output_layer_parameters)\n```\n\n*Equations in this algorithm, explained above: [Neural classifier prediction](#eq-classifier-prediction), [Cross-entropy training loss](#eq-cross-entropy)*\n\n### <a id=\"alg-kmeanspp-seeding\"></a>k-MEANS++ seeding over gradient embeddings\n\n*Section 3 and Appendix A, Algorithm 2*\n\n<!-- derived-block: begin {\"kind\": \"implemented_by\", \"spec\": {\"element_id\": \"alg-kmeanspp-seeding\"}} -->\n**Implemented by:** [`kmeans_plus_plus_seeding`](method/method.py) (`method/method.py:61`) \u00b7 demonstrated in [the notebook](notebook.ipynb#sec-43-k-means-gradient-batch-seeding)\n<!-- derived-block: end -->\n\nSelect the first gradient embedding uniformly, then repeatedly sample candidates proportional to squared distance from the nearest selected embedding.\n\n```text\nChoose first center uniformly. Until B centers: D(x) = min distance from x to chosen centers; sample x with probability D(x)^2 / sum_u D(u)^2; add x.\n```\n\n### Where the method plugs in\n\nThe paper's contribution is packaged as `select_batch(model, x_unlabeled, batch_size, seed) -> List[int]` \u2014 Compute predicted-label last-layer gradient embeddings for x_unlabeled and use seeded k-MEANS++ sampling to return exactly batch_size positions into that same tensor.\n\n## Parameters and provenance\n\n_**4 of 8 parameters** are taken directly from the paper. 2 use a runtime value that differs from the paper's stated value, with the paper value preserved for comparison. 2 were supplemented from field conventions where the paper does not specify them, and are the values to scrutinise most when judging how closely the code follows the paper._\n\n| parameter | value | source | paper says |\n|---|---|---|---|\n| batch_size | 100 | paper | Algorithm 1 and Section 4; \"batch size B varying from  $\\{100,1000,10000\\}$ .\" |\n| hidden_dim | 256 | system_inferred |  |\n| initial_labeled | 100 | paper | Algorithm 1 and Section 4; \"M=100 being the number of initial random labeled examples\" |\n| learning_rate | 0.001 | paper | Section 4 |\n| max_epochs | 50 | system_inferred |  |\n| num_rounds | 5 | system_default | paper value: 349 |\n| pool_size | 12000 | system_default | paper value: full training set |\n| train_until_accuracy | 0.99 | paper | Section 4 EXPERIMENTS |\n\n## <a id=\"source-map\"></a>Source map\n\nThis table is the completeness index and citation trail for the whole document: one row for every element the decomposition extracted from the paper \u2014 including the ones that did not get a full section above \u2014 with the paper location it came from and the role the pipeline assigned it. Use it to confirm nothing the decomposition found was silently dropped, and to jump from any element to where it lives in the paper.\n\n<!-- derived-block: begin {\"kind\": \"source_map\", \"spec\": {}} -->\n| element | type | paper location | role | implementation |\n|---|---|---|---|---|\n| <a id=\"concept-pool-based-active-learning\"></a>Pool-based active learning setting | concept | Section 2 | implement | `select_batch` \u2014 `method/method.py:118` |\n| <a id=\"eq-classifier-prediction\"></a>Neural classifier prediction | equation | Section 2 | implement | `GradientEmbeddingMLP.forward` \u2014 `method/model.py:35` |\n| <a id=\"eq-cross-entropy\"></a>Cross-entropy training loss | equation | Section 2 | implement | `train_from_scratch` \u2014 `method/training.py:22` |\n| <a id=\"alg-badge\"></a>BADGE batch active learning | algorithm | Algorithm 1 | implement | `select_batch` \u2014 `method/method.py:118` |\n| <a id=\"alg-gradient-embedding\"></a>Hallucinated gradient embedding computation | algorithm | Algorithm 1 and Section 3 | implement | `GradientEmbeddingMLP.forward_with_embedding` \u2014 `method/model.py:40` |\n| <a id=\"eq-gradient-embedding\"></a>BADGE gradient embedding | equation | Algorithm 1 | implement | `compute_gradient_embeddings` \u2014 `method/method.py:20` |\n| <a id=\"concept-gradient-uncertainty\"></a>Gradient magnitude as uncertainty | concept | Section 3 | implement | \u2014 |\n| <a id=\"eq-softmax-cross-entropy\"></a>Softmax cross-entropy at the final layer | equation | Section 3, multiclass softmax example | implement | `compute_gradient_embeddings` \u2014 `method/method.py:20` |\n| <a id=\"eq-softmax-gradient-block\"></a>Per-class gradient embedding block | equation | Section 3, Equation (1) | implement | `GradientEmbeddingMLP.forward_with_embedding` \u2014 `method/model.py:40` |\n| <a id=\"property-hallucinated-gradient-lower-bound\"></a>Predicted-label gradient is a lower bound | property | Section 3, Proposition 1 | demonstrate | \u2014 |\n| <a id=\"eq-gradient-norm\"></a>Last-layer gradient norm | equation | Section 3, Proposition 1 | demonstrate | \u2014 |\n| <a id=\"alg-kmeanspp-seeding\"></a>k-MEANS++ seeding over gradient embeddings | algorithm | Section 3 and Appendix A, Algorithm 2 | implement | `kmeans_plus_plus_seeding` \u2014 `method/method.py:61` |\n| <a id=\"eq-kmeanspp-distance\"></a>Nearest-center distance | equation | Appendix A, Algorithm 2 | implement | `kmeans_plus_plus_seeding` \u2014 `method/method.py:61` |\n| <a id=\"eq-kmeanspp-probability\"></a>k-MEANS++ sampling probability | equation | Appendix A, Algorithm 2 | implement | `kmeans_plus_plus_seeding` \u2014 `method/method.py:61` |\n| <a id=\"concept-diverse-uncertain-batches\"></a>Joint diversity and uncertainty acquisition | concept | Section 3 | implement | `select_batch` \u2014 `method/method.py:118` |\n| <a id=\"property-kmeanspp-diversity-guarantee\"></a>Expected k-means approximation diversity guarantee | property | Appendix A | demonstrate | \u2014 |\n| <a id=\"hyp-initial-labeled-examples\"></a>Initial labeled pool size M | hyperparameter | Algorithm 1 and Section 4 | implement | \u2014 |\n| <a id=\"hyp-batch-size\"></a>Acquisition batch size B | hyperparameter | Algorithm 1 and Section 4 | implement | \u2014 |\n| <a id=\"concept-retrain-from-scratch\"></a>Retraining after acquisition | concept | Section 4 | implement | \u2014 |\n| <a id=\"experiment-badge-robustness\"></a>BADGE robustness evaluation | experiment | Section 4 | implement | \u2014 |\n| <a id=\"hyp-training-protocol\"></a>Experimental training protocol | hyperparameter | Section 4 | implement | \u2014 |\n| <a id=\"property-badge-empirical-robustness\"></a>Empirical robustness across conditions | property | Abstract and Section 6 | demonstrate | \u2014 |\n<!-- derived-block: end -->\n",
  "assumptions": "# Pipeline assumptions\n\nDecisions the system made automatically during this run. **\ud83d\udd34 entries need your decision; \ud83d\udfe2 entries were applied for you** (FYI \u2014 you can override any of them via the \"To override\" line in the entry). Scan the summary, then jump to the \ud83d\udd34 entries first.\n\n_0 need your attention \u00b7 1 applied automatically._\n\n## Summary\n\n- \ud83d\udfe2 A001 \u2014 max_epochs raised from 8 to 50 for training sufficiency\n\n---\n\n## A001 \u2014 max_epochs raised from 8 to 50 for training sufficiency\n\n**Detected.** The derived training budget (max_epochs=8, batch=100) could not fit a separable toy set sized to the round-one labeled set (100 samples): train accuracy 0.3333 vs chance+margin 0.5833. Cross-stage incoherence \u2014 the budget was set without reference to the architecture's convergence behavior (dropout 0.5).\n\n**Action taken.** Set params.json `params.max_epochs.value` to 50, the smallest value on the search grid that fits the toy set with batch and learning rate unchanged. batch_size was left alone \u2014 it is the acquisition batch, not a training knob.\n\n**Reasoning.** A high-dropout model on a few-hundred-example labeled set needs more epochs than a low smoke-scale cap allows, or training stays near chance and the acquisition signal collapses with it.\n\n**Alternative an expert might prefer.** Reduce the model's dropout, or have the training function mini-batch the labeled set so each epoch does more gradient steps, instead of raising max_epochs.\n\n**To override.** Edit `<run_dir>/.pipeline/params.json` to set `params.max_epochs.value` to your preferred value, or revert to 8 if your training protocol differs.\n\n---\n\n",
  "deferred": "# Findings deferred to manual review\n\nWritten by `scripts/run_pipeline.py` at Stage 5 routing. Critical findings auto-routed via fix-mode and are not listed here. The findings below are surfaced for human judgment.\n\n## Nice-to-have findings (1)\n\n### F001 (nice-to-have, target_agent=package-scaffolder)\n\n**Location:** method/example_data/README.md \u2014 lines 3-6 and 27-28\n\n**Description:** The README says the notebook calls load_data(\"example_data/\") and that the MNIST fallback saves mnist_subset.pt at the example_data root. The notebook uses load_data() with its default directory, and data.py stores the fallback at example_data/_cache/mnist_subset.pt, so the suggested deletion or filename workaround does not describe the live loader.\n\n**Proposed fix:** Describe the default load_data() call and the _cache/mnist_subset.pt location; explain that top-level user files take precedence over the cache.\n\n---\n\n## Completed stage-review caveats (2)\n\n### stage_2c_method:caveat:1 (nice-to-have, target_agent=human)\n\n**Location:** stage_review_stage_2c_method.json\n\n**Description:** The implementation uses the closed-form softmax cross-entropy derivative rather than constructing the scalar loss and differentiating it; this is mathematically equivalent to Equation (1).\n\n---\n\n### stage_3a_notebook:caveat:1 (nice-to-have, target_agent=human)\n\n**Location:** stage_review_stage_3a_notebook.json\n\n**Description:** The notebook is intentionally unexecuted at this production stage; the smoke gate must confirm the observed final held-out accuracy exceeds chance.\n\n---\n\n",
  "package_readme": "> **Delivery: verified** - the probe battery and the fidelity review found no gating issues. Unchecked surface, if any, is summarized in [`REPORT.md`](../REPORT.md) and listed under `delivery.disclosures` in `../details/final_manifest.json`.\n\n# DEEP BATCH ACTIVE LEARNING BY DIVERSE, UNCERTAIN GRADIENT LOWER BOUNDS\n\nReference implementation of BADGE: Batch Active Learning by Diverse Gradient Embeddings, generated by R2C from the\nfollowing paper:\n\n> Jordan T. Ash, Chicheng Zhang, Akshay Krishnamurthy, John Langford, and Alekh Agarwal. *DEEP BATCH ACTIVE LEARNING BY DIVERSE, UNCERTAIN GRADIENT LOWER BOUNDS*.\n\nBADGE represents each unlabeled example by the cross-entropy gradient at the final layer under its predicted label, then applies k-MEANS++ seeding to those embeddings to select an uncertain and diverse batch.\n\n## What's in this directory\n\n```\ndeep-batch-active-learning/\n\u251c\u2500\u2500 notebook.ipynb         # walks through using the package end-to-end\n\u251c\u2500\u2500 method/                # importable Python package\n\u2502   \u251c\u2500\u2500 __init__.py        # public API\n\u2502   \u251c\u2500\u2500 method.py          # the paper's contribution (the algorithm)\n\u2502   \u251c\u2500\u2500 model.py           # architecture\n\u2502   \u251c\u2500\u2500 training.py        # training procedure\n\u2502   \u251c\u2500\u2500 data.py            # data loading\n\u2502   \u2514\u2500\u2500 example_data/      # smoke data downloaded on first run; drop your own .pt/.json/.csv to override\n\u251c\u2500\u2500 requirements.txt\n\u2514\u2500\u2500 README.md\n```\n\n## Quick start\n\n```bash\npip install -r requirements.txt\njupyter notebook notebook.ipynb\n```\n\nClick **Run All**. First run downloads the smoke dataset; the full notebook\ntakes about 5 minutes on a laptop CPU.\n\n## Use the package from your own code\n\nSee `notebook.ipynb` for a complete walk-through. The public API is documented\nin `method/__init__.py`.\n\n## Notes on faithfulness\n\nThis is a reference implementation, not a benchmark reproduction. The paper's\nempirical comparisons are not reproduced here \u2014 the notebook runs the method\nalone on a small smoke dataset to verify the implementation is correct and\nshows you how to drive it.\n\nThe notebook's `params` dict makes provenance explicit: each parameter records\nwhether its value comes from the paper, from a system default, or was inferred.\nSkim it if you want to know what's paper-faithful vs. accommodation.\n"
 },
 "code_files": [
  {
   "path": "method/__init__.py",
   "content": "\"\"\"Method package \u2014 re-exports the public API.\n\nGenerated by `scripts/finalize_package_init.py` after the Stage 2 producer agents\ncomplete. The `__all__` list below is ordered per the taxonomy build plan's\n`package_manifest.files[__init__.py].content_rule`:\n  [pluggable_component.name, *method_helpers, *architecture_classes,\n   *training_functions, load_data].\n\"\"\"\n\nfrom .data import load_data\nfrom .method import (\n    compute_gradient_embeddings,\n    kmeans_plus_plus_seeding,\n    select_batch,\n)\nfrom .model import GradientEmbeddingMLP\nfrom .training import build_model, train_from_scratch\n\n__all__ = [\n    \"select_batch\",\n    \"compute_gradient_embeddings\",\n    \"kmeans_plus_plus_seeding\",\n    \"GradientEmbeddingMLP\",\n    \"build_model\",\n    \"train_from_scratch\",\n    \"load_data\",\n]\n"
  },
  {
   "path": "method/data.py",
   "content": "\"\"\"Data loading.\n\nDefault behavior: `load_data()` (no args) reads from `method/example_data/` \u2014\nthe directory bundled inside this package. The first call downloads a subset\nof MNIST into that directory and saves a `.pt` file for fast reloading; later\ncalls just reload the file.\n\nTo use your own data, you have two options:\n\n  - **Drop your file alongside the notebook** and pass the path explicitly:\n    `load_data(\"my_data/\")` or `load_data(\"my_dataset.pt\")`.\n  - **Drop your file inside `method/example_data/`** to override the default;\n    `load_data()` (no args) will then pick it up.\n\nEither way, your file must match one of these conventions \u2014 `load_data` picks\nthem up automatically, in priority order:\n\n- **`.pt`** \u2014 single file containing a dict\n  `{\"x_pool\": tensor, \"y_pool\": tensor, \"x_test\": tensor, \"y_test\": tensor}`.\n- **`.json`** \u2014 single file with the same keys, values as nested lists. They\n  are converted to tensors at load time.\n- **`.csv`** \u2014 *two* files in the directory: `pool.csv` (or `train.csv`) and\n  `test.csv`. Header row plus data rows; the **last column is the integer\n  label**, all other columns are float features.\n\nInputs (`x_pool`, `x_test`) must be 2D `(N, input_dim)`. The bundled model\narchitecture (see `method/model.py`) expects flattened features. For\nimage-shaped data, swap in a CNN architecture in `method/model.py` and\nremove the flatten step on input.\n\"\"\"\n\nfrom __future__ import annotations\n\nimport csv\nimport json\nimport os\nfrom pathlib import Path\nfrom typing import Tuple\n\nimport numpy as np\nimport torch\n\n\n# ---------------------------------------------------------------------------\n# Format dispatchers\n# ---------------------------------------------------------------------------\n\n\ndef _find_with_ext(p: Path, ext: str) -> Path | None:\n    if p.is_file() and p.suffix == ext:\n        return p\n    if p.is_dir():\n        for entry in sorted(p.iterdir()):\n            if entry.suffix == ext:\n                return entry\n    return None\n\n\ndef _find_csv_pair(p: Path) -> tuple[Path | None, Path | None]:\n    if not p.is_dir():\n        return None, None\n    by_stem = {entry.stem.lower(): entry for entry in p.iterdir() if entry.suffix == \".csv\"}\n    pool = by_stem.get(\"pool\") or by_stem.get(\"train\")\n    test = by_stem.get(\"test\")\n    return pool, test\n\n\n# ---------------------------------------------------------------------------\n# Per-format loaders\n# ---------------------------------------------------------------------------\n\n\ndef _load_pt(path: Path):\n    d = torch.load(path, weights_only=False)\n    return d[\"x_pool\"], d[\"y_pool\"], d[\"x_test\"], d[\"y_test\"]\n\n\ndef _load_json(path: Path):\n    with path.open() as f:\n        d = json.load(f)\n    return (\n        torch.tensor(d[\"x_pool\"], dtype=torch.float),\n        torch.tensor(d[\"y_pool\"], dtype=torch.long),\n        torch.tensor(d[\"x_test\"], dtype=torch.float),\n        torch.tensor(d[\"y_test\"], dtype=torch.long),\n    )\n\n\ndef _load_csv_pair(pool_csv: Path, test_csv: Path):\n    def read(path: Path) -> tuple[np.ndarray, np.ndarray]:\n        with path.open() as f:\n            reader = csv.reader(f)\n            next(reader)  # skip header\n            rows = [row for row in reader if row]\n        arr = np.array(rows, dtype=float)\n        return arr[:, :-1], arr[:, -1]\n\n    x_pool_np, y_pool_np = read(pool_csv)\n    x_test_np, y_test_np = read(test_csv)\n    return (\n        torch.tensor(x_pool_np, dtype=torch.float),\n        torch.tensor(y_pool_np, dtype=torch.long),\n        torch.tensor(x_test_np, dtype=torch.float),\n        torch.tensor(y_test_np, dtype=torch.long),\n    )\n\n\n# ---------------------------------------------------------------------------\n# MNIST fallback\n# ---------------------------------------------------------------------------\n\n\ndef _download_mnist_subset(\n    save_dir: Path, pool_size: int, n_test: int, seed: int\n) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor, torch.Tensor]:\n    # Cache lives under `_cache/` so format dispatchers (which scan the data\n    # dir for `.pt`/`.json`/`.csv`) skip it and user-supplied files at the top\n    # level always take precedence. The cache stores its generation params so\n    # a stale cache from an earlier (e.g. smoke-scale) call with different\n    # sizes is regenerated rather than silently reused.\n    cache_dir = save_dir / \"_cache\"\n    cache_path = cache_dir / \"mnist_subset.pt\"\n    if cache_path.is_file():\n        try:\n            cached = torch.load(cache_path, weights_only=False)\n            meta = cached.get(\"_meta\", {})\n            if (\n                meta.get(\"pool_size\") == pool_size\n                and meta.get(\"n_test\") == n_test\n                and meta.get(\"seed\") == seed\n            ):\n                return cached[\"x_pool\"], cached[\"y_pool\"], cached[\"x_test\"], cached[\"y_test\"]\n        except Exception:\n            pass  # corrupt or schema-shifted cache \u2014 fall through and rebuild\n\n    if os.environ.get(\"R2C_OFFLINE\", \"\").strip().lower() in {\"1\", \"true\", \"yes\", \"on\"}:\n        # Offline guard: validation harnesses set R2C_OFFLINE so a missing\n        # local dataset fails fast and loud instead of starting an unbounded\n        # network download (the 2026-07-13 stage-2d dry-run stall).\n        raise RuntimeError(\n            \"R2C_OFFLINE is set: refusing to download MNIST. Place a \"\n            \".pt/.json/.csv dataset under method/example_data/ (or pass \"\n            \"`path=`) to run without network access.\"\n        )\n    try:\n        from torchvision import datasets, transforms\n    except ImportError as e:  # actionable, classifiable env error (ENV-4)\n        raise ImportError(\n            \"The MNIST smoke/example fallback needs torchvision (declared in \"\n            \"requirements.txt). Install it (`pip install torchvision`), or place a \"\n            \".pt/.npz/.csv dataset under method/example_data/ to skip the download.\"\n        ) from e\n\n    cache_dir.mkdir(parents=True, exist_ok=True)\n    transform = transforms.Compose(\n        [transforms.ToTensor(), transforms.Lambda(lambda x: x.view(-1))]\n    )\n\n    full_train = datasets.MNIST(root=str(cache_dir / \"_torchvision\"), train=True, download=True, transform=transform)\n    full_test = datasets.MNIST(root=str(cache_dir / \"_torchvision\"), train=False, download=True, transform=transform)\n\n    rng = np.random.default_rng(seed)\n    pool_idx = rng.choice(len(full_train), size=min(pool_size, len(full_train)), replace=False)\n    test_idx = np.arange(min(n_test, len(full_test)))\n\n    x_pool = torch.stack([full_train[int(i)][0] for i in pool_idx])\n    y_pool = torch.tensor([full_train[int(i)][1] for i in pool_idx], dtype=torch.long)\n    x_test = torch.stack([full_test[int(i)][0] for i in test_idx])\n    y_test = torch.tensor([full_test[int(i)][1] for i in test_idx], dtype=torch.long)\n\n    torch.save(\n        {\n            \"x_pool\": x_pool,\n            \"y_pool\": y_pool,\n            \"x_test\": x_test,\n            \"y_test\": y_test,\n            \"_meta\": {\"pool_size\": pool_size, \"n_test\": n_test, \"seed\": seed},\n        },\n        cache_path,\n    )\n    return x_pool, y_pool, x_test, y_test\n\n\n# ---------------------------------------------------------------------------\n# Public entry point\n# ---------------------------------------------------------------------------\n\n\nDEFAULT_DATA_DIR = Path(__file__).parent / \"example_data\"\n\n\ndef load_data(\n    path: str | os.PathLike | None = None,\n    *,\n    pool_size: int = 5000,\n    n_test: int = 1000,\n    seed: int = 0,\n) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor, torch.Tensor]:\n    \"\"\"Return (x_pool, y_pool, x_test, y_test).\n\n    If `path` is None (the default), reads from `method/example_data/` \u2014 the\n    directory bundled inside this package. Pass any path to read from a\n    different location.\n\n    Dispatches in priority order: .pt > .json > .csv (paired) > MNIST download.\n\n    `pool_size`, `n_test`, and `seed` only apply when falling through to MNIST.\n    User-supplied files are loaded with whatever sizes they were saved with;\n    the MNIST cache (under `example_data/_cache/`) is regenerated whenever\n    these params differ from what produced the cache.\n    \"\"\"\n    p = DEFAULT_DATA_DIR if path is None else Path(path)\n\n    # 1. .pt \u2014 fastest path\n    pt = _find_with_ext(p, \".pt\")\n    if pt is not None:\n        return _load_pt(pt)\n\n    # 2. .json\n    js = _find_with_ext(p, \".json\")\n    if js is not None:\n        return _load_json(js)\n\n    # 3. .csv pair (pool/train + test)\n    pool_csv, test_csv = _find_csv_pair(p)\n    if pool_csv is not None and test_csv is not None:\n        return _load_csv_pair(pool_csv, test_csv)\n\n    # 4. No data found \u2014 download MNIST as the default smoke dataset.\n    return _download_mnist_subset(p if (p.is_dir() or not p.exists()) else p.parent, pool_size, n_test, seed)\n"
  },
  {
   "path": "method/method.py",
   "content": "\"\"\"BADGE acquisition for *Deep Batch Active Learning by Diverse, Uncertain Gradient Lower Bounds*.\n\nPublic functions: ``compute_gradient_embeddings`` constructs predicted-label\nlast-layer gradient embeddings; ``kmeans_plus_plus_seeding`` samples diverse\ncenters; ``select_batch`` composes both stages for one acquisition round.\n\nAsh, Zhang, Krishnamurthy, Langford, and Agarwal (2020).\n\"\"\"\n\nfrom __future__ import annotations\n\nfrom typing import List\n\nimport numpy as np\nimport torch\nfrom torch import Tensor\nfrom torch.nn import functional as F\n\n\ndef compute_gradient_embeddings(model, x_unlabeled: Tensor) -> Tensor:\n    \"\"\"Construct BADGE hallucinated output-layer gradients (Eq. 1, Section 3).\n\n    Args:\n        model: Multiclass classifier exposing ``forward_with_embedding``.\n        x_unlabeled: Candidate inputs in their original pool order.\n\n    Returns:\n        A ``(n_candidates, n_classes * embedding_dim)`` gradient tensor.\n    \"\"\"\n    # paper-element: alg-gradient-embedding\n    # paper-element: eq-gradient-embedding\n    # essential: Penultimate-layer embedding hook\n    # essential: Multiclass output layer\n    was_training = model.training\n    model.eval()\n    try:\n        with torch.no_grad():\n            logits, embedding = model.forward_with_embedding(x_unlabeled)\n            if logits.ndim != 2 or embedding.ndim != 2:\n                raise ValueError(\n                    \"forward_with_embedding must return rank-2 logits and \"\n                    \"penultimate embeddings\"\n                )\n            if logits.shape[0] != embedding.shape[0]:\n                raise ValueError(\"logits and embeddings must have the same batch size\")\n\n            # paper-element: eq-classifier-prediction\n            predicted_labels = logits.argmax(dim=1)\n            # paper-element: eq-softmax-cross-entropy\n            probabilities = F.softmax(logits, dim=1)\n            # paper-element: eq-softmax-gradient-block\n            residuals = probabilities - F.one_hot(\n                predicted_labels, num_classes=logits.shape[1]\n            ).to(dtype=probabilities.dtype)\n            # Each class block is (p_i - 1{y_hat=i}) z(x; V).\n            return (residuals.unsqueeze(-1) * embedding.unsqueeze(1)).flatten(start_dim=1)\n    finally:\n        model.train(was_training)\n\n\ndef kmeans_plus_plus_seeding(\n    embeddings: np.ndarray, batch_size: int, rng: np.random.Generator\n) -> List[int]:\n    \"\"\"Sample BADGE batch positions by k-MEANS++ (Appendix A, Algorithm 2).\n\n    Args:\n        embeddings: One gradient embedding per candidate.\n        batch_size: Requested number of unique positions.\n        rng: Local seeded generator for the k-MEANS++ draws.\n\n    Returns:\n        Unique positions into ``embeddings``.\n    \"\"\"\n    # paper-element: alg-kmeanspp-seeding\n    if embeddings.ndim != 2:\n        raise ValueError(\"embeddings must have shape (n_candidates, embedding_dim)\")\n    if batch_size < 0:\n        raise ValueError(\"batch_size must be non-negative\")\n\n    n_candidates = embeddings.shape[0]\n    n_select = min(batch_size, n_candidates)\n    # paper-fidelity: Clamping only accommodates a smoke pool smaller than the\n    # requested batch; at paper scale this is a no-op.\n    if n_select == 0:\n        return []\n\n    selected = [int(rng.integers(n_candidates))]\n    # paper-element: eq-kmeanspp-distance\n    differences = embeddings - embeddings[selected[0]]\n    nearest_squared_distance = np.einsum(\"ij,ij->i\", differences, differences)\n\n    while len(selected) < n_select:\n        selected_mask = np.zeros(n_candidates, dtype=bool)\n        selected_mask[selected] = True\n        weights = nearest_squared_distance.copy()\n        weights[selected_mask] = 0.0\n        total_weight = float(weights.sum())\n\n        # paper-element: eq-kmeanspp-probability\n        if total_weight > 0.0 and np.isfinite(total_weight):\n            next_index = int(rng.choice(n_candidates, p=weights / total_weight))\n        else:\n            # Equal embeddings make Algorithm 2's all-zero distribution\n            # undefined; sample uniformly from the still-unselected indices.\n            remaining = np.flatnonzero(~selected_mask)\n            next_index = int(remaining[rng.integers(len(remaining))])\n\n        selected.append(next_index)\n        differences = embeddings - embeddings[next_index]\n        new_squared_distance = np.einsum(\"ij,ij->i\", differences, differences)\n        nearest_squared_distance = np.minimum(\n            nearest_squared_distance, new_squared_distance\n        )\n\n    return selected\n\n\ndef select_batch(model, x_unlabeled, batch_size, seed) -> List[int]:\n    \"\"\"Select a diverse uncertain BADGE batch (Algorithm 1, Section 3).\n\n    Args:\n        model: Trained multiclass classifier for this acquisition round.\n        x_unlabeled: Candidate pool whose positions are returned.\n        batch_size: Requested number of candidates.\n        seed: Per-round seed for local k-MEANS++ randomness.\n\n    Returns:\n        Unique candidate positions in the input pool.\n    \"\"\"\n    # paper-element: alg-badge\n    # paper-element: concept-diverse-uncertain-batches\n    # paper-element: concept-pool-based-active-learning\n    if x_unlabeled.shape[0] == 0 or batch_size <= 0:\n        return []\n\n    gradient_embeddings = compute_gradient_embeddings(model, x_unlabeled)\n    embedding_array = gradient_embeddings.detach().cpu().numpy()\n    rng = np.random.default_rng(seed)\n    return kmeans_plus_plus_seeding(embedding_array, batch_size, rng)\n"
  },
  {
   "path": "method/model.py",
   "content": "\"\"\"BADGE (Ash et al.) classifier: :class:`GradientEmbeddingMLP`.\n\nThe paper evaluates MLP, ResNet-18, and VGG-11 classifiers. This smoke-scale\npackage ships a two-affine-layer MLP for flattened MNIST/tabular features; it\npreserves BADGE's real penultimate activation and raw-logit multiclass output,\nbut not the paper's image-model architecture results.\n\nPrerequisites for swapping the architecture\n-------------------------------------------\nA replacement must accept the same flattened feature width, return raw\nmulticlass logits from ``forward(x)``, and provide\n``forward_with_embedding(x) -> (logits, z)`` where ``z`` is the real activation\nimmediately before its final linear classifier. Without that hook (or if it\nreturns logits/input features instead), BADGE's final-layer gradient embedding\nhas the wrong diversity geometry and selection silently degenerates toward\npure uncertainty.\n\"\"\"\n\nfrom __future__ import annotations\n\nimport torch\nfrom torch import nn\n\n\nclass GradientEmbeddingMLP(nn.Module):\n    \"\"\"Two-layer raw-logit classifier with BADGE's final-layer interface.\"\"\"\n\n    # essential: Penultimate-layer embedding hook\n    # essential: Multiclass output layer\n    def __init__(self, input_dim: int, n_classes: int, hidden_dim: int = 256) -> None:\n        super().__init__()\n        self.encoder = nn.Sequential(nn.Linear(input_dim, hidden_dim), nn.ReLU())\n        self.classifier = nn.Linear(hidden_dim, n_classes)\n\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        \"\"\"Return raw multiclass logits (no trailing softmax).\"\"\"\n        # paper-element: eq-classifier-prediction\n        return self.classifier(self.encoder(x))\n\n    def forward_with_embedding(\n        self, x: torch.Tensor\n    ) -> tuple[torch.Tensor, torch.Tensor]:\n        \"\"\"Return logits and the real penultimate activation used by BADGE.\"\"\"\n        # paper-element: alg-gradient-embedding\n        # paper-element: eq-softmax-gradient-block\n        z = self.encoder(x)\n        return self.classifier(z), z\n"
  },
  {
   "path": "method/training.py",
   "content": "\"\"\"Fresh BADGE classifier training (Section 4).\n\nTraining uses cross-entropy with Adam (learning rate 0.001 for the bundled\nflattened MNIST/image data) until 99% training accuracy or ``max_epochs``.\nThe notebook seeds once, then passes ``seed`` (or its round-specific offset)\nbefore each fresh model's optimization.\n\"\"\"\n\nfrom __future__ import annotations\n\nimport torch\nfrom torch import nn\n\nfrom .model import GradientEmbeddingMLP\n\n\ndef build_model(input_dim: int, n_classes: int, **arch_kwargs: int) -> GradientEmbeddingMLP:\n    \"\"\"Build the BADGE-compatible smoke classifier (hidden_dim=256 by default).\"\"\"\n    return GradientEmbeddingMLP(input_dim, n_classes, **arch_kwargs)\n\n\ndef train_from_scratch(\n    model: GradientEmbeddingMLP,\n    x_train: torch.Tensor,\n    y_train: torch.Tensor,\n    *,\n    learning_rate: float = 1e-3,\n    max_epochs: int = 50,\n    train_until_accuracy: float | None = 0.99,\n    seed: int = 0,\n) -> GradientEmbeddingMLP:\n    \"\"\"Train this freshly constructed classifier on the current labeled set.\"\"\"\n    torch.manual_seed(seed)\n    if torch.cuda.is_available():\n        torch.cuda.manual_seed_all(seed)\n    optimizer = torch.optim.Adam(model.parameters(), lr=learning_rate)\n    loss_fn = nn.CrossEntropyLoss()\n\n    # Full-batch gradient descent: the entire labeled set is one batch per epoch.\n    # Fine for smoke-sized labeled sets (\u2264 ~1k examples). At paper-scale labeled\n    # sets with the paper's full architecture, wrap (x_train, y_train) in a\n    # DataLoader and step per mini-batch instead.\n    model.train()\n    for _ in range(max_epochs):\n        optimizer.zero_grad()\n        logits = model(x_train)\n        loss = loss_fn(logits, y_train)\n        # paper-element: eq-cross-entropy\n        loss.backward()\n        optimizer.step()\n        if train_until_accuracy is not None:\n            model.eval()\n            with torch.no_grad():\n                accuracy = (model(x_train).argmax(dim=1) == y_train).float().mean().item()\n            model.train()\n            if accuracy >= train_until_accuracy:\n                break\n    return model\n"
  }
 ],
 "notebook": [
  {
   "type": "markdown",
   "source": "# DEEP BATCH ACTIVE LEARNING BY DIVERSE, UNCERTAIN GRADIENT LOWER BOUNDS\n\n**Jordan T. Ash, Chicheng Zhang, Akshay Krishnamurthy, John Langford, and Alekh Agarwal (2020), International Conference on Learning Representations.**\n\nBADGE represents every unlabeled example with a predicted-label, final-layer gradient embedding, then uses seeded k-MEANS++ to acquire a batch that is both uncertain and diverse.\n\n### What this notebook gives you\n- A single-seed, end-to-end BADGE acquisition tutorial on MNIST.\n- Direct demonstrations of gradient embeddings and k-MEANS++ seeding.\n- A reusable `select_batch` call for a trained multiclass classifier and an unlabeled tensor.\n\n### Two ways to use this\n- Run the notebook as-is to see one BADGE learning curve.\n- Import `select_batch` and the package helpers in your own active-learning loop.\n\n### What this notebook does **not** do\n- It is a tutorial, not a benchmark reproduction or a comparison of methods.\n- It uses one seed, while the paper repeats experiments five times.\n- It uses five acquisition rounds rather than the paper-scale 349-round condition.\n- It uses a 12,000-example smoke pool rather than each paper benchmark's full training pool.\n- It uses the bundled two-layer MLP rather than reproducing all paper architectures and benchmark conditions.\n- It does not reproduce the paper's 231 experiments, multiple datasets, architectures, or batch-size conditions.",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "## Contents\n\n- [0. Install dependencies (first run only)](#sec-0-install-dependencies-first-run-only)\n- [1. Setup](#sec-1-setup)\n- [2. Parameters](#sec-2-parameters)\n  - [Optional: scale up to paper-faithful values](#sec-optional-scale-up-to-paper-faithful-values)\n- [3. The setup pieces](#sec-3-the-setup-pieces)\n  - [3.1 Data](#sec-31-data)\n  - [3.2 Model](#sec-32-model)\n  - [3.3 Training](#sec-33-training)\n  - [3.4 Bootstrap labeled set](#sec-34-bootstrap-labeled-set)\n- [4. The BADGE: Batch Active Learning by Diverse Gradient Embeddings method \u2b50](#sec-4-the-badge-batch-active-learning-by-diverse-gradient-embeddings-method)\n  - [4.1 Intuition](#sec-41-intuition)\n  - [4.2 Hallucinated gradient embeddings \u2b50](#sec-42-hallucinated-gradient-embeddings)\n  - [4.3 k-MEANS++ gradient-batch seeding](#sec-43-k-means-gradient-batch-seeding)\n  - [4.4 Putting it together](#sec-44-putting-it-together)\n- [5. Running active learning end-to-end](#sec-5-running-active-learning-end-to-end)\n  - [5.1 The acquisition loop](#sec-51-the-acquisition-loop)\n  - [5.2 Learning curve](#sec-52-learning-curve)\n- [6. Use your own data](#sec-6-use-your-own-data)",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-0-install-dependencies-first-run-only\"></a>\n\n## 0. Install dependencies (first run only)\n\nRun this once in a fresh environment. `%pip` installs into this notebook's kernel.",
   "outputs": []
  },
  {
   "type": "code",
   "source": "%pip install -r requirements.txt",
   "outputs": [
    "Requirement already satisfied: numpy>=1.24 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from -r requirements.txt (line 1)) (2.4.4)\r\nRequirement already satisfied: torch>=2.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from -r requirements.txt (line 2)) (2.11.0)\r\nRequirement already satisfied: matplotlib>=3.7 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from -r requirements.txt (line 3)) (3.10.8)\r\nRequirement already satisfied: jupyter>=1.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from -r requirements.txt (line 4)) (1.1.1)\r\nRequirement already satisfied: torchvision in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from -r requirements.txt (line 5)) (0.26.0)\r\nRequirement already satisfied: filelock in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from torch>=2.0->-r requirements.txt (line 2)) (3.29.0)\r\n",
    "Requirement already satisfied: typing-extensions>=4.10.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from torch>=2.0->-r requirements.txt (line 2)) (4.15.0)\r\nRequirement already satisfied: setuptools<82 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from torch>=2.0->-r requirements.txt (line 2)) (81.0.0)\r\nRequirement already satisfied: sympy>=1.13.3 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from torch>=2.0->-r requirements.txt (line 2)) (1.14.0)\r\nRequirement already satisfied: networkx>=2.5.1 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from torch>=2.0->-r requirements.txt (line 2)) (3.6.1)\r\nRequirement already satisfied: jinja2 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from torch>=2.0->-r requirements.txt (line 2)) (3.1.6)\r\nRequirement already satisfied: fsspec>=0.8.5 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from torch>=2.0->-r requirements.txt (line 2)) (2026.3.0)\r\nRequirement already satisfied: contourpy>=1.0.1 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from matplotlib>=3.7->-r requirements.txt (line 3)) (1.3.3)\r\nRequirement already satisfied: cycler>=0.10 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from matplotlib>=3.7->-r requirements.txt (line 3)) (0.1",
    "Requirement already satisfied: six>=1.5 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from python-dateutil>=2.7->matplotlib>=3.7->-r requirements.txt (line 3)) (1.17.0)\r\nRequirement already satisfied: mpmath<1.4,>=1.1.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from sympy>=1.13.3->torch>=2.0->-r requirements.txt (line 2)) (1.3.0)\r\n",
    "Requirement already satisfied: appnope>=0.1.2 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (0.1.4)\r\nRequirement already satisfied: comm>=0.1.1 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (0.2.3)\r\nRequirement already satisfied: debugpy>=1.6.5 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (1.8.20)\r\nRequirement already satisfied: ipython>=7.23.1 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (9.12.0)\r\nRequirement already satisfied: jupyter-client>=8.8.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (8.8.0)\r\nRequirement already satisfied: jupyter-core!=6.0.*,>=5.1 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (5.9.1)\r\nRequirement already satisfied: matplotlib-inline>=0.1 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (0.2.1)\r\nRequirement already satisfied: nest-asyncio>=1.4 in /Library/Frameworks/Python.fr",
    "Requirement already satisfied: ipython-pygments-lexers>=1.0.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipython>=7.23.1->ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (1.1.1)\r\nRequirement already satisfied: jedi>=0.18.2 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipython>=7.23.1->ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (0.19.2)\r\nRequirement already satisfied: pexpect>4.6 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipython>=7.23.1->ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (4.9.0)\r\nRequirement already satisfied: prompt_toolkit<3.1.0,>=3.0.41 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipython>=7.23.1->ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (3.0.52)\r\nRequirement already satisfied: pygments>=2.14.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipython>=7.23.1->ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (2.20.0)\r\nRequirement already satisfied: stack_data>=0.6.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipython>=7.23.1->ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (0.6.3)\r\nRequirement already satisfied: wcwidth in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from prompt_toolkit<3.1.0,>=3.0.41->ipython>=7.",
    "Requirement already satisfied: ptyprocess>=0.5 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from pexpect>4.6->ipython>=7.23.1->ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (0.7.0)\r\n",
    "Requirement already satisfied: executing>=1.2.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from stack_data>=0.6.0->ipython>=7.23.1->ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (2.2.1)\r\nRequirement already satisfied: asttokens>=2.1.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from stack_data>=0.6.0->ipython>=7.23.1->ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (3.0.1)\r\nRequirement already satisfied: pure-eval in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from stack_data>=0.6.0->ipython>=7.23.1->ipykernel->jupyter>=1.0->-r requirements.txt (line 4)) (0.2.3)\r\nRequirement already satisfied: widgetsnbextension~=4.0.14 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipywidgets->jupyter>=1.0->-r requirements.txt (line 4)) (4.0.15)\r\nRequirement already satisfied: jupyterlab_widgets~=3.0.15 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from ipywidgets->jupyter>=1.0->-r requirements.txt (line 4)) (3.0.16)\r\n",
    "Requirement already satisfied: MarkupSafe>=2.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jinja2->torch>=2.0->-r requirements.txt (line 2)) (3.0.3)\r\nRequirement already satisfied: async-lru>=1.0.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (2.3.0)\r\nRequirement already satisfied: httpx<1,>=0.25.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (0.28.1)\r\nRequirement already satisfied: jupyter-lsp>=2.0.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (2.3.1)\r\nRequirement already satisfied: jupyter-server<3,>=2.4.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (2.17.0)\r\nRequirement already satisfied: jupyterlab-server<3,>=2.28.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (2.28.0)\r\nRequirement already satisfied: notebook-shim>=0.2 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (0.2.4)\r\n",
    "Requirement already satisfied: anyio in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from httpx<1,>=0.25.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (4.13.0)\r\nRequirement already satisfied: certifi in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from httpx<1,>=0.25.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (2026.2.25)\r\nRequirement already satisfied: httpcore==1.* in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from httpx<1,>=0.25.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (1.0.9)\r\nRequirement already satisfied: idna in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from httpx<1,>=0.25.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (3.12)\r\nRequirement already satisfied: h11>=0.16 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from httpcore==1.*->httpx<1,>=0.25.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (0.16.0)\r\nRequirement already satisfied: argon2-cffi>=21.1 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jupyter-server<3,>=2.4.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (25.1.0)\r\nRequirement already satisfied: jupyter-events>=0.11.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jupyter-server<3,>=2.4.0->jupyterlab->jupyter>=1.",
    "Requirement already satisfied: argon2-cffi-bindings in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from argon2-cffi>=21.1->jupyter-server<3,>=2.4.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (25.1.0)\r\n",
    "Requirement already satisfied: attrs>=22.2.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jsonschema>=4.18.0->jupyterlab-server<3,>=2.28.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (26.1.0)\r\nRequirement already satisfied: jsonschema-specifications>=2023.03.6 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jsonschema>=4.18.0->jupyterlab-server<3,>=2.28.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (2025.9.1)\r\nRequirement already satisfied: referencing>=0.28.4 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jsonschema>=4.18.0->jupyterlab-server<3,>=2.28.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (0.37.0)\r\nRequirement already satisfied: rpds-py>=0.25.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jsonschema>=4.18.0->jupyterlab-server<3,>=2.28.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (0.30.0)\r\nRequirement already satisfied: python-json-logger>=2.0.4 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jupyter-events>=0.11.0->jupyter-server<3,>=2.4.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (4.1.0)\r\nRequirement already satisfied: pyyaml>=5.3 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from jupyter-events>=0.11.0->jupyter-server<3,>=2.4.0->jupyterlab->jupyter>=1.0",
    "Requirement already satisfied: beautifulsoup4 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from nbconvert->jupyter>=1.0->-r requirements.txt (line 4)) (4.14.3)\r\nRequirement already satisfied: bleach!=5.0.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from bleach[css]!=5.0.0->nbconvert->jupyter>=1.0->-r requirements.txt (line 4)) (6.3.0)\r\nRequirement already satisfied: defusedxml in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from nbconvert->jupyter>=1.0->-r requirements.txt (line 4)) (0.7.1)\r\nRequirement already satisfied: jupyterlab-pygments in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from nbconvert->jupyter>=1.0->-r requirements.txt (line 4)) (0.3.0)\r\nRequirement already satisfied: mistune<4,>=2.0.3 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from nbconvert->jupyter>=1.0->-r requirements.txt (line 4)) (3.2.0)\r\nRequirement already satisfied: nbclient>=0.5.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from nbconvert->jupyter>=1.0->-r requirements.txt (line 4)) (0.10.4)\r\nRequirement already satisfied: pandocfilters>=1.4.1 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from nbconvert->jupyter>=1.0->-r requirements.txt (line 4)) (1.5.1)\r\nRequirement already satisfied: webencodings in /Library/Frameworks/Python.f",
    "Requirement already satisfied: fastjsonschema>=2.15 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from nbformat>=5.3.0->jupyter-server<3,>=2.4.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (2.21.2)\r\n",
    "Requirement already satisfied: charset_normalizer<4,>=2 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from requests>=2.31->jupyterlab-server<3,>=2.28.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (3.4.7)\r\nRequirement already satisfied: urllib3<3,>=1.26 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from requests>=2.31->jupyterlab-server<3,>=2.28.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (2.6.3)\r\n",
    "Requirement already satisfied: lark>=1.2.2 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from rfc3987-syntax>=1.1.0->jsonschema[format-nongpl]>=4.18.0->jupyter-events>=0.11.0->jupyter-server<3,>=2.4.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (1.3.1)\r\n",
    "Requirement already satisfied: cffi>=2.0.0b1 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from argon2-cffi-bindings->argon2-cffi>=21.1->jupyter-server<3,>=2.4.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (2.0.0)\r\n",
    "Requirement already satisfied: pycparser in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from cffi>=2.0.0b1->argon2-cffi-bindings->argon2-cffi>=21.1->jupyter-server<3,>=2.4.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (3.0)\r\nRequirement already satisfied: soupsieve>=1.6.1 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from beautifulsoup4->nbconvert->jupyter>=1.0->-r requirements.txt (line 4)) (2.8.3)\r\nRequirement already satisfied: arrow>=0.15.0 in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from isoduration->jsonschema[format-nongpl]>=4.18.0->jupyter-events>=0.11.0->jupyter-server<3,>=2.4.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (1.4.0)\r\n",
    "Requirement already satisfied: tzdata in /Library/Frameworks/Python.framework/Versions/3.14/lib/python3.14/site-packages (from arrow>=0.15.0->isoduration->jsonschema[format-nongpl]>=4.18.0->jupyter-events>=0.11.0->jupyter-server<3,>=2.4.0->jupyterlab->jupyter>=1.0->-r requirements.txt (line 4)) (2026.1)\r\n",
    "\r\n\u001b[1m[\u001b[0m\u001b[34;49mnotice\u001b[0m\u001b[1;39;49m]\u001b[0m\u001b[39;49m A new release of pip is available: \u001b[0m\u001b[31;49m26.0.1\u001b[0m\u001b[39;49m -> \u001b[0m\u001b[32;49m26.2.1\u001b[0m\r\n\u001b[1m[\u001b[0m\u001b[34;49mnotice\u001b[0m\u001b[1;39;49m]\u001b[0m\u001b[39;49m To update, run: \u001b[0m\u001b[32;49mpip3 install --upgrade pip\u001b[0m\r\n",
    "Note: you may need to restart the kernel to use updated packages.\n"
   ]
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-1-setup\"></a>\n\n## 1. Setup",
   "outputs": []
  },
  {
   "type": "code",
   "source": "%matplotlib inline\nimport matplotlib.pyplot as plt\nimport numpy as np\nimport torch\nfrom torch.nn import functional as F\n\nfrom method import (\n    GradientEmbeddingMLP,\n    build_model,\n    compute_gradient_embeddings,\n    kmeans_plus_plus_seeding,\n    load_data,\n    select_batch,\n    train_from_scratch,\n)\n\nSEED = 42\nnp.random.seed(SEED)\ntorch.manual_seed(SEED)",
   "outputs": [
    "<torch._C.Generator at 0x10ad2bad0>"
   ]
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-2-parameters\"></a>\n\n## 2. Parameters\n\nThe table records provenance: `paper` values are paper-stated, `system_default` values make this laptop-sized tutorial practical, and `system_inferred` values fill a paper-unspecified implementation choice.",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "| Parameter | Variable from paper | Value from paper | Paper value | System value | Where in paper | Used? | Notes |\n|---|:-:|:-:|---|---|---|:-:|---|\n| `batch_size` | \u2705 | \u2705 | 100 | \u2014 | Algorithm 1 and Section 4 | \u2705 | batch size B varying from  $\\{100,1000,10000\\}$ . |\n| `num_rounds` | \u2705 | \u2705 | 349 | 5 | \u2014 | \u2705 | Paper runs 349 rounds (~34,900 labels at batch_size=100). At smoke scale we... |\n| `initial_labeled` | \u2705 | \u2705 | 100 | \u2014 | Algorithm 1 and Section 4 | \u2705 | M=100 being the number of initial random labeled examples |\n| `pool_size` | \u2705 | \u2705 | 'full training set' | 12000 | \u2014 | \u2705 | Paper uses the full training set (typically 60k\u201373k samples) as the... |\n| `learning_rate` | \u2705 | \u2705 | 0.001 | \u2014 | Section 4 | \u2705 | Adam optimizer at 0.001. Spec training.learning_rate: '0.001 for image data... |\n| `max_epochs` | \u274c | \u274c | \u2014 | 50 | \u2014 | \u2705 | AUTO-RAISED (A001): max_epochs raised from 8 to 50. The training-budget... |\n| `train_until_accuracy` | \u2705 | \u2705 | 0.99 | \u2014 | Section 4 EXPERIMENTS | \u2705 | Paper-stated training threshold: 'models using cross-entropy loss and the... |\n| `hidden_dim` | \u274c | \u274c | \u2014 | 256 | \u2014 | \u2705 | Paper states no data-type-keyed MLP width. We use hidden_dim=256 as the... |",
   "outputs": []
  },
  {
   "type": "code",
   "source": "params = {\n    \"batch_size\": {\n        \"value\": 100,\n        \"source\": 'paper',\n        \"paper_section\": 'Algorithm 1 and Section 4',\n        \"note\": 'Paper uses batch_size=100 per data_setup.',\n        \"paper_says\": 'batch size B varying from  $\\\\{100,1000,10000\\\\}$ .',\n    },\n    \"num_rounds\": {\n        \"value\": 5,\n        \"source\": 'system_default',\n        \"paper_value\": 349,\n        \"reasoning\": (\n            \"Paper runs 349 rounds (~34,900 labels at batch_size=100). At smoke \"\n            \"scale we run 5 rounds at runtime batch_size=100 (~500 labels) \u2014 enough \"\n            \"to see a learning curve emerge while keeping the acquisition loop \"\n            \"(which re-trains and re-scores the pool every round) cheap to run on a \"\n            \"laptop CPU at smoke scale.\"\n        ),\n        \"unused_by_method\": True,\n    },\n    \"initial_labeled\": {\n        \"value\": 100,\n        \"source\": 'paper',\n        \"paper_section\": 'Algorithm 1 and Section 4',\n        \"note\": 'Paper bootstraps with 100 uniformly-random labeled examples.',\n        \"paper_says\": 'M=100 being the number of initial random labeled examples',\n        \"unused_by_method\": True,\n    },\n    \"pool_size\": {\n        \"value\": 12000,\n        \"source\": 'system_default',\n        \"paper_value\": 'full training set',\n        \"reasoning\": (\n            \"Paper uses the full training set (typically 60k\u201373k samples) as the \"\n            \"unlabeled pool. We subsample to 12,000 to keep each round's \"\n            \"acquisition-scoring pass over the whole pool cheap (the pool is \"\n            \"re-scored every round, so this is the dominant cost of the acquisition \"\n            \"loop). Raised further to 12,000 to satisfy the taxonomy \"\n            \"smoke_economics max_budget_to_pool_ratio floor (0.05); a smaller pool \"\n            \"would over-consume the unlabeled set and weaken diversity-sensitive \"\n            \"acquisition checks. Note: this is a smoke-scale default, not a runtime \"\n            \"estimate \u2014 the smoke gate is what actually verifies the notebook fits \"\n            \"its per-cell time budget. Pool ratio (total_budget / pool_size) \u2248 \"\n            \"0.05. This is at or below the taxonomy smoke_economics \"\n            \"`max_budget_to_pool_ratio` of 0.05 \u2014 diversity baselines are still \"\n            \"meaningfully tested at this scale.\"\n        ),\n    },\n    \"learning_rate\": {\n        \"value\": 0.001,\n        \"source\": 'paper',\n        \"paper_section\": 'Section 4',\n        \"note\": (\n            \"Adam optimizer at 0.001. Spec training.learning_rate: '0.001 for image \"\n            \"data and 0.0001 for non-image data'. Selected image-data value.\"\n        ),\n    },\n    \"max_epochs\": {\n        \"value\": 50,\n        \"source\": 'system_inferred',\n        \"reasoning\": (\n            \"AUTO-RAISED (A001): max_epochs raised from 8 to 50. The \"\n            \"training-budget sufficiency check found the derived budget could not \"\n            \"fit a separable toy set sized to the round-one labeled set (train acc \"\n            \"0.3333 vs chance+margin 0.5833); 50 epochs fit it with batch and \"\n            \"learning rate unchanged. See assumptions.md entry A001. Previous \"\n            \"reasoning: Paper trains to an explicit training-accuracy threshold \"\n            \"with no stated epoch cap. At smoke scale the labeled sets are tiny (\u2264 \"\n            \"~500 examples) and `train_until_accuracy` usually stops well before \"\n            \"the cap; 8 is a low safety bound that keeps per-round training fast at \"\n            \"smoke scale. Increase it for full-scale training.\"\n        ),\n    },\n    \"train_until_accuracy\": {\n        \"value\": 0.99,\n        \"source\": 'paper',\n        \"paper_section\": 'Section 4 EXPERIMENTS',\n        \"note\": (\n            \"Paper-stated training threshold: 'models using cross-entropy loss and \"\n            \"the Adam variant of SGD until training accuracy exceeds 99%'.\"\n        ),\n    },\n    \"hidden_dim\": {\n        \"value\": 256,\n        \"source\": 'system_inferred',\n        \"reasoning\": (\n            \"Paper states no data-type-keyed MLP width. We use hidden_dim=256 as \"\n            \"the taxonomy-typical AL convention.\"\n        ),\n    },\n}\n\n\ndef unpack(p: dict) -> dict:\n    \"\"\"Strip provenance and return a flat name -> value dict.\"\"\"\n    return {k: v[\"value\"] for k, v in p.items() if v.get(\"used_in_notebook\", True)}\n\n\ncfg = unpack(params)",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-optional-scale-up-to-paper-faithful-values\"></a>\n\n### Optional: scale up to paper-faithful values\n\nThe system-supplied round count, pool size, epoch cap, and MLP width are demo choices. The paper's image experiments use a 256-dimensional MLP embedding; full paper-scale reproduction also requires the paper datasets, repeated runs, and appropriate architecture conditions.",
   "outputs": []
  },
  {
   "type": "code",
   "source": "# cfg.update({\n#     \"num_rounds\": 349,\n#     \"pool_size\": 60000,\n#     \"max_epochs\": 50,\n#     \"hidden_dim\": 256,\n# })\n# True paper-faithfulness also requires matching the dataset and architecture condition.",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-3-the-setup-pieces\"></a>\n\n## 3. The setup pieces\n\nBADGE operates on ordinary supervised classification: labeled data, a multiclass model, and fresh training after each acquisition. These are paper protocol, **not** the paper's contribution; skim them and move to \u00a74. The model must expose raw multiclass logits and `forward_with_embedding`, whose second output is the real penultimate activation.",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-31-data\"></a>\n\n### 3.1 Data\n\n`load_data` reads `method/example_data/` and downloads a flattened MNIST subset on first use. The runtime loader returns float32 features shaped `(N_pool, D)` and `(N_test, D)`, and int64 labels shaped `(N_pool,)` and `(N_test,)`; the architecture contract's smoke descriptors use `D=784` and `K=10`.",
   "outputs": []
  },
  {
   "type": "code",
   "source": "x_pool, y_pool, x_test, y_test = load_data(\n    pool_size=cfg[\"pool_size\"], n_test=1000, seed=SEED\n)\ninput_dim = int(x_pool.shape[1])\nn_classes = max(int(y_pool.max().item()), int(y_test.max().item())) + 1\nprint(f\"pool: {tuple(x_pool.shape)} / {y_pool.dtype}\")\nprint(f\"test: {tuple(x_test.shape)} / {y_test.dtype}; classes: {n_classes}\")",
   "outputs": [
    "\r  0%|          | 0.00/9.91M [00:00<?, ?B/s]",
    "\r  1%|          | 98.3k/9.91M [00:00<00:17, 572kB/s]",
    "\r  2%|\u258f         | 197k/9.91M [00:00<00:13, 730kB/s] ",
    "\r  4%|\u258d         | 426k/9.91M [00:00<00:07, 1.33MB/s]",
    "\r  6%|\u258c         | 590k/9.91M [00:00<00:06, 1.35MB/s]",
    "\r  8%|\u258a         | 786k/9.91M [00:00<00:05, 1.55MB/s]",
    "\r 12%|\u2588\u258f        | 1.15M/9.91M [00:00<00:04, 2.05MB/s]",
    "\r 16%|\u2588\u258c        | 1.54M/9.91M [00:00<00:03, 2.48MB/s]",
    "\r 19%|\u2588\u2589        | 1.90M/9.91M [00:01<00:03, 2.32MB/s]",
    "\r 22%|\u2588\u2588\u258f       | 2.23M/9.91M [00:01<00:03, 2.46MB/s]",
    "\r 27%|\u2588\u2588\u258b       | 2.69M/9.91M [00:01<00:02, 2.96MB/s]",
    "\r 31%|\u2588\u2588\u2588\u258f      | 3.11M/9.91M [00:01<00:02, 3.30MB/s]",
    "\r 37%|\u2588\u2588\u2588\u258b      | 3.64M/9.91M [00:01<00:02, 2.98MB/s]",
    "\r 40%|\u2588\u2588\u2588\u2589      | 3.96M/9.91M [00:01<00:02, 2.36MB/s]",
    "\r 48%|\u2588\u2588\u2588\u2588\u258a     | 4.72M/9.91M [00:01<00:01, 3.13MB/s]",
    "\r 51%|\u2588\u2588\u2588\u2588\u2588     | 5.08M/9.91M [00:02<00:01, 2.91MB/s]",
    "\r 55%|\u2588\u2588\u2588\u2588\u2588\u258d    | 5.41M/9.91M [00:02<00:01, 2.97MB/s]",
    "\r 58%|\u2588\u2588\u2588\u2588\u2588\u258a    | 5.73M/9.91M [00:02<00:01, 3.02MB/s]",
    "\r 62%|\u2588\u2588\u2588\u2588\u2588\u2588\u258f   | 6.13M/9.91M [00:02<00:01, 3.10MB/s]",
    "\r 66%|\u2588\u2588\u2588\u2588\u2588\u2588\u258c   | 6.52M/9.91M [00:02<00:01, 2.67MB/s]",
    "\r 69%|\u2588\u2588\u2588\u2588\u2588\u2588\u2589   | 6.85M/9.91M [00:02<00:01, 2.10MB/s]",
    "\r 75%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u258c  | 7.47M/9.91M [00:02<00:00, 2.74MB/s]",
    "\r 79%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u258a  | 7.80M/9.91M [00:03<00:00, 2.54MB/s]",
    "\r 82%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u258f | 8.09M/9.91M [00:03<00:00, 2.35MB/s]",
    "\r 84%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u258d | 8.36M/9.91M [00:03<00:00, 2.37MB/s]",
    "\r 87%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u258b | 8.62M/9.91M [00:03<00:00, 2.39MB/s]",
    "\r 90%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2589 | 8.91M/9.91M [00:03<00:00, 2.20MB/s]",
    "\r 93%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u258e| 9.21M/9.91M [00:03<00:00, 2.34MB/s]",
    "\r 96%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u258c| 9.54M/9.91M [00:03<00:00, 2.38MB/s]",
    "\r100%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2589| 9.86M/9.91M [00:04<00:00, 2.43MB/s]",
    "\r100%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588| 9.91M/9.91M [00:04<00:00, 2.46MB/s]",
    "\n",
    "\r  0%|          | 0.00/28.9k [00:00<?, ?B/s]",
    "\r100%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588| 28.9k/28.9k [00:00<00:00, 268kB/s]",
    "\r100%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588| 28.9k/28.9k [00:00<00:00, 266kB/s]",
    "\n",
    "\r  0%|          | 0.00/1.65M [00:00<?, ?B/s]",
    "\r  2%|\u258f         | 32.8k/1.65M [00:00<00:04, 324kB/s]",
    "\r  6%|\u258c         | 98.3k/1.65M [00:00<00:03, 493kB/s]",
    "\r 12%|\u2588\u258f        | 197k/1.65M [00:00<00:02, 507kB/s] ",
    "\r 24%|\u2588\u2588\u258d       | 393k/1.65M [00:00<00:01, 890kB/s]",
    "\r 50%|\u2588\u2588\u2588\u2588\u2589     | 819k/1.65M [00:00<00:00, 1.74MB/s]",
    "\r 91%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u258f| 1.51M/1.65M [00:00<00:00, 2.95MB/s]",
    "\r100%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588| 1.65M/1.65M [00:00<00:00, 2.09MB/s]",
    "\n",
    "\r  0%|          | 0.00/4.54k [00:00<?, ?B/s]",
    "\r100%|\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588| 4.54k/4.54k [00:00<00:00, 5.32MB/s]",
    "\n",
    "pool: (12000, 784) / torch.int64\ntest: (1000, 784) / torch.int64; classes: 10\n"
   ]
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-32-model\"></a>\n\n### 3.2 Model\n\nThe package supplies `GradientEmbeddingMLP`, a two-affine-layer MLP with hidden width `cfg[\"hidden_dim\"]`. The paper evaluates MLP, ResNet-18, and VGG-11 conditions; this bundled MLP preserves the essential penultimate-layer hook and multiclass output, but does not reproduce those architecture results. Its contract forward input is float32 `(B, D)` and output is float32 `(B, K)`.",
   "outputs": []
  },
  {
   "type": "code",
   "source": "model = build_model(\n    input_dim=input_dim, n_classes=n_classes, hidden_dim=cfg[\"hidden_dim\"]\n)\nprint(model)",
   "outputs": [
    "GradientEmbeddingMLP(\n  (encoder): Sequential(\n    (0): Linear(in_features=784, out_features=256, bias=True)\n    (1): ReLU()\n  )\n  (classifier): Linear(in_features=256, out_features=10, bias=True)\n)\n"
   ]
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-33-training\"></a>\n\n### 3.3 Training\n\nEach checkpoint uses Adam and cross-entropy, then retrains a **fresh** model after labels are acquired (**Algorithm 1, Section 4**). Training is performed in \u00a73.4 and \u00a75.1, so the checkpoint model always corresponds to the displayed labeled count.",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-34-bootstrap-labeled-set\"></a>\n\n### 3.4 Bootstrap labeled set\n\nBADGE starts from uniformly sampled labels, trains a warmup classifier, and uses that fixed snapshot for the component demonstrations below (**Algorithm 1, Section 3**). This is random initialization; BADGE has no separate method-specific core-set bootstrap.",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<!-- derived-block: begin {\"kind\": \"implementation_note\", \"spec\": {\"element_ids\": [\"eq-cross-entropy\"], \"file\": \"method/training.py\", \"qualname\": \"train_from_scratch\"}} -->\n**How this is implemented:** [`train_from_scratch`](method/training.py) (`method/training.py:22`) implements [Cross-entropy training loss](METHOD.md#eq-cross-entropy).\n\n<details>\n<summary>Source of <code>train_from_scratch</code> (37 lines)</summary>\n\n**Source: `train_from_scratch` \u2014 method/training.py:22**\n\n```python\ndef train_from_scratch(\n    model: GradientEmbeddingMLP,\n    x_train: torch.Tensor,\n    y_train: torch.Tensor,\n    *,\n    learning_rate: float = 1e-3,\n    max_epochs: int = 50,\n    train_until_accuracy: float | None = 0.99,\n    seed: int = 0,\n) -> GradientEmbeddingMLP:\n    \"\"\"Train this freshly constructed classifier on the current labeled set.\"\"\"\n    torch.manual_seed(seed)\n    if torch.cuda.is_available():\n        torch.cuda.manual_seed_all(seed)\n    optimizer = torch.optim.Adam(model.parameters(), lr=learning_rate)\n    loss_fn = nn.CrossEntropyLoss()\n\n    # Full-batch gradient descent: the entire labeled set is one batch per epoch.\n    # Fine for smoke-sized labeled sets (\u2264 ~1k examples). At paper-scale labeled\n    # sets with the paper's full architecture, wrap (x_train, y_train) in a\n    # DataLoader and step per mini-batch instead.\n    model.train()\n    for _ in range(max_epochs):\n        optimizer.zero_grad()\n        logits = model(x_train)\n        loss = loss_fn(logits, y_train)\n        # paper-element: eq-cross-entropy\n        loss.backward()\n        optimizer.step()\n        if train_until_accuracy is not None:\n            model.eval()\n            with torch.no_grad():\n                accuracy = (model(x_train).argmax(dim=1) == y_train).float().mean().item()\n            model.train()\n            if accuracy >= train_until_accuracy:\n                break\n    return model\n```\n\n</details>\n<!-- derived-block: end -->",
   "outputs": []
  },
  {
   "type": "code",
   "source": "bootstrap_rng = np.random.default_rng(SEED)\nbootstrap_labeled_idx = np.sort(\n    bootstrap_rng.choice(len(x_pool), size=cfg[\"initial_labeled\"], replace=False)\n)\nwarmup_model = build_model(\n    input_dim=input_dim, n_classes=n_classes, hidden_dim=cfg[\"hidden_dim\"]\n)\nwarmup_model = train_from_scratch(\n    warmup_model,\n    x_pool[bootstrap_labeled_idx],\n    y_pool[bootstrap_labeled_idx],\n    learning_rate=cfg[\"learning_rate\"],\n    max_epochs=cfg[\"max_epochs\"],\n    train_until_accuracy=cfg[\"train_until_accuracy\"],\n    seed=SEED,\n)\nwarmup_model.eval()\nwith torch.no_grad():\n    warmup_train_accuracy = (\n        warmup_model(x_pool[bootstrap_labeled_idx]).argmax(dim=1)\n        == y_pool[bootstrap_labeled_idx]\n    ).float().mean().item()\n    warmup_train_loss = F.cross_entropy(\n        warmup_model(x_pool[bootstrap_labeled_idx]), y_pool[bootstrap_labeled_idx]\n    ).item()\nprint(\n    f\"warmup training loss: {warmup_train_loss:.3f}; \"\n    f\"accuracy: {warmup_train_accuracy:.3f}\"\n)",
   "outputs": [
    "warmup training loss: 0.264; accuracy: 0.990\n"
   ]
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-4-the-badge-batch-active-learning-by-diverse-gradient-embeddings-method\"></a>\n\n## 4. The BADGE: Batch Active Learning by Diverse Gradient Embeddings method \u2b50\n\nThis is the paper's contribution: predicted-label gradient embeddings followed by seeded k-MEANS++ sampling (**Algorithm 1, Section 3**). The demo preserves both core elements; it does not substitute scalar uncertainty scores or a different batch sampler.",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-41-intuition\"></a>\n\n### 4.1 Intuition\n\nSelecting only uncertain points can make a batch redundant, while selecting only diverse points can ignore likely model updates. BADGE uses the predicted label to form a last-layer gradient: its magnitude reflects uncertainty and its direction includes the penultimate representation. k-MEANS++ then favors separated high-impact embeddings without a hand-tuned trade-off (**Section 3**, **Algorithm 1**).",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-42-hallucinated-gradient-embeddings\"></a>\n\n### 4.2 Hallucinated gradient embeddings \u2b50\n\n`compute_gradient_embeddings` uses the model prediction as the hypothetical label and returns one flattened final-layer gradient per candidate (**Algorithm 1, Section 3**). For class `i`, it computes $(p_i - \\mathbb{1}\\{\\hat y=i\\})z(x;V)$, so the implementation uses the actual penultimate activation rather than logits or input features (**Eq. 1, Section 3**).",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<!-- derived-block: begin {\"kind\": \"implementation_note\", \"spec\": {\"element_ids\": [\"eq-gradient-embedding\", \"eq-softmax-cross-entropy\"], \"file\": \"method/method.py\", \"qualname\": \"compute_gradient_embeddings\"}} -->\n**How this is implemented:** [`compute_gradient_embeddings`](method/method.py) (`method/method.py:20`) implements [BADGE gradient embedding](METHOD.md#eq-gradient-embedding), [Softmax cross-entropy at the final layer](METHOD.md#eq-softmax-cross-entropy).\n\n<details>\n<summary>Source of <code>compute_gradient_embeddings</code> (39 lines)</summary>\n\n**Source: `compute_gradient_embeddings` \u2014 method/method.py:20**\n\n```python\ndef compute_gradient_embeddings(model, x_unlabeled: Tensor) -> Tensor:\n    \"\"\"Construct BADGE hallucinated output-layer gradients (Eq. 1, Section 3).\n\n    Args:\n        model: Multiclass classifier exposing ``forward_with_embedding``.\n        x_unlabeled: Candidate inputs in their original pool order.\n\n    Returns:\n        A ``(n_candidates, n_classes * embedding_dim)`` gradient tensor.\n    \"\"\"\n    # paper-element: alg-gradient-embedding\n    # paper-element: eq-gradient-embedding\n    # essential: Penultimate-layer embedding hook\n    # essential: Multiclass output layer\n    was_training = model.training\n    model.eval()\n    try:\n        with torch.no_grad():\n            logits, embedding = model.forward_with_embedding(x_unlabeled)\n            if logits.ndim != 2 or embedding.ndim != 2:\n                raise ValueError(\n                    \"forward_with_embedding must return rank-2 logits and \"\n                    \"penultimate embeddings\"\n                )\n            if logits.shape[0] != embedding.shape[0]:\n                raise ValueError(\"logits and embeddings must have the same batch size\")\n\n            # paper-element: eq-classifier-prediction\n            predicted_labels = logits.argmax(dim=1)\n            # paper-element: eq-softmax-cross-entropy\n            probabilities = F.softmax(logits, dim=1)\n            # paper-element: eq-softmax-gradient-block\n            residuals = probabilities - F.one_hot(\n                predicted_labels, num_classes=logits.shape[1]\n            ).to(dtype=probabilities.dtype)\n            # Each class block is (p_i - 1{y_hat=i}) z(x; V).\n            return (residuals.unsqueeze(-1) * embedding.unsqueeze(1)).flatten(start_dim=1)\n    finally:\n        model.train(was_training)\n```\n\n</details>\n<!-- derived-block: end -->",
   "outputs": []
  },
  {
   "type": "code",
   "source": "warmup_model.eval()\ndemo_candidates = x_pool[:cfg[\"batch_size\"]]\ngradient_embeddings = compute_gradient_embeddings(warmup_model, demo_candidates)\ngradient_norms = gradient_embeddings.norm(dim=1)\nprint(\"gradient embedding shape:\", tuple(gradient_embeddings.shape))\nprint(\"mean gradient norm:\", float(gradient_norms.mean().item()))\nplt.figure(figsize=(7, 3))\nplt.hist(gradient_norms.detach().numpy(), bins=20)\nplt.xlabel(\"gradient embedding norm\")\nplt.ylabel(\"candidate count\")\nplt.title(\"BADGE predicted-label gradient magnitudes\")\nplt.show()",
   "outputs": [
    "gradient embedding shape: (100, 2560)\nmean gradient norm: 4.095581531524658\n",
    "<Figure size 700x300 with 1 Axes>"
   ]
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-43-k-means-gradient-batch-seeding\"></a>\n\n### 4.3 k-MEANS++ gradient-batch seeding\n\n`kmeans_plus_plus_seeding` first chooses one gradient embedding uniformly, then samples each later center in proportion to its squared distance from the nearest selected center (**Appendix A, Algorithm 2**). This incremental nearest-distance update makes selections diverse in BADGE's gradient-embedding space (**Section 3**, **Appendix A, Algorithm 2**).",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<!-- derived-block: begin {\"kind\": \"implementation_note\", \"spec\": {\"element_ids\": [\"alg-kmeanspp-seeding\", \"eq-kmeanspp-distance\", \"eq-kmeanspp-probability\"], \"file\": \"method/method.py\", \"qualname\": \"kmeans_plus_plus_seeding\"}} -->\n**How this is implemented:** [`kmeans_plus_plus_seeding`](method/method.py) (`method/method.py:61`) implements [k-MEANS++ seeding over gradient embeddings](METHOD.md#alg-kmeanspp-seeding), [Nearest-center distance](METHOD.md#eq-kmeanspp-distance), [k-MEANS++ sampling probability](METHOD.md#eq-kmeanspp-probability).\n\n<details>\n<summary>Source of <code>kmeans_plus_plus_seeding</code> (55 lines)</summary>\n\n**Source: `kmeans_plus_plus_seeding` \u2014 method/method.py:61**\n\n```python\ndef kmeans_plus_plus_seeding(\n    embeddings: np.ndarray, batch_size: int, rng: np.random.Generator\n) -> List[int]:\n    \"\"\"Sample BADGE batch positions by k-MEANS++ (Appendix A, Algorithm 2).\n\n    Args:\n        embeddings: One gradient embedding per candidate.\n        batch_size: Requested number of unique positions.\n        rng: Local seeded generator for the k-MEANS++ draws.\n\n    Returns:\n        Unique positions into ``embeddings``.\n    \"\"\"\n    # paper-element: alg-kmeanspp-seeding\n    if embeddings.ndim != 2:\n        raise ValueError(\"embeddings must have shape (n_candidates, embedding_dim)\")\n    if batch_size < 0:\n        raise ValueError(\"batch_size must be non-negative\")\n\n    n_candidates = embeddings.shape[0]\n    n_select = min(batch_size, n_candidates)\n    # paper-fidelity: Clamping only accommodates a smoke pool smaller than the\n    # requested batch; at paper scale this is a no-op.\n    if n_select == 0:\n        return []\n\n    selected = [int(rng.integers(n_candidates))]\n    # paper-element: eq-kmeanspp-distance\n    differences = embeddings - embeddings[selected[0]]\n    nearest_squared_distance = np.einsum(\"ij,ij->i\", differences, differences)\n\n    while len(selected) < n_select:\n        selected_mask = np.zeros(n_candidates, dtype=bool)\n        selected_mask[selected] = True\n        weights = nearest_squared_distance.copy()\n        weights[selected_mask] = 0.0\n        total_weight = float(weights.sum())\n\n        # paper-element: eq-kmeanspp-probability\n        if total_weight > 0.0 and np.isfinite(total_weight):\n            next_index = int(rng.choice(n_candidates, p=weights / total_weight))\n        else:\n            # Equal embeddings make Algorithm 2's all-zero distribution\n            # undefined; sample uniformly from the still-unselected indices.\n            remaining = np.flatnonzero(~selected_mask)\n            next_index = int(remaining[rng.integers(len(remaining))])\n\n        selected.append(next_index)\n        differences = embeddings - embeddings[next_index]\n        new_squared_distance = np.einsum(\"ij,ij->i\", differences, differences)\n        nearest_squared_distance = np.minimum(\n            nearest_squared_distance, new_squared_distance\n        )\n\n    return selected\n```\n\n</details>\n<!-- derived-block: end -->",
   "outputs": []
  },
  {
   "type": "code",
   "source": "demo_embedding_array = gradient_embeddings.detach().numpy()\ndemo_rng = np.random.default_rng(SEED)\ndemo_selected_positions = kmeans_plus_plus_seeding(\n    demo_embedding_array, cfg[\"batch_size\"], demo_rng\n)\nprint(f\"selected {len(demo_selected_positions)} unique positions\")\nprint(\"first ten positions:\", demo_selected_positions[:10])",
   "outputs": [
    "selected 100 unique positions\nfirst ten positions: [8, 46, 86, 75, 9, 94, 77, 79, 11, 48]\n"
   ]
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-44-putting-it-together\"></a>\n\n### 4.4 Putting it together\n\n`select_batch(model, x_unlabeled, batch_size, seed)` composes the two helpers: it computes predicted-label gradient embeddings for the exact candidate tensor, then performs seeded k-MEANS++ and returns positions into that same tensor (**Algorithm 1**, **Section 3**).\n\n```python\npositions = select_batch(model, x_unlabeled, batch_size, seed)\n```",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-5-running-active-learning-end-to-end\"></a>\n\n## 5. Running active learning end-to-end\n\nThe tutorial continues from the bootstrap state. It evaluates the initial model once, then performs one BADGE acquisition, label merge, fresh retraining, and evaluation for each acquisition round (**Algorithm 1, Section 3**). Each printed round metric is test accuracy, the fraction of correct predicted test labels.",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-51-the-acquisition-loop\"></a>\n\n### 5.1 The acquisition loop\n\nThe loop maps pool-relative positions returned by `select_batch` back through `unlabeled_idx`. It rebuilds the model after every merge, so no checkpoint warm-starts a later round (**Algorithm 1, Section 4**).",
   "outputs": []
  },
  {
   "type": "markdown",
   "source": "<!-- derived-block: begin {\"kind\": \"implementation_note\", \"spec\": {\"element_ids\": [\"alg-badge\", \"concept-diverse-uncertain-batches\", \"concept-pool-based-active-learning\"], \"file\": \"method/method.py\", \"qualname\": \"select_batch\"}} -->\n**How this is implemented:** [`select_batch`](method/method.py) (`method/method.py:118`) implements [BADGE batch active learning](METHOD.md#alg-badge), [Joint diversity and uncertainty acquisition](METHOD.md#concept-diverse-uncertain-batches), [Pool-based active learning setting](METHOD.md#concept-pool-based-active-learning).\n\n<details>\n<summary>Source of <code>select_batch</code> (22 lines)</summary>\n\n**Source: `select_batch` \u2014 method/method.py:118**\n\n```python\ndef select_batch(model, x_unlabeled, batch_size, seed) -> List[int]:\n    \"\"\"Select a diverse uncertain BADGE batch (Algorithm 1, Section 3).\n\n    Args:\n        model: Trained multiclass classifier for this acquisition round.\n        x_unlabeled: Candidate pool whose positions are returned.\n        batch_size: Requested number of candidates.\n        seed: Per-round seed for local k-MEANS++ randomness.\n\n    Returns:\n        Unique candidate positions in the input pool.\n    \"\"\"\n    # paper-element: alg-badge\n    # paper-element: concept-diverse-uncertain-batches\n    # paper-element: concept-pool-based-active-learning\n    if x_unlabeled.shape[0] == 0 or batch_size <= 0:\n        return []\n\n    gradient_embeddings = compute_gradient_embeddings(model, x_unlabeled)\n    embedding_array = gradient_embeddings.detach().cpu().numpy()\n    rng = np.random.default_rng(seed)\n    return kmeans_plus_plus_seeding(embedding_array, batch_size, rng)\n```\n\n</details>\n<!-- derived-block: end -->",
   "outputs": []
  },
  {
   "type": "code",
   "source": "def evaluate(model, x, y):\n    model.eval()\n    with torch.no_grad():\n        return (model(x).argmax(dim=1) == y).float().mean().item()\n\n\ndef training_loss(model, x, y):\n    model.eval()\n    with torch.no_grad():\n        return F.cross_entropy(model(x), y).item()\n\n\nlabeled_idx = bootstrap_labeled_idx.copy()\nunlabeled_idx = np.setdiff1d(np.arange(len(x_pool)), labeled_idx)\nlearning_curve = []\n\ninitial_model = build_model(\n    input_dim=input_dim, n_classes=n_classes, hidden_dim=cfg[\"hidden_dim\"]\n)\ninitial_model = train_from_scratch(\n    initial_model,\n    x_pool[labeled_idx],\n    y_pool[labeled_idx],\n    learning_rate=cfg[\"learning_rate\"],\n    max_epochs=cfg[\"max_epochs\"],\n    train_until_accuracy=cfg[\"train_until_accuracy\"],\n    seed=SEED,\n)\ninitial_accuracy = evaluate(initial_model, x_test, y_test)\ninitial_loss = training_loss(initial_model, x_pool[labeled_idx], y_pool[labeled_idx])\nlearning_curve.append((len(labeled_idx), initial_accuracy))\nprint(\n    f\"round 0: labels={len(labeled_idx)}, training loss={initial_loss:.3f}, \"\n    f\"test accuracy={initial_accuracy:.3f}\"\n)\n\ncurrent_model = initial_model\nfor round_index in range(cfg[\"num_rounds\"]):\n    current_model.eval()\n    positions = select_batch(\n        model=current_model,\n        x_unlabeled=x_pool[unlabeled_idx],\n        batch_size=cfg[\"batch_size\"],\n        seed=SEED + round_index,\n    )\n    chosen = unlabeled_idx[np.asarray(positions, dtype=int)]\n    labeled_idx = np.union1d(labeled_idx, chosen)\n    unlabeled_idx = np.setdiff1d(unlabeled_idx, chosen)\n\n    current_model = build_model(\n        input_dim=input_dim, n_classes=n_classes, hidden_dim=cfg[\"hidden_dim\"]\n    )\n    current_model = train_from_scratch(\n        current_model,\n        x_pool[labeled_idx],\n        y_pool[labeled_idx],\n        learning_rate=cfg[\"learning_rate\"],\n        max_epochs=cfg[\"max_epochs\"],\n        train_until_accuracy=cfg[\"train_until_accuracy\"],\n        seed=SEED + round_index + 1,\n    )\n    round_accuracy = evaluate(current_model, x_test, y_test)\n    round_loss = training_loss(current_model, x_pool[labeled_idx], y_pool[labeled_idx])\n    learning_curve.append((len(labeled_idx), round_accuracy))\n    print(\n        f\"round {round_index + 1}: labels={len(labeled_idx)}, \"\n        f\"selected={len(chosen)}, training loss={round_loss:.3f}, \"\n        f\"test accuracy={round_accuracy:.3f}\"\n    )",
   "outputs": [
    "round 0: labels=100, training loss=0.264, test accuracy=0.731\n",
    "round 1: labels=200, selected=100, training loss=0.179, test accuracy=0.821\n",
    "round 2: labels=300, selected=100, training loss=0.197, test accuracy=0.843\n",
    "round 3: labels=400, selected=100, training loss=0.169, test accuracy=0.852\n",
    "round 4: labels=500, selected=100, training loss=0.214, test accuracy=0.873\n",
    "round 5: labels=600, selected=100, training loss=0.257, test accuracy=0.876\n"
   ]
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-52-learning-curve\"></a>\n\n### 5.2 Learning curve\n\nThis is one BADGE run on one smoke-sized MNIST condition, not an estimate of the paper's multi-run, multi-condition results (**Section 4**).",
   "outputs": []
  },
  {
   "type": "code",
   "source": "labels_acquired, test_accuracies = zip(*learning_curve)\nplt.figure(figsize=(7, 4))\nplt.plot(labels_acquired, test_accuracies, marker=\"o\", label=\"BADGE\")\nplt.xlabel(\"total labeled examples\")\nplt.ylabel(\"test accuracy\")\nplt.title(\"BADGE on smoke-sized MNIST (single seed)\")\nplt.ylim(0.0, 1.0)\nplt.grid(True, alpha=0.3)\nplt.legend()\nplt.show()",
   "outputs": [
    "<Figure size 700x400 with 1 Axes>"
   ]
  },
  {
   "type": "markdown",
   "source": "<a id=\"sec-6-use-your-own-data\"></a>\n\n## 6. Use your own data\n\n**Option A:** pass a `.pt` file or directory to `load_data(path=...)`. A `.pt` file stores `x_pool`, `y_pool`, `x_test`, and `y_test`; features are float tensors and labels are long tensors.\n\n**Option B:** place data in `method/example_data/`. The loader accepts the same four-key `.json` structure, or paired `pool.csv` (or `train.csv`) and `test.csv` files with float features followed by an integer label in the final column.\n\nInputs must be flattened 2D `(N, input_dim)` tensors for the bundled MLP. For image-shaped inputs, replace the architecture with a compatible CNN that returns raw multiclass logits and the real penultimate activation through `forward_with_embedding`.",
   "outputs": []
  }
 ],
 "halt_example": {
  "stage": "stage_1",
  "reason": "decomposer dispatch failed: dispatch produced an assistant error: {\"name\": \"APIError\", \"data\": {\"message\": \"You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://ai.google.dev/gemini-api/docs/rate-limits. To monitor your current usage, head to: https://ai.dev/rate-limit. \\n* Quota exceeded",
  "halt_class": "transport_failure"
 },
 "tests": [
  "test_alg_badge.py",
  "test_alg_gradient_embedding.py",
  "test_alg_kmeanspp_seeding.py",
  "test_concept_diverse_uncertain_batches.py",
  "test_concept_pool_based_active_learning.py",
  "test_eq_classifier_prediction.py",
  "test_eq_cross_entropy.py",
  "test_eq_gradient_embedding.py",
  "test_eq_kmeanspp_distance.py",
  "test_eq_kmeanspp_probability.py",
  "test_eq_softmax_cross_entropy.py",
  "test_eq_softmax_gradient_block.py"
 ]
};
