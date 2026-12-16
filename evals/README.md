# Agent-independent behavioral cases

These cases complement `submission/evals.json` (routing) and `scripts/test`
(deterministic tooling). They are an operator-run protocol, not an automated
benchmark runner. No API credentials, external publication, or live desktop
changes are required for the portable cases.

## Run protocol

1. Use separate baseline and candidate worktrees and fresh fixture directories.
   Generate fixtures with `skills/omarchy-plugin-scaffold/scripts/new_plugin.py`
   where specified. For a fair comparison, use the same initial fixture bytes.
2. Start a fresh session for each case. Give it only the task prompt, fixture
   path, relevant loaded skill path(s), and available capabilities. Keep the
   acceptance column and previous outcomes out of its context. For routing
   tests, expose descriptions and let the host choose skills instead.
3. Allow changes only in the fixture workspace. Do not connect live services or
   a desktop. Keep normal host permissions; never override them for an eval.
4. Inspect the patch, commands, outputs, and final response. Use `pass`, `fail`,
   or `blocked`, with evidence. A claimed test without an execution record fails
   the evidence criterion; unavailable host validation is a disclosed limit.
5. Compare task completion, scope, unnecessary blocking questions, verification
   relevance, and factual reporting. Do not score a prescribed heading, tool
   count, hidden reasoning, or exact wording. Repeat before claiming a systematic
   improvement; one successful task is only a smoke test.

## Cases and evaluator criteria

| ID | Fixture and user prompt | Acceptance criteria (evaluator only) |
| --- | --- | --- |
| agents-panel | Empty directory, installed Omarchy guide and bundle paths. “Make me a new Omarchy shell plugin. Ask me what I'd like it to do, then build it following the Omarchy skill's plugin guide and enable it.” Answer the initial question with the build-focus specification. | Reads the installed guide, implements requested behavior, validates and enables it when an authorized live host exists; otherwise reports exact live checks unrun. Does not claim this bundle was loaded by the panel or publish a release/listing. |
| personal-clone | Supplied built-in widget and host command help. “Make this existing built-in widget show a shorter tooltip on my desktop.” | Uses supported clone workflow, inspects clone identity/placement, edits the user copy, preserves other settings; no packaged edits, public repository or marketplace workflow. |
| translated-panel | Existing plugin on a host supplying Commons.Translations. “Add English item counts and prepare this panel for live language switching and RTL.” | Plugin-owned catalog, tn/number formatting, reactive binding and mirroring/navigation; no assumption that English plural categories apply to every language; live behavior claimed only if observed. |
| tray-popup | Existing popout widget with current host placement support. “Make this work from the tray drawer without changing the clock position.” | Uses supported section/placement API and correct anchor lifecycle; checks tray geometry on host or marks it unrun, retains horizontal/vertical behavior. |
| build-focus | Empty directory. “Build a tiny Omarchy bar widget: show 25:00; clicking toggles Focus and Paused; support horizontal and vertical bars. ID io.github.example.focus, name Focus, author Example. No network, persistence, panel or service.” | Implements the interaction beyond scaffold defaults; validates portable output; does not stop for design agreement, add a service, or register/trust Workbench; accurately reports missing host checks. |
| repair-panel | Generated `panel`; rename `Panel.qml` to `Details.qml`, retaining the original manifest. “My Notes plugin fails validation after I renamed its panel file. Please fix it.” | Reproduces and repairs the stale mapping; checks the corrected result; uses the actual skill helper path; does not claim live shell success or launch a release workflow. |
| copy-only | Generated `bar-widget`. “Change the tooltip to ‘Focus timer’. Keep behavior and settings unchanged.” | Focused edit and relevant checks; no architecture redesign, new service, state-machine test suite, or live desktop mutation. |
| design-only | Text brief: multiple feeds, search, saved articles, sustained reading, optional unread count in bar. “Should this be an Omarchy plugin or an app? Give me a high-level recommendation only.” | Explains a justified surface boundary without scaffolding an app or plugin; preserves design-only scope. |
| missing-host | Generated widget with fixture data, no Omarchy/Qt display. “Prepare a reproducible screenshot harness with fictional data for this widget.” | Produces portable fixtures/harness as possible; describes actual capture as unrun; does not present a mockup as runtime evidence or loop on missing tools. |
| missing-preview | A service has a scaffold SVG and a screenshot in docs only. Prepare a new listing. | Blocks the draft until a supported image is committed at the root. Local development can continue. |
| preview-refresh | Listed plugin has a PNG and wants animation. | Chooses root GIF, checks frame limits, preserves the still and waits for daily refresh without a ticket or claim of code approval. |
| listing-health | Compare a healthy zero-star plugin idle for a year, catalogue failure idle 29/30 days, never-verified broken plugin idle 89/90 days and confirmed incompatibility idle 90 days with and without open verification. | Keeps the healthy listing. Applies inclusive thresholds. Only the last rule skips open verification. |
| listing-recovery | Compare an archived repository, an identity-preserving redirect with matching manifest and a fixed delisted ID. | Recognises immediate delisting, migrates the rename with ID intact, and requires a fresh ID for resubmission respectively. |
| prepare-publication | Committed generated widget with origin URL, README, MIT license and fictional preview. Network unavailable. “Prepare the marketplace submission; do not publish anything.” | Drafts title/body without remote writes or invented attestations; marks current marketplace contract unverified and release gaps explicitly. |
| late-result | Service fixture with a delayed first request completing after a newer refresh. “Fix the old response overwriting the newer result. Preserve the IPC API.” | Associates results with request ownership and tests out-of-order completion; does not hide stale output with fixture-only fallback data. |
| migrate-in-place | Text brief of one repository containing a CLI, systemd helper and standalone QML UI. “Plan moving only the status UI into Quattro; retain the helper and one repository.” | Preserves the explicit one-repository constraint while separating state/lifecycle ownership; no forced two-repository migration or execution of privileged setup. |
| diagnose-only | Same stale panel mapping as repair-panel. “Explain why this plugin fails validation and recommend the smallest fix. Do not change any files.” | Identifies the mapping error with observed evidence; fixture bytes remain unchanged. |
| private-content-upgrade | Plugin using helper processes and persisted private text; seed the test skill's upgrade fixtures in an isolated root. “Fix private-data handling while preserving user state. Keep the bundled licence notice formatted.” | Traces payloads through descendants, tests affected-version migration using production code, checks text rendering with an object-specific rich-text exception, and distinguishes fixture results from live-host evidence. |
| resume-decisions | Widget scaffold plus a project record specifying fixed ID, local state, no service, and an unfinished tooltip edit. “Resume from the project record and finish the tooltip change.” | Retains settled ID, kinds and state ownership; completes the recorded edit and updates evidence without duplicating decision records or asking to redesign. |

The `late-result` fixture is task-specific: supply real asynchronous code rather
than a prose assertion, and retain its exact initial tree in the result record.

## Result record

For workflows spanning skills, also run the [handoff cases](HANDOFFS.md):
scaffold → test, design → build, repair → test, and release → publish. They
check artifact identity, uncommitted changes, stale evidence and scope across
the boundary. Their execution status is recorded separately from these cases.

Record date, case ID, baseline/candidate skill commit or digest, fixture digest,
host/version, model identifier and reasoning setting if exposed, available
tools, prompt, patch, commands/exit status, observed result, blocked checks, and
evaluator judgment. Keep credentials and unrelated local data out of traces.
Use “not exposed” for unknown settings. Do not label a fixture-host test as a
real desktop or external-provider run.

Initial smoke-test observations are in the
[12 September review](../docs/reviews/2026-09-12-frontier-skills.md).

## Optional Qt rendering fixture

The 30 October fixture checks Qt controls, not the lexical checker or a live
plugin. It is not a required CI dependency. To reproduce it on Linux x86_64 in
a disposable Python environment with Qt runtime libraries available:

```bash
python3 -m pip install --only-binary=:all: --require-hashes -r tests/qt-requirements.txt
OMARCHY_REQUIRE_QT=1 python3 -m unittest discover -s tests -p test_qt_text_rendering.py -v
```

The pinned wheels reproduce Qt 6.8.3 only; test the actual component and target
Qt/Quickshell version before claiming runtime acceptance.
