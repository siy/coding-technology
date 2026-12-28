# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Scope:** this file tracks the repository and shared assets — tooling, AI skills,
> build scripts, and Pragmatica Core version bumps. Each book now
> versions independently with its own reader-facing changelog: `book/CHANGELOG.md`
> (JBCT) and `book-pfd/CHANGELOG.md` (PFD). See `BOOK-VERSIONING.md`. Pre-existing
> entries below that describe book content are kept as history.

## [Unreleased]

### Added
- **Process Specification page** (`website/content/process-specification.md`, `/method/process-specification/`), linked from the front page, the method page and the PFD page.
- **Six articles from dev.to are on the site** (`articles/`: `softwares-industrialization-moment`, `when-types-become-the-business-language`, `the-quiet-consensus`, `less-language-more-business`, `the-di-confusion`, `lets-get-practical`), text unchanged, links between them kept on the site. `/articles/earlier/` lists 53 more from dev.to and three from Medium by year.

### Changed
- **Zone-based naming credits Derrick Brandt's article** (`website/content/glossary.md`, `ai-tools/agents/jbct-reviewer.md`, `ai-tools/skills/jbct/reference/naming-structure-testing.md`): the glossary entry *Three-Zone Framework* and the reviewer's zone check gain the credit. In the `jbct` skill it now arrives through the synced `zone-verbs` block, and the hand-written copy above the block is removed.
- **`jbct-designer` agent and `aether-coder` skill refreshed against the books** (`ai-tools/agents/jbct-designer.md`, `ai-tools/skills/aether-coder/`). Designer: typed errors as data-carrying records with a `FACTORY` plus one `General` enum, a translated failure carries its origin, `Promise.all` accumulates and `all()` is preferred over `allOrCancel()`, `Result.allOf`/`Promise.allOf` semantics, the Entry/Domain/Infrastructure zones, the 2-5 step Sequencer limit, step interfaces nested in the use case, the recovery triple, the four return kinds, stage records, the four use-case test facts, naming rules, a Startup section that loads the skill index, `model: opus`. Aether skill: slice-to-slice calls are round-robin and sent once; config sources are operator change, node `aether.toml`, slice jar defaults; snake_case stream keys; stream storage is ring plus write-ahead log plus sealed segments; at-least-once delivery per consumer group stated with its attempts; durable topics; HTTP status globs match Cause type names, never enum constants; Forge has a REST API, no dashboard; current `artifacts push` / `blueprints deploy` / canary CLI forms; `[notification]` backend tables; idempotency checklist line; new `resources/interceptors.md`; example slices use business names.
- **Legacy pages `jbct-coder.html` and `jbct-reviewer.html` retired** (`website/build.js`): the old-site root pages are no longer built; `/jbct-coder.html`, `/jbct-coder`, `/jbct-reviewer.html` and `/jbct-reviewer` redirect to the agent definitions in the repository. The root `jbct-coder.md` and `jbct-reviewer.md` symlinks stay, because the README install command uses them.
- **`jbct` skill and `jbct-coder` agent load gradually** (`ai-tools/skills/jbct/SKILL.md`, `ai-tools/skills/jbct/reference/`, `ai-tools/agents/jbct-coder.md`, `ai-tools/agents/jbct-reviewer.md`): `SKILL.md` (58,566 bytes) is now a 6 KB index whose load map names the file each task needs; its body moved verbatim into five `reference/` files, grouped by task, so two section runs changed order: the typed-error sections (old 834-911) follow recovery in `errors-and-api.md`, and "When to Use Specialized Subagents" joins `source-and-tooling.md`. The `jbct-coder` rule body (agent lines 95-617) moved verbatim into `reference/coder-rules.md` and `reference/coder-api-patterns.md`; the agent definition drops from 35,425 to about 10 KB and its Startup section loads the index plus what the task needs. Every file stays under 24 KiB, so a subagent can read it whole. No-loss check: every non-blank line of the old `SKILL.md` and agent occurs in a new file, except the pointer lines rewritten for the new layout and the "Detailed Resources" link list, whose entries are rows of the load map. `sync-book-blocks.py` targets and seven `pragmatica-version.json` tripwire anchors follow the moved text.
- **`MANAGEMENT_PERSPECTIVE.md` no longer presents Aether Ember as an adoption path** (`:316`, `:377`): Ember is a development tool for the dev loop and tests, not a runtime that runs beside an existing application in production (owner ruling 2026-11-06). The strangler-fig sentence keeps its steps without the Ember start. The legacy-wrap sentence no longer claims "fault tolerance immediately": it names what the wrap provides (typed failures at the boundary; retry and circuit breaking declared per method as interceptors, since the runtime does not retry a slice call by default) and the condition, which is that the operation tolerates repetition. Version 2.0.1 -> 2.0.2.
- **Pragmatica `depends_on` 1.0.0-rc3 -> 1.0.0-rc4** (`ai-tools/pragmatica-version.json`) — Central published rc4 on 2026-10-18 and the scheduled upstream-pin check had failed since. `known_versions` gains rc4 (39 entries, re-read 2026-10-21). Coordinates moved in `README.md`, `examples/`, `training/pom.xml`, `ai-tools/README.md`, the `jbct` skill, `jbct-reviewer`, the course and `website/content/aether.md` (release date 2026-10-17). `verified_against` is untouched. The three `field_assignment` tripwires on the wrapped-cause sentences fired as designed; both claims were re-read at `v1.0.0-rc4` before re-dating, and the entries record the re-read and stay armed. `website/data/jbct-rules.json` regenerated at `v1.0.0-rc4` (the rc3 regeneration was byte-identical first, as a control): 72 -> 73 rules, adding `JBCT-EX-03` (`catch` outside a marked JDK boundary), linked to *Error Handling*, "Adapter Exceptions: The Boundary". The rule count on the JBCT and tools pages is now 73. The two course blurbs whose chapters changed were re-asserted and re-stamped.

### Fixed
- **Aether scaling described as it works today** (`articles/aether-let-java-be-java.md` and `articles/fail-safe-legacy.md`, each with a dated correction, their copies in `articles/jbct-aether-series/`, `MANAGEMENT_PERSPECTIVE.md` 2.0.3 -> 2.0.4): predictive scaling (TTM) was removed in pragmatica #2695 and is no longer claimed. The reactive scaler's signals, interval and thresholds are restated from the `release-1.0.0-rc6` source: active invocations and p95 latency per slice, every 5 seconds, no CPU trigger, a high error rate blocks scaling. Node count is not changed by load.
- **README factory name** (`README.md`): `CreateUserRequest.request` -> `createUserRequest`, the book's naming rule.
- **Leaf checklist in the pattern-based code review article asks what two reviewers can check** (`articles/pattern-based-code-review-article-v2.md`): "can you name a step inside it?" replaces the "one thing" question, and the size question is removed. Dated correction in the text, after a reader's comment.
- **Aether rollouts described as they work today outside the book too** (`articles/aether-let-java-be-java.md` with a dated correction, its copy in `articles/jbct-aether-series/`, the `aether-coder` skill's `deployment/deploy-and-scale.md`, `MANAGEMENT_PERSPECTIVE.md` 2.0.2 -> 2.0.3): old and new version run side by side, no traffic split, no health gates; a plain deploy takes changed slices down. The skill tells the agent not to generate the options that have no effect.
- **The site build fails when a source of a closed kind is neither published nor explicitly excluded** (`website/build.js`): the build printed `WARN` and carried on, and several other paths dropped content without any message, so a wrong path or a malformed line shipped a placeholder or an absent page under a green build. Two mechanisms now close the class. (1) `verifyClosure()` runs near the end of the build and compares what the filesystem offers with a ledger of what was emitted: every `articles/*.md` is registered in `LANDING_PAGES` or named in `ARTICLE_EXCLUDED` with a reason (12 are, and a stale or already-published entry fails too); every `website/content/*.md` is a `LANDING_PAGES` source or named in `CONTENT_EXCLUDED` (empty today); every top-level `*.md` in `book/`, `book-pfd/` and `book-arch/` is a spine entry, published, or named in `BOOK_SOURCE_EXCLUDED` with a reason (10 are: `CHANGELOG.md` in each of the three books, the pre-spine `chapter-summaries.md`, `diagrams.md` and `index.md` in `book/`, and four working records there); every markdown bullet that carries a link in each book's `root.md` (`-`, `*`, `+` or numbered, any indent) is counted independently of the spine regex and must be a lesson with a page on disk or a named non-lesson entry (a malformed line such as `(brownfield.md )` used to drop the lesson, 86 pages instead of 87, and a `* [` line used to be ignored); every file under `website/course/<course>/` must belong to a published lesson; every `website/next-step` entry is shipped or named in `NEXT_STEP_EXCLUDED` (tests, `package.json`, `corpus/`). Anything else fails the build with the list. (2) Required content is checked where the page is built: a course layer with no `## blurb` throws (it was parsed as `{}` and the lesson published without a summary), and a landing page with no H1 throws. Local throws stay where they give a better message than the closure list: a missing landing-page source (`landing page /<out>: source <src> not found`; it published a "Content pending." placeholder), a lesson chapter or TOC course layer (was skipped or rendered without a blurb), a legacy root page, `website/image`, `website/next-step` and its corpus, and a book-internal `.md` link that maps to no lesson or appendix (was left as a dead href). The lesson-layer existence guard is removed (the TOC build reads the same file first, so it could not fire), as are the unused `fallbackTitle` fields. No page reached any of these paths on `main`: 87 pages checked and 87 HTML files byte-identical before and after. The closed kinds are exactly those six sources plus the recorded outputs; the build prints them, and also what it does not check: `*.md` at the repository root outside `LEGACY_PAGES`, `book-aether/` (the build does not read it), non-`.md` files in the book directories, and subdirectories or non-lowercase `.md` names inside the closed directories (the build reads none of them). A local build now fails on an untracked `articles/*.md`, `website/content/*.md` or book chapter until it is registered, excluded or deleted. The unused `.placeholder-note` rule is removed from `website/styles/style.css`.

### Removed
- **Internal skills and the generic agent from `ai-tools/`** (`skills/release`, `skills/fix-all`, `skills/read-point-planning`, `agents/code-reviewer.md`) — `jbct init`/`jbct update` copy all of `ai-tools/` into users' `.claude/`, so this repository's release workflow and other non-JBCT tools landed in their projects. `ai-tools/` now ships only JBCT tools: skills `jbct`, `jbct-review`, `aether-coder`; agents `jbct-coder`, `jbct-designer`, `jbct-reviewer`. The removed files moved to the private record.

### Fixed
- **`jbct-designer` zone names match the book** (`ai-tools/agents/jbct-designer.md`, "Zone-Based Architecture"): Zone A (Entry) / Zone B (Domain) / Zone C (Infrastructure) are now the architectural Three Zones the JBCT book uses: Adapter zone (inbound), Domain zone, Adapter zone (outbound), with databases and APIs as the External zone; `main` and config loading move out of the zones into the outermost config ring (config -> adapter -> use case -> domain), as in D6. Same fix as *Systematic Application* "Zone Placement" in `book/CHANGELOG.md`. The `jbct-coder`, `jbct-designer` and `jbct-reviewer` agents and the synced `recovery-triple` block in `skills/jbct/reference/errors-and-api.md` gain the sentence that a test pins each absorbed failure (*Null Policy & Error Recovery*); `skills/jbct/patterns/iteration.md` (`Result::value`, which does not exist, now `flatMap(Result::stream)`) and `patterns/fork-join.md` (the `Promise.all` DON'T states that the whole fails with accumulated causes) are corrected.
- **No way into the articles section from the site** (`website/templates/{front-door,landing,page}.html`, `website/build.js` `courseNavLinks`, `website/next-step/index.html`) — nothing on the nav or footer linked `/articles/`; the index and its 14 articles linked only to each other. `Articles` is now in the top nav on every page, marked current on article pages.
- **Orphan check missed an unreachable cluster** (`website/build.js` `verifyLinks`) — it required only an inbound link from any page, so the 15 articles pages passed while none was reachable from `index.html`. It now walks the link graph from `index.html` and fails on any page outside it (`UNREACHABLE` when linked only from unreachable pages, `ORPHAN` when unlinked). Probe: with the nav links removed the build fails on exactly those 15 pages; `main`'s check passes the same state.
- **Timeout aspect that never timed out** (`ai-tools/skills/jbct/patterns/aspects.md`) — `withTimeout` raced the operation against a timeout promise with `Promise.any`, which ignores a failing input, so the timeout's failure could never win; it also called a one-argument `Promise.promise(timeout)` that does not exist. Now `operation.timeout(timeout)`. `TimeSpan.seconds(5)` (3 sites, not in core) is `TimeSpan.timeSpan(5).seconds()`.
- **Site glossary said `Promise.all` is fail-fast** (`website/content/glossary.md`, *Aggregation* and *Fail-Fast*) — same correction as the book.
- **`Promise.all` is not fail-fast** (`ai-tools/skills/jbct/SKILL.md`, `skills/jbct/patterns/fork-join.md`, `skills/jbct/fundamentals/four-return-kinds.md`, `ai-tools/agents/jbct-coder.md`, `website/course/jbct/pragmatica-core-essentials.md`, `training/slides/session-2.md`) — the tooling said `Promise.all` fails fast; it waits for every input and accumulates all failures, and `allOrCancel`/`allOfOrCancel` are the fail-fast forms (JBCT [Unreleased]). `fork-join.md` gains a combinator table per carrier (`all`, `allOrCancel`, `allOf`, `allOfOrCancel`, `any` with its lazy and `failureResult` overloads), race vs ordered fallback as separate forms, and the arity 1-15 (was 1-9). The training slide said `Result.all` returns the first failure and cited a `Result.allErrors()` that does not exist in core.
- **JBCT skill examples that did not compile** (`ai-tools/skills/jbct/fundamentals/parse-dont-validate.md`, `use-cases/complete-example.md`, `use-cases/structure.md`, `project-structure/organization.md`, `fundamentals/no-business-exceptions.md`, `ai-tools/sync-book-blocks.py`, `ai-tools/pragmatica-version.json`) — 15 record examples declared a `private` canonical constructor, which is a compile error (`invalid canonical constructor in record`, javac); the skill also claimed `new Email("invalid")` fails to compile, the opposite of the book. Removed, and the skill now states the book's rule: the factory is the only *intended* path, enforced by review. `parse-dont-validate.md` takes its `Email` example and its optional-field rule from the book as two new sync blocks (`pdv-approach`, `optional-fields`), replacing a nested `Option<Result<PhoneNumber>>` with `Result<Option<T>>` via `Verify.ensureOption`. The synced optional-field section carries the book's `(Pragmatica Core 0.9.0+)` availability floor, so the pin inventory gains the matching historical entry for the skill copy. `OrderItems` passed an `Fn1<Cause, Integer>` to a `List` filter (did not compile); now a fixed cause. `Causes.fromMessage` (not in Pragmatica Core) replaced by `Causes.cause`. New and changed snippets compiled and run against core 1.0.0-rc3.
- **Dead "Slice Development Guide" link in article 05** (`articles/jbct-aether-series/05-no-framework-no-pain.md`) — pointed at
  `aether/docs/slice-developers/development-guide.md`, absent on pragmatica `main` and `release-1.0.0-rc4`; now
  `README.md`, matching the other copy (`articles/no-framework-no-pain.md`).

### Added
- **Three tracked articles registered on the site** (`website/build.js` `LANDING_PAGES`, `website/content/articles.md`): `architecture-derived-not-chosen.md` ("How Architecture Emerges"), `less-art-more-engineering-revisited.md` and `revisiting-fluent-builder-pattern.md` were committed for shipping but never published on pragmatica.dev; the source-closure check listed them. Text unchanged. 87 -> 90 pages checked.
- **Read-size gate for skill and agent files** (`ai-tools/check-drift.sh` step 7b): every file under `ai-tools/skills/` and `ai-tools/agents/` must fit the subagent read guard's 24,576-byte limit, above which an unbounded Read is refused. It prints the examined count and fails on an examined-nothing run. `project-structure/organization.md` was 24,391 bytes when it was added.
- **Prefer `all()` over `allOrCancel()`** (`skills/jbct/patterns/fork-join.md`, `skills/jbct/SKILL.md`, `agents/jbct-coder.md`, `agents/jbct-reviewer.md`) — mirrors the JBCT book rule; the reviewer gains a "Fail-fast join without reason" search for `allOrCancel(`/`allOfOrCancel(`.
- **Series glossary entry *Residual*** (`website/content/glossary.md`) — mirrors the PFD 3.0.1 glossary entry
  and links it to *data as residue*, so the two terms are told apart on the site as in the book.
- **JBCT 5.2.0 rule M7 in the tooling** (`ai-tools/skills/jbct/SKILL.md`, `ai-tools/agents/jbct-coder.md` via the `wrapped-terminal-causes` sync block; `ai-tools/agents/jbct-reviewer.md`) — every failure translator (`mapError` mappers, `lift` exception mappers) must carry the failure it translates; wrapper templates do not format `origin`. `skills/jbct/fundamentals/no-business-exceptions.md`: the `DatabaseError.connectionError` mapper returned constants and `getMessage()` text and called the non-existent `UnknownError.of`; rewritten as three `Cause.Wrapped` records. The reviewer gains a "Discarded cause" automated search and a per-wrapper template check. `skills/jbct/fundamentals/parse-dont-validate.md`: the `UserId` example discarded its cause twice and called the non-existent `Causes.forValue`; rewritten against Core 1.0.0-rc3. `Causes.forValue("… {}")` (11 sites in `parse-dont-validate.md` and `use-cases/complete-example.md`) replaced: `forOneValue("… %s")` where the value belongs in the message, a fixed `Causes.cause(...)` for the password rules, which must not echo the password. The reviewer's search row is now runnable (fixed-string) and names the method-reference and `lift`-mapper shapes.
- **JBCT tools and rules pages** (`website/content/jbct-tools.md`, `website/build.js`, `website/data/`, `ai-tools/jbct-rules.py`) — `/java/jbct/tools/` documents the `jbct` CLI and `jbct-maven-plugin` at the declared Pragmatica version (1.0.0-rc3): install, commands, exit codes as the rc3 source implements them (`lint` exits 2 on any ERROR finding while `check` exits 1), Maven goals and properties, `jbct.toml`, suppression. `/java/jbct/rules/` lists all 72 lint rules with default severity, scoring category, and the course section that explains each; 11 rules have no section that states them and are marked as not covered. Rule data is generated by `ai-tools/jbct-rules.py` from the `v1.0.0-rc3` tag, cross-checking rule classes, `LintConfig.DEFAULT`, `RuleCategoryMapping` and `CstLinter.defaultRules()`; the build fails if the data's tag differs from the declared version or if `website/data/jbct-rule-book-links.json` disagrees with the rule set, and a `field_assignment` entry puts the data's `source` literal under `depends_on`, so `pragmatica-pins.py` flags it when the declared version moves. The generator is interim until pragmatica #1539 (`jbct lint --list-rules`) ships. Linked from `/java/` and `/java/jbct/`; site stays at 89 pages.

- **One derived Pragmatica version declaration, and a pin check that can actually fail** (`ai-tools/pragmatica-version.json`, `ai-tools/pragmatica-pins.py`, `ai-tools/check-drift.sh`, `website/build.js`) — the constant at `check-drift.sh:14` was compared against `grep -rn -E '1\.0\.0-rc[0-9]+' skills agents ../book/*.md | grep -v -F "$V"`, blind four ways, each demonstrated by a positive control before it was replaced (#60). It compared the declaration against **nothing external**, so both sides could be stale together; it searched **three paths**, so `website/`, `README.md`, `training/pom.xml`, `examples/`, `proposals/` and `articles/` were never looked at; its pattern matched only `-rcN`, so a pin mutated to `1.0.1` **inside its own space** left it green; and `grep -v` filters by line, so a line carrying both the pinned version and `1.0.0-rc9` was dropped on the pinned match. The replacement declares the pin once, compares every surface against it, and compares the declaration itself against Maven Central's `<release>` — that last axis has since moved to a scheduled workflow and is no longer part of a PR check; see Changed, below. The space is `git ls-files` minus dated records, and the run prints what it skipped (`600 tracked, 397 scanned, 160 excluded by glob, 3 symlink, 40 undecodable`) rather than asserting its own coverage. Attribution carries the artifact id, because `org.pragmatica-lite:jbct-maven-plugin` is at 0.4.6 on its own release line and comparing it to core's pin would demand a wrong edit forever.
  **No version value was moved, and the disagreements are named rather than hidden.** The repository disagrees with itself and which value is right is an editorial claim, so 22 dated, individually justified inventory entries carry them — printed in full and counted on every run, never silent. They classify as 2 mechanical pins awaiting a ruling, 2 editorial claims a human must re-assert, 15 historical statements that **must not move**, 2 belonging to another artifact and 1 not Pragmatica at all. Issue #60 names three historical lines; there are fifteen, including four `(Pragmatica Core 0.9.0+)` availability floors and a `Performance as of v0.15.1` sentence binding a benchmark to the release it was measured on. The check distinguishes them because it cannot infer them: each entry is anchored to a line substring **and** an occurrence count, so an exception that stops describing its file fails instead of rotting green, and every deferral records the pin it was written against and expires the moment the pin moves. Also found, and outside every previous check's space: `examples/pom.xml:15` pins core at **0.9.0** while `examples/README.md` in the same directory claims `1.0.0-rc1`.
- **A staleness tripwire relating each course lesson blurb to its book chapter** (`ai-tools/blurb-stamps.py`, `ai-tools/check-drift.sh`) — the 47 blurbs under `website/course/{jbct,pfd,architecture-synthesis}/` shadow book chapters and no checker read any of them, so #70 took `book/comparison.md` from 470 lines to 218 while `website/course/jbct/comparison.md` went on describing three deleted sections, with every existing check green (#69). Each blurb now carries `reviewed-at: <chapter blob id>` in front matter; `check-drift.sh` step 7 fails when a chapter's bytes move without the blurb being re-asserted, and `blurb-stamps.py --update <blurb>` is how an author asserts it still holds. The join is filename equality, verified both directions across all 47. The count line (`examined 47 blurb(s) against 3 book(s)`) prints on every run, and an examined-nothing run fails rather than exiting green.
  **Only the failure direction is load-bearing.** `--update` clears the tripwire without reading anything and the check cannot tell the difference, so a current stamp is an unfalsified assertion, not a verified blurb — including the 47 seeded ones, which reviewed nothing. Comparing blurb to chapter by meaning is not available; the mechanism is deliberately weak and should stay weak.
- **Eight more book-owned sync blocks, and a block can now have several destinations** (`ai-tools/sync-book-blocks.py`) — `four-return-shapes`, `return-type-matrix`, `promise-boundary`, `jbct-approach`, `typed-errors`, `wrapped-terminal-causes`, `bare-cause`, `module-promotion`, joining the seven that existed. `dest` accepts a list, so a block the skill and the `jbct-coder` agent both carry is declared once and written to both; the typed-error and return-type blocks go to `skills/jbct/SKILL.md`, `skills/jbct/fundamentals/four-return-kinds.md` and `agents/jbct-coder.md` from one extraction. Verified by mutation: an edit inside a synced block makes `--check` exit 1, and a renamed book heading makes it exit 2.
- **Thirteenth article on the site: "Software's Second Free Lunch"** (`website/build.js`, `website/content/articles.md`, `articles/softwares-second-free-lunch.md`) — renders at `/articles/softwares-second-free-lunch/`, listed first under *The method*; site goes from 87 to 88 pages. Published on dev.to since 2026-07-22 but never added to the site's article system, so its `canonical_url` (now added to the frontmatter, per the pattern the canonical-URL cleanup established) had nowhere to point. Page text synced to the retrieved published version — the only drift was the closing pragmatica.dev mention being a link in the published copy. The dev.to copy still declares no canonical; repointing it at the site edition is a separate dev.to-side action.

- **Pirsch analytics on pragmatica.dev** (`website/templates/*.html`, `website/next-step/index.html`) — one `<script defer>` immediately before `</head>` in the six files that carry one, reaching all 87 built pages. Cookieless, so no consent banner is required. The point is outbound-click tracking: Leanpub gives authors no referrer or source data at all, and the site sends `Referrer-Policy: strict-origin-when-cross-origin`, so Leanpub sees only `https://pragmatica.dev` and never which book page sent the visitor. Outbound clicks are tracked by default with no extra attributes.
  **Maintenance note** *(superseded by the proxy repoint under Changed — the enumeration grep and the data-code sentences below no longer hold)*: there is no shared head partial and `build.js` does no head injection, so the snippet exists as **six independent copies** — centralising it would cost more build machinery than a one-line script tag is worth. `grep -rn pirsch website/` enumerates all six in one command. Run it after any change to the identification code or the script URL: a stale code in one of six templates makes a single page type silently stop recording while the other five keep working, and the dashboard shows plausible data throughout. The identification code is domain-specific — pragmaticalabs.io has a different one and the two must not be crossed.

- **The JBCT worksheet has a web edition** (`website/build.js`) — `book/appendix-d-worksheet.md` renders at `/java/jbct/worksheet/` and is linked from the JBCT course footer, mirroring the PFD and Architecture Synthesis worksheet routes. The slug is registered as a non-lesson so it does not enter the course spine. Site goes from 85 to 86 pages.
- **The articles are published on the site, and the canonical URLs finally resolve** (`website/build.js`, `website/content/articles.md`, `articles/`) — twelve cross-posted articles now render at `/articles/<slug>/` behind an index at `/articles/`, taking the site from 72 to 85 pages. This closes a defect that had been live for months and was invisible to every check: **ten published articles carried a `canonical_url` pointing at a page that did not exist**, and one canonicalised to the site's homepage — returning 200, so nothing ever flagged it, while telling search engines that article *was* the front page. `PUBLISHING_SCHEDULE.md` tracks twelve articles; dev.to has thirty published, which is why eight of the broken ones were invisible. Page text is the **retrieved published version** rather than the local draft, since the two had drifted; a 301 carries article #1's prefix-less legacy canonical to its new home.
- **Two more book-owned sync blocks** (`ai-tools/sync-book-blocks.py`) — `predicate-naming` and `recovery-triple`, joining `zone-verbs`. Both were written into the book first and pulled into the skill by the sync, rather than hand-copied, because every drift incident this repo has had traced to a hand copy.
- **The recovery triple reaches the tooling** (`ai-tools/skills/jbct/SKILL.md`, `agents/jbct-coder.md`, `agents/jbct-reviewer.md`) — the book has carried `## The Recovery Triple: BER, FER, Design-Out` with the instruction *"name the triple for each step that changes state"*, and `ai-tools/` contained **zero** occurrences of it: not `BER`, `FER`, `design-out`, or `compensate`. `.recover(` appeared only as an API example. An agent writing JBCT code had no prompt to state a guarantee for a dropped failure, and the reviewer had no rule to catch its absence. The reviewer gains `### Recovery Checks` (return-kind violation, absorption without justification, untested absorbed path); the coder gains a self-validation item shaped like the inverse-pair rule — *a stated justification is a complete answer; silence is not* — with a guard against inventing retries or outboxes to avoid writing the sentence.
- **A fifth corpus sheet: the Shopify pod-era derivation** (`website/next-step/corpus/shopify.toml`) — transcribed from the pre-registered blind run whose every prediction graded HIT. It turns `sharded` from a unit-tested rule into a reproduced derivation: `BLIND-DERIVATION-SO.md:73` names Shopify as "the sharded value the other runs never touched", and this is now the corpus entry for it. The sheet reproduces the recorded vector on every axis and carries three refusals no other sheet can exercise — **1000+ developers pressing nothing on topology** (F21 at the top of its range, against Discord's four engineers at the bottom), **11 TB/s of read volume stopping at the replicas rung** because the read model has not diverged, and **a contention row at a scope that also carries a partition key**, which must not shard because more sharding cannot help a conflict inside one tenant. Building it surfaced a book-level scope error, below.
- **The sheet's normal form is enforced, and divergence is computed** (`website/next-step/`) — Card 5's one-row-per-unit rule was specified in the book and honoured by convention only. `diverges` and `diverges_on` are now rejected by the entry gate as `UNNORMALIZED`: a sheet that asserts a divergence has done the deriving itself, and the engine was reading a conclusion and calling it a demand. Divergence is computed instead — q7 by comparing each unit's `cadence` against the system-scoped baseline, q9 by comparing typed attributes against it, with two storage shapes on one unit pressing polyglot and a unit differing on two or more attributes pressing per-component. **All four corpus sheets reproduce their recorded derivations with the assertions deleted**, which is the evidence the divergence was always computable from what they already stated. Comparing typed fields also retires the exact-match vocabulary that could not distinguish Companies House's "shape" from profile 3's "data shape" — a distinction that had already caused one misclassification. New: silence is no longer reported as absence, so a sheet where no unit states a cadence reports divergence as *unknowable*.
- **Press rules for `sharded` and `streaming`**, each two-condition and each with its refusals tested: sharded needs write volume past one node **and** a natural partition key (volume without a key is a capacity problem, not an axis move; a partition key never rescues a contention row, which "buys hardware and keeps the melt"); streaming needs the volume that earns a partitioned log **and** a replay-from-position need, at data-class scope. Coverage moves from 7 of 11 pressable ledger values to **9 of 11**.
- **`verify` — the exit gate, Card 6's five arithmetic rules** (`website/next-step/verify.js`) — latency decomposition down the critical path (sequential adds, parallel costs its max), tail composition in series and under fan-out, envelope composition by correlation, availability multiplication with an earned-independence check, and the mechanism bill against Q8's operator count. 25 tests. The refusals are the load-bearing part and are pinned: a floor the sheet did not supply is `UNVERIFIED`, never a default; parallel availability arithmetic is refused outright when deploys, certs, regions or config are shared, and no number is produced; a sheet carrying no verification inputs reports *not attempted* rather than reading as passing. Wired as step 5 of `derive`.
- **`next_step` entry gate and the mechanical half of the derivation, as a browser playground** (`website/next-step/`, served at `/method/architecture-synthesis/next-step/`) — the book's mechanizability claim shipped as software. Dependency-free ES modules parse the answer-sheet TOML subset and run: the entry gate's five disciplines (priced · scoped · decomposed · triaged · surfaced), the null vector, pruning by explicit mandate strike, pressing each axis against the ledger's `provides / via / costs` entries, resolving the pressed vector at the scope the pressure was recorded at, and recovery per effectful operation derived from domain-shape facts (design-out checked first, then inverse, then decay). 83 tests, including tests that pin the *refusals* — a recovery tie is emitted as a judgment point and never decided, no axis moves without a ledger entry justifying it, and prune never infers a strike from prose. Runs entirely client-side.
- **Counterexample issue templates for PFD and JBCT** (`.github/ISSUE_TEMPLATE/`) — the counterexamples page invited reports against all three methods while only Architecture Synthesis had a channel. A PFD report argues about a decomposition and its change drivers; a JBCT report about a rule that makes code worse. Neither has a registered-prediction corpus, so the page says reports there are read and answered rather than graded.
- **`ai-tools/sync-book-blocks.py`** — makes the books the source for enumerable rules the tooling duplicates (import ordering, member ordering, zone verb vocabulary, test naming). Each block names a book section by heading; the script extracts it into the destination between `<!-- book:<id> -->` markers, so those regions are build output rather than hand-copies. `--check` fails CI when a destination is stale (exit 1) or when a book heading was renamed or markers went missing (exit 2) — a renamed heading fails loudly instead of quietly leaving a stale copy.
- **`ai-tools/check-drift.sh`** — drift guard for the AI tooling, wired into CI as `.github/workflows/checks.yml`. Skills are installed away from this repo (`~/.claude/skills`), so a stale reference here becomes an invisible wrong answer there. Checks: references to retired documents, links that do not resolve, links that escape their skill directory (these cannot survive installation — book citations must be `pragmatica.dev` URLs), Pragmatica Core pins that disagree with the declared canonical version, book version headers that disagree with the book's own `CHANGELOG.md`, and divergence between this repo and an installed copy. The install-drift check skips automatically where no `~/.claude` exists, so CI runs the rest.
- **Orphan detection in the site build** — `verifyLinks()` checked that links *resolve*, not that pages are *reachable*, so a page nothing linked to passed silently. It now fails the build, with an explicit allowlist for legacy root pages kept only so previously-published URLs do not 404.

### Removed
- **The `AI-TOOLING.html` site page and its root symlink `AI-TOOLING.md`** — the page had no inbound links on the site and was never audited for currency. `ai-tools/README.md` itself stays, and the README links it directly. `/AI-TOOLING` and `/ai-tooling`, each with and without `.html`, 301 to the `ai-tools/` directory on GitHub.
- **`CLI-TOOLING.md` and `MAVEN-PLUGIN.md`**, and their legacy site pages — written 2026-01-09 and unlinked from the site, they described 37 rules (72 at rc3), plugin version 0.4.6 (Central: 1.0.0-rc3), `github.com/siy/jbct-cli`, and config keys absent from rc3. `/CLI-TOOLING`, `/cli-tooling`, `/MAVEN-PLUGIN` and `/maven-plugin` 301 to `/java/jbct/tools/`, each with and without `.html`. README and `ai-tools/README.md` link the new pages; the two `not-core` 0.4.6 inventory entries in `ai-tools/pragmatica-version.json` are removed and its note that the plugin releases on its own line is corrected. `AI-TOOLING.html`, whose only inbound links were the removed pages, joins `ORPHAN_ALLOWED`.
### Changed
- **`jbct` skill: the recovery-triple block carries JBCT 5.1.0's new paragraph** (`ai-tools/skills/jbct/SKILL.md`, regenerated by `sync-book-blocks.py --write`) — every `.recover(...)` records its reason in a comment at the absorbing method.
- **Rules page: every rule now links to a book section** (`website/data/jbct-rule-book-links.json`, `website/build.js`) — JBCT 5.1.0 states the 14 rules that were uncovered or only implied, 16 links change in all (including the one for side effects, which the book already stated, and the second mapper-totality rule), and the page says "Every rule has one" when none is missing.
- **Session handovers archived out of the public repo, after the rules they carried were given homes** (`CLAUDE.md`, `website/build.js`, `book-pfd-meta/HANDOVER-synthesis-spec-2026-05-28.md`) — 28 of 30 root `HANDOVER-*.md` files (51,662 words) moved to the private record; the current handover and its immediate predecessor stay, and `CLAUDE.md` now carries the retention rule. The pile's real cost was never reading time: **twenty of the pre-August handovers carried a `Conventions in force` or `Durable decisions` section**, the format switched to additions-only around 2026-08-01, and nothing since restated the full set — so a rule could exist only in a May file, beside a superseded version of itself, with nothing marking which won. Every convention, decision and owner ruling was therefore checked against `CLAUDE.md`, `BOOK-VERSIONING.md`, the project's private authoring specs and project memory before the move. **Almost all of it was already homed**: 15 of 15 owner rulings (the saga ruling is executed verbatim at `book-pfd/architecture-synthesis.md:227`; ArchUnit, RPP naming and the voice ruling in memory; PATCH-vs-major in `BOOK-VERSIONING.md`), and the May-June drafting conventions duplicate the private authoring specs, which `CLAUDE.md` forbids copying into this repo. Genuinely unhomed and now written down: the draft-status rule for `articles/`, "published work is history", private-material-in-records, and the zsh gotchas (`echo ===` fails; `cd` persists across compound commands). Two working-discipline rules went to memory instead.
- **Git history rewritten to purge private material** (all branches and tags, force-pushed 2026-09-23) — removed from every commit: the third-party engagement log, the reviewer's private feedback, the Aether voice overlay, and the 33 archived handover paths; rewritten in every blob: the owner's home-directory paths (repo-relative where the target is this repo, `(private path)` otherwise) and paths into the private repositories. 670 commits became 643, all commit hashes changed, and GitHub's signature badges on old merges are gone. Every difference between the original and rewritten final trees was checked against the removal list and the replacement rules, across all 61 refs; no book, course or site file changed. **Not reached by the rewrite:** GitHub's `refs/pull/*` refs and cached commit views, which need GitHub Support, and forks and clones made before the rewrite.
- **Voice documents are private, all of them** (`book-aether-meta/BOOK-PLAN.md`, three `book-aether-meta` handovers) — the Aether overlay was the last voice document in this repo; its four references now name it as private.
- **The release step no longer says `--admin`** (`CLAUDE.md`) — ruleset 9648960 is scoped to `refs/heads/main` with zero required approvals, so plain `gh pr merge --merge` works; verified by three merges on 2026-09-13. **The installed `/release` skill still says "Branch protection requires admin" and is not tracked in `ai-tools/`** — five of the ten installed skills sit outside the drift net, which is why that line survived.
- **The version declaration splits into `depends_on` and `verified_against`, and the pin moves to `1.0.0-rc3`** (`ai-tools/pragmatica-version.json`, `ai-tools/pragmatica-pins.py`, plus 11 quoting surfaces) — the single `pinned` field was answering two questions, which is why it could never move (#60). `depends_on` is what a reader's build should use: a coordinate, tracking Maven Central mechanically. `verified_against` is what a human actually re-read the API at, and moves only when a person does that work. Bumping the old field re-asserted every verification nobody had performed; holding it still left every snippet six releases stale.
  **`verified_against` is per scope, determined from the repository rather than assumed.** Two values coexisted already — `book/introduction.md:3` at rc1, `book-aether/appendix-a-api-reference.md:4` at rc3 — so a single global value was false for one of them, and they are not a disagreement: the Aether appendix's own text disclaims covering Pragmatica Core, so the two stamps read different API surfaces. Per-*book* also undercounts, because `ai-tools/agents/jbct-{coder,reviewer}.md` carry their own claims beside their own last-modified dates and are not books. Three scopes: `jbct-book` and `jbct-tooling` at rc1, `aether-book` at rc3 with the only real tag/SHA/date stamp in the repository. Keeping the first two apart is a marked judgement, argued from the drift history `check-drift.sh` exists for, not from today's numbers.
  **Every occurrence is assigned to one field or excepted, and the check says which.** Two form rules (a coordinate → `depends_on`; a `release-<version>` ref or a `**Based on:**` header → `verified_against`) cover 18; 9 are declared in `field_assignment` because nothing in the text distinguishes "the build uses rc1" from "somebody read rc1". Anything attributed that neither reaches **fails as unassigned** — never defaulted, because defaulting a verification stamp into `depends_on` fabricates a verification at the next bump. Assignment is per occurrence, not per file: `jbct-reviewer.md` carries both fields, eleven lines apart.
  **21 coordinates moved to `1.0.0-rc3`; 6 verification stamps did not.** Fixed under every reading: `examples/pom.xml:15` pinned core at **0.9.0** while `examples/README.md` beside it claimed rc1. `website/content/aether.md` is now **correct rather than excepted** — `render_exceptions` is empty and the build passes on agreement; its `org.pragmatica-lite.aether:*` wildcard stays unverified and is recorded as an open question. `upstream.known_behind` is deleted, so the scheduled axis now compares Central against `depends_on` and goes green on agreement. `BOOK-VERSIONING.md`'s example generalises to `1.0.0-rcN`: the split makes a single literal there actively misleading, since the books now carry two different library versions for two different reasons.
  **The inventory is re-verified against the split: 19 entries, 15 `historical` unmoved.** `mechanical-deferred` and `editorial` are retired — each now has a real field, so writing one is a bug, and an unknown class fails. One entry is new and was surfaced by the bump alone: `articles/legacy-adoption-strategy.md:76` agreed with the old pin by coincidence, and under the convener's ruling that an article makes a *dated* claim it must not move; classed `dated-publication`, marked as a judgement pending the owner on whether `articles/` is a governed surface.
  **Each field has its own demonstrated failure.** A coordinate mutated to rc2 → `1 findings … depends_on declares 1.0.0-rc3`. A header moved rc1→rc3, the edit a naive bump PR would make → `scope 'jbct-book' was verified at 1.0.0-rc1; moving this literal without a re-read fabricates a verification`. A `historical` line at `0.9.0` does **not** redden while `depends_on` is rc3, and the positive control that its location is reachable is the same line edited to `1.0.0-rc3+`, which fails twice (`1 unassigned`, plus the inventory anchor at `expected 1 occurrence(s), matched 0`). The `pinned` compatibility alias — kept only because `website/build.js` is owned by open PR #75 — fails the check when it disagrees with `depends_on`, probed by setting it to rc1.
- **The declaration-vs-upstream pin axis moved out of PR CI onto a schedule** (`.github/workflows/upstream-pin.yml`, `ai-tools/pragmatica-pins.py`, `ai-tools/check-drift.sh`, `CLAUDE.md`) — of the axes in `pragmatica-pins.py`, exactly one reaches the network: the comparison of the declared pin against Maven Central's `<release>`. Inside a blocking check that axis had only two available behaviours when Central was unreachable, and both were wrong. Failing would block merges on someone else's outage; not failing — what it did — printed `declaration-vs-upstream axis NOT checked` and exited **0** inside an otherwise-green run, which is a gate reporting success while examining nothing. Measured before the change: with `urlopen` raising, `--check` printed that line and returned exit code 0. The axis now runs under a new `--upstream` flag from a daily scheduled workflow (`17 6 * * *`, plus `workflow_dispatch`), where unreachable and malformed are **failures**, not skips — a scheduled job blocks no pull request, so the strictness costs a notification instead of a merge. `--offline` is gone with it; it existed only to suppress a probe `--check` no longer makes.
  **The pointer is verified, not asserted.** A comment saying where an axis went is exactly the kind of claim that rots green after the axis is deleted, so `--check` reads the workflow file on every run and fails if it is missing or has stopped invoking `--upstream` — probed by hiding the file, which turned `--check` red. What did **not** change is what the axis compares: a `known_behind` exception still passes, because it is anchored to one exact upstream value and stops matching the day Central moves. Both failure paths were exercised against the real code, not simulated: an unreachable host (`FAIL: UNREACHABLE … axis NOT checked`, exit 1) and a decayed anchor against live Central (`FAIL: upstream Maven Central publishes 1.0.0-rc3, this repository declares 1.0.0-rc1`, exit 1). The hermetic axes are untouched and still bite: `<version>` mutated to `1.0.0-rc9` in `ai-tools/skills/jbct/SKILL.md` moved the run to `1 findings` and exit 1, and the occurrence counts are otherwise unmoved at `181 total — 38 agree, 27 excepted, 0 findings, 0 need classification, 116 out of scope`.
- **The Pirsch tag points at the first-party proxy** (`website/templates/*.html`, `website/next-step/index.html`, `website/build.js`) — `https://api.pirsch.io/pa.js` replaced with `/p/pl.js` plus explicit `data-hit-endpoint="/p/pv"`, `data-event-endpoint="/p/e"`, `data-session-endpoint="/p/s"`, served by the Cloudflare Worker on `pragmatica.dev/p/*` (worker source and rotation held privately). The driver is measurement bias, not cosmetics: content blockers that blocklist `api.pirsch.io` silently drop hits, and blocker rates differ by channel, so the loss skewed exactly the per-channel comparison the install exists for; first-party paths on our own domain match no blocklist. `data-code` is dropped deliberately — dashboard identity now comes from a per-domain access key held as a Worker secret, selected by the tracked page's hostname, so the tag is domain-neutral and the old cross-domain code hazard no longer exists. `id="pianjs"` must stay exactly: the script locates its own tag by it. `build.js`'s link checker gains a `/p/` exemption — the path exists only at the edge and resolves on no page in `dist/`.
  **Maintenance note (current — replaces the install entry's):** the snippet is still **six independent copies** and the stale-copy hazard is unchanged, but the new tag carries no "pirsch" string, so `grep -rn pirsch website/` no longer finds it. `grep -rn 'id="pianjs"' website/` is the enumeration that works; run it after any change to the script URL or endpoints. Verified after the swap: 6 source copies, 87 of 87 built pages, zero `api.pirsch.io` remnants, live `/p/pl.js` serving the script.
- **The lint-rule counts are removed rather than corrected** (`ai-tools/skills/jbct/SKILL.md`, `ai-tools/skills/aether-coder/SKILL.md`, `ai-tools/agents/jbct-reviewer.md`) — the `jbct` skill claimed 37 rules, `aether-coder` claimed 41, and the CLI ships 69 rule classes. A count in a derived artifact tracking another repository's source rots by construction, so the number is gone from all three rather than updated to a value that would be wrong again at the next release. The `jbct` skill now names the rule-ID families instead (`JBCT-RET-*`, `JBCT-VO-*`, `JBCT-EX-*`, `JBCT-NAM-*`, `JBCT-LAM-*`, `JBCT-STY-*`, `JBCT-LOG-*`, `JBCT-MIX-*`), which are stable and are what every finding is reported under. The CLI has no rule-listing subcommand to point readers at.
- **Q5 attaches at two scopes** (`rules.js`) — load was accepted `per path` only, while `sharded` reads write volume past one node's ceiling and `streaming` reads the one data class whose volume earns a partitioned log, both per data class. A sheet built to the stated rule could not express the fact those values turn on, which is how the Shopify sheet found it. `data-class` is now an accepted Q5 scope, and the book was corrected to match (AS 1.1.2).
- **`separated` follows the rule the derivations actually apply** — read-model divergence plus volume, with staleness as a cost rather than a third condition. The book, the working ledger and the two graded blind runs carried three incompatible statements of this rule while the engine implemented a fourth (divergence alone). `LEDGER.md`, `axes-and-ledger.md:45`, Card 2b and `ledger.js` now agree, and the engine gained the volume condition it lacked plus a cost check that refuses the move where the path is contracted strict.
- **The two values no derivation has ever forced are labelled as such.** `unified runtime` and `serverless` move from "needs a rule" to `UNFORCED`: no corpus run, worked example or blind derivation has produced their forcing pressure, so a rule would not implement the method but invent a demand and then obey it. That is a different gap from a missing rule, and the coverage test now records which kind it is.
- **`read_shape` renamed to `read_model`** across the engine, the four corpus sheets and the spec — *Architecture Synthesis* 1.1.0 named the fact **read-model divergence** and began eliciting it in Card 1's second row, so the field now spells what the book asks for. The old name predated the book having a word for it, and collided with Card 3's demand shapes — the collision the book fix removed. Reverting a single field name breaks four golden assertions, so the wiring is load-bearing rather than decorative.
- **`press.js`'s header no longer claims read-model divergence is unelicited** — Card 1 asks for it as of AS 1.1.0. This is the third stale "does not exist yet" comment found this cycle, after the ledger claim in these notes and `derive.js`'s blocked-press header; each outlived the thing it said was missing. The header now records what the engine genuinely still does not do: `diverges` is an assertion the sheet makes, not a comparison computed across per-unit rows, so Card 5's one-row-per-unit normal form is specified in the book and unenforced in software.

### Known gaps
- **Press coverage is 7 of the ledger's 11 pressable values** (`website/next-step/coverage.test.js`). Unreached: `unified runtime`, `serverless`, `streaming`, `sharded` — each needs a press rule *and* a sheet field to carry the fact the rule would read (coupling and topology uncertainty, duty cycle, per-data-class volume, a natural partition key). The test fails if a ledger value gains a `pressedBy` and nobody decides whether a rule reaches it, so the gap cannot widen silently.
- **`separated` is under-implemented.** `book-arch-meta/LEDGER.md:121` requires three conditions together — a read path with its own tight SLO *and* its own scale shape *and* tolerable staleness. The rule reads shape divergence alone; it reproduced two corpus runs on the strength of those sheets rather than of the rule.
- **Card 2 does not print the ledger.** `axes-and-ledger.md:39` forward-references the per-value `provides / mechanism / costs` entries to the reference cards, and Card 2 carries only axes and values. The content exists — `book-arch-meta/LEDGER.md` v0.2, which `ledger.js` is transcribed from — so this is a publishing gap, not authorial work.
- **Member ordering and import ordering** (`skills/jbct/project-structure/organization.md`) — JBCT-ORD-01 and the import-order rule were in the book (`book/project-structure.md`) but had never reached the skill. Now generated from it.
- **Zone verb vocabulary** (`skills/jbct/SKILL.md`) — the skill pointed at the book for the full tables and carried a divergent verb list of its own; the tables are now generated from `book/basic-patterns.md`.

### Fixed
- **The JBCT skill carried the pre-4.9.0 typed-error idiom** (`ai-tools/skills/jbct/SKILL.md`, `fundamentals/four-return-kinds.md`) — its error example showed a data-carrying record with a hand-written `message()` and a `Throwable` component, the shape the book replaced on 2026-08-27 with the record-plus-`FACTORY` idiom and `Cause.Wrapped`; the agent had been updated and the skill had not, so the two disagreed and nothing could see it. The skill also still opened the return-type rule with "exactly one of four kinds", the sentence the book restated as four semantic shapes on 2026-09-05, and had no text at all for `Option<List<T>>` as a forbidden nesting, the `Promise` process-boundary rule, the normalization boundary, module promotion, or construction-that-scales. All of it is now generated from the book by the sync blocks above; the `jbct-coder` header's last-modified date moves to 2026-09-06. Its Pragmatica Core pin stays at the declared canonical (#60 owns that). Found while answering a question about which JBCT pointer to give an external contributor on pragmatica#898.
- **The telescope rule reaches the skill, and the sync learned to rewrite book links** (`ai-tools/sync-book-blocks.py`,
  `ai-tools/skills/jbct/project-structure/organization.md`) — the JBCT skill carried **no statement of the telescope
  rule at all**, while `sync-book-blocks.py` pulled import ordering and member ordering from the same book chapter and
  left *The Telescope Rule: How Structure Grows* unsynced. Found by the regeneration run, where an isolated builder
  produced a correct flat placement without ever being given the rule. The block is now book-owned and synced (83
  lines). Around it, the skill states when the rule fires: **placement present in the input makes the package path
  derived, not chosen** — applied in the build phase before the first file, verified in the verification phase as an
  explicit step that names which level came from which fact. Recorded there too is why this is a skill obligation and
  not a lint rule: the package path is the only record in the codebase of which use cases cohere under which change
  driver, so a checker has one side of the comparison and not two, and no rule among the 77 attempts it.
  The sync now rewrites book-relative chapter links to their published URLs, since a skill installed under
  `~/.claude/skills/` can reach no relative path into the book — the first synced block containing such a link
  exposed the gap, and `check-drift.sh` already enforced the same rule on hand-written skill text.

- **`BOOK-VERSIONING.md` says what a defect correction costs** — MAJOR's "content readers relied on being
  removed or replaced" could be read to cover any corrected prescription, which is how the 2026-09-05 review
  corrections were first misclassified as two paired majors. The clause now states that correcting a defect is
  a PATCH even when the defect was a prescription, and cites *PFD*'s own precedent: the locking → guarded-field
  correction replaced a prescription readers had followed and shipped as 2.4.2. Owner ruling, 2026-09-05.
- **A published article claimed an upgrade capability the runtime does not provide, and named commands that no
  longer exist** (`articles/aether-let-java-be-java.md`, `articles/jbct-aether-series/00-aether-let-java-be-java.md`)
  — *Pragmatica Aether: Let Java Be Java*, live on the site and dev.to since 2026-02-13, printed four
  `aether update` commands and promised "instant rollback with one command" with traffic that "immediately shifts
  back". The commands were real when the article was published; pragmatica's changelog records `aether update`
  being replaced by `aether deploy --canary` and then removed, and the command appears nowhere in `aether/docs`,
  so only the article carried it. The passage now uses the `aether deploy` forms, replaces the instant-rollback
  sentences with the mechanism the Aether maintainer verified at source (per-node weighted selection over the
  endpoints each node currently knows, not atomic across the cluster and not instantaneous), states as unverified
  whether traffic then divides in the requested proportion, and cites pragmatica#291 for the rolling-update API
  not existing server-side. A dated note records what changed underneath the section, because nothing was wrong
  when written. Verifiers: the Aether maintainer for the mechanism and the ticket; this session for the changelog
  removal notice, the `DeployCommand` surface, and the docs being clean. The dev.to copy (3254469) is corrected by
  `PUT`; the Medium copy exists and can only be edited by hand.

- **The site's evidence claim now matches the book's own grading** (`website/templates/front-door.html`,
  `website/content/architecture-synthesis.md`) — both said four architectures were "derived blind", while
  *Architecture Synthesis* grades those same four runs itself: one executed by operators quarantined from the
  outcome, two registered in advance by an operator who was not, and one drawn from memory of the same public
  sources it would be graded against. The book was more careful than the pages selling it. Both now state the
  protocol and the unequal insulation. Reported by a review of the site handed to this session, 2026-09-05.
- **`/method/` stopped saying the free courses are planned** (`website/content/method.md`) — both course
  editions have been live and linked from the front door for weeks; the hub page still told readers to buy the
  book "until each one is built". It now links them. Same review; also recorded in the roadmap-conference
  inventory of 2026-09-04.

- **Article corrections: dead draft canonicals and an unearned availability claim** (`articles/*.md`, `articles/fail-safe-legacy.md`, `articles/jbct-aether-series/04-monolith-deploys.md`) — eight unpublished drafts (`errors-as-values`, `four-return-types`, `parse-dont-validate`, `result-option-pattern`, `value-objects-cookbook`, `legacy-adoption-strategy`, `single-level-of-abstraction`, `patterns-as-business-vocabulary`) carried `canonical_url: https://pragmatica.dev/<slug>`, a root path that returns 404; repointed to `/articles/<slug>` so a future cross-post cannot canonicalise to a dead page (the page itself still has to exist first, per the pipeline order). *Fail-Safe Your Legacy Java in One Sprint* (live on the site and dev.to since 2026-01-27) stated that Aether "provides exactly this guarantee" and that "the same request, processed by any available node, produc[es] the same result"; rewritten to name the mechanism and its bound — a cluster of at least three nodes advancing shared state by majority consensus, requests routed to live nodes, capacity lost below half, progress on shared state stopped at half or more, and "same answer from any node" holding only for reads that go through the consensus path — in both the site source and the series copy, and pushed to the dev.to copy by `PUT`. The dev.to copy of *Software's Second Free Lunch* (article 4206323) declared its canonical as `.../softwares-second-free-lunch)` with a trailing parenthesis; corrected by `PUT`. Found during the 2026-09-04 roadmap-conference inventory.

- **The book contradicted itself on test naming** — `book/basic-patterns.md` still taught the retired three-segment `methodName_outcome_condition` while `systematic-application.md` and `chapter-summaries.md` taught the 4.3.1 `method_[scenario_]expectation`. The 4.3.1 change had missed this section, which is where the skill's copy of the old rule came from.
- **Bidirectional tooling drift** — the installed copies of `jbct-coder`, `jbct-reviewer` and `code-reviewer` had accumulated content that was never backported (the `*State` naming rule, the `@NullReturn` intent annotation, the `Verify.Is`/built-in-VO catalog rules, the mirrored-API sibling-diff review pass, and `code-reviewer`'s rescoping to non-JBCT code), while the repo copies were ahead on the pattern-origin framing. Both directions reconciled against the book.
- **BPMN framing** — `jbct-coder` and `jbct-reviewer` claimed the six patterns "map to" BPMN constructs. The book is explicit that the correspondence is *"corroboration, not foundation — the catalog is derived from the process, not from the notation"* (`book/basic-patterns.md:18`). Patterns now lead from the process side, with BPMN retained as a dictionary.
- **Test-naming rule** — skill still carried the pre-4.3.1 three-segment form; relaxed to `method_[scenario_]expectation` (two or more segments) per JBCT-NAM-05.
- **Dead book references** — `CODING_GUIDE.md` (retired 2026-06-22) and the non-existent `book/ch09-thread-safety.md` / `book/ch07-basic-patterns.md` paths replaced with published web-edition URLs.
- **Stale book version headers** — `book/introduction.md` and `book/from-process-to-patterns.md` announced JBCT v4.3.0 against a 4.3.1 changelog.

## [3.1.0] - 2026-06-13

### Added
- **Chapter 9b: Knowledge-Gathering Pipelines** — new chapter developing the knowledge-gathering view (Ch. 2) to implementation depth. Realizes the methodology's *growing context*: stage records carry the previous stage as a type parameter, so the composed type is a compiler-checked proof of pipeline progress; the Pragmatica Core 1.0.0-rc1 `mapWith` / `flatMapWith` / `ensureWith` combinator family collapses each stage to one lambda-free line. Includes the gating-vs-evidence rule: `ensureWith` is where parse-don't-validate runs out (transient outcomes only), while a load-bearing check must return evidence and accrete it. Wired into both build scripts and the TOC.
- **Instrumentation completeness (Ch. 9)** — new subsection in *Pattern: Aspects (Decorators)*: because effects live only at leaves, wrapping every leaf (and every injected dependency) instruments the whole request path by construction, with the business body naming none of it. Reframes the existing logging-at-leaves rule as a completeness guarantee, adds the structural error-telemetry and cross-module-seam points, and a matching key-takeaway.

### Changed
- **Chapter 2 reshaped into a design→code bridge** — *Design Methodology* slimmed to *From Process to Patterns*: keeps the knowledge-gathering view and the data-dependency-graph → pattern → Pragmatica-code mapping (which the pattern chapters and Ch. 9b depend on, and which the implementation-agnostic *Process-First Design* book does not carry), and defers the full design treatment (process-first design, worked design example, data-follows-process, design by elimination, composition at scale, BPMN, ubiquitous language) to the companion *Process-First Design* book. Wired the chapter into both build scripts for the first time — it had been authored at 3.0.0 but omitted from the build.
- **Factory-naming rationale (Ch. 5)** — made explicit that type-named factories (lowercase-first, e.g. `email`, `money`) allow static imports *without collision*, which is the reason shared names like `of`/`create`/`valueOf` are rejected.

### Fixed
- **Emoji rendering in comparison tables** — the `✅`/`❌`/`⚠` marks in the Ch. 3 (return-types) and Ch. 6 (error-handling) comparison tables are emoji codepoints absent from DejaVu, so xelatex rendered them as blank boxes. Added a monochrome **Noto Emoji** fallback (mapped via active-character definitions in `metadata.yaml`, stray variation-selectors stripped) so they render; the font dependency is checked in `build-pdf.sh`.
- **Chapter numbering reconciled with the table of contents** — the 3.0.0 design-methodology insertion (as Chapter 2) had renumbered only the front chapters' titles, leaving everything from *Pragmatica Core Essentials* onward one number behind the TOC (two chapters were both titled "Chapter 3", and the built book skipped from Chapter 1 to Chapter 3 because `ch02-design-methodology` was missing from both build scripts). Added that chapter to the build, and reconciled every body title and cross-reference to the canonical TOC numbering (1–20, with 9b and 15a/15b as lettered sub-chapters). Removed the unused, stale `book/manuscript/` mirror.
- **Factory-naming consistency in examples** — `appendix-b` TransferFunds exercises now use the canonical factories `Money.money(...)` and `TransferFunds.transferFunds(...)` (were `Money.of` / `TransferFunds.create`); `ch11` timeout test uses `UseCase.useCase(...)` (was `UseCase.create`).

## [3.0.0] - 2026-04-12

### Added
- **Design Methodology section** in CODING_GUIDE.md — process-first design, use case identification, data follows process, design by elimination, composition at scale, BPMN as shared language, ubiquitous language, references to emerging direction
- **Series Part 0: Design Methodology** — tutorial with worked e-commerce checkout example
- **Book Chapter 2: Design Methodology** — full treatment with context-specific entities, worked examples, further reading
- **`Promise.await()` forbidden in business logic** — zero-tolerance rule; `@TerminalOperation` for legitimate cases
- **Abandoned `Result`/`Promise` values** — zero-tolerance rule; expression-based code enforcement
- **`@Contract` and `@TerminalOperation` annotations** — replace `@SuppressWarnings` for exemptions

### Changed
- Major version bump to 3.0.0 for new design methodology
- Book renumbered: new Chapter 2 shifts all subsequent chapters by one (20 chapters + 3 appendices)
- ndx section added to CLAUDE.md

## [2.3.1] - 2026-04-11

### Added
- **`Promise.await()` forbidden in business logic** — new zero-tolerance rule; use `@TerminalOperation` for legitimate cases (CLI, fire-and-forget)
- **Abandoned `Result`/`Promise` values** — new zero-tolerance rule; every value must be returned or handled
- **`@Contract` and `@TerminalOperation` annotations** — dedicated annotations replace `@SuppressWarnings` for void return and await exemptions
- **ndx section** in CLAUDE.md for recall palace quick reference

### Changed

## [2.3.0] - 2026-04-06

### Added
- **Aether Coder skill** — full slice development skill covering patterns, resources, deployment, and testing
- **Promise.allOrCancel()** documentation — static and instance variants (1-15 params), cancels remaining on first failure
- **Promise.allOfOrCancel()** documentation — collection variant with cancellation
- **Promise.any()** documentation — first success wins

### Changed
- Updated Pragmatica Core version from 0.25.0 to 1.0.0-rc1 across all documentation, AI tools, examples, and training
- Updated JBCT version from 2.2.0 to 2.3.0 in book metadata
- Corrected Promise.all() arity documentation from 1-9 to 1-15
- Documented instance all()/allOrCancel() for-comprehension style variants
- Fixed instance all() description to reflect parallel execution (was sequential, now fixed in core)

## [2.2.0] - 2026-03-27

### Changed
- Renamed "Pragmatica Lite" to "Pragmatica Core" across all documentation, book, series, articles, and tools
- Updated Pragmatica Core version from 0.11.2 to 0.25.0
- Updated GitHub URLs from `siy/pragmatica-lite` to `pragmaticalabs/pragmatica`
- Stripped CLAUDE.md to essentials — Java formatting and API reference delegated to jbct skill/agent
- Synced project-local AI tools (jbct-coder, jbct-reviewer, jbct skill) from authoritative system versions
- Added proactive SKILL.md loading to jbct-coder and jbct-reviewer agents
- Added spec/plan backreference verification step to jbct-coder self-validation
- Replaced abstract version numbers with last-modified timestamps in AI tool headers

## [2.1.6] - 2026-03-25

### Added
- Documented when `void` return type is the right choice: API conformance and fire-and-forget side effects
- Added library value objects section to book chapters (ch03, ch04) and series (part-03)
- Added `Verify.Is::present` to API reference listings (combined not-null + not-blank for CharSequence)

### Changed
- Redesigned front page quick-start with ecommerce `CreateUserRequest` example showing `Result.all()` composition
- Migrated string validation from `Verify.Is::notNull` to `Verify.Is::present` across all docs, examples, and AI tools
- Clarified `Void` type parameter (forbidden) vs `void` return type (fire-and-forget) across guide, series, book, and AI tools
- Fixed JBCT method chain dot alignment in all code examples
- Mentioned Pragmatica Core library value objects (`Email`, `Url`, `Uuid`, `NonBlankString`, `IsoDateTime`)
- Updated website styles

## [2.1.5] - 2026-02-07

### Changed
- Version bump for next development cycle

## [2.1.4] - 2026-02-01

### Changed
- Version bump for next development cycle

## [2.1.3] - 2026-01-19

### Added
- **RFC-0008: Aspect Framework** - Compile-time aspect framework for cross-cutting concerns
  - Core interfaces: AspectConfig, AspectFactory, Cache<K,V>
  - Annotations: @Aspect(CACHE, LOG, METRICS, RETRY, TIMEOUT), @Key
  - Hierarchical TOML config: [slice.method.section] → [slice.section] → [default.section]
  - Aspects.with*() composition utilities
  - Key extraction from request records

### Changed
- **Pragmatica Core** updated from 0.9.10 to 0.25.0
  - Updated all documentation, examples, and dependency references
- **RFC-0002: Dependency Protocol** - Improved proxy design
  - Replaced direct invoker.invoke() with pre-built MethodHandle pattern
  - Added MethodHandle<R, T> interface with invoke(), fireAndForget()
  - methodHandle() returns Result - parsing failures caught at factory time
  - Updated all proxy examples to use handle-based design

## [2.1.2] - 2026-01-13

### Added
- **jbct-designer Agent** - new AI agent for JBCT-based architecture design
  - Use *before* implementation to validate architecture and select patterns
  - 8-step design methodology with gap detection
  - Discovery questions by pattern
  - Output format for implementation-ready designs
  - Workflow: jbct-designer → jbct-coder → jbct-reviewer
- **Common Language: Developer-Business Vocabulary** - patterns as shared language
  - CODING_GUIDE.md: New section in Foundational Concepts
  - series/part-01-foundations.md: Added paragraph with translation examples
  - book/ch01-introduction.md: Added paragraph
  - Key insight: "First we verify, then we process, then we notify" = Sequencer
- **Gap Detection Through Patterns** - systematic requirement discovery
  - CODING_GUIDE.md: New section in Patterns Reference
  - series/part-05-basic-patterns.md: New section with discovery questions
  - series/part-06-advanced-patterns.md: Discovery questions for advanced patterns
  - book/ch07-basic-patterns.md: New section
  - book/ch08-advanced-patterns.md: New section
  - jbct-reviewer.md: Step 7 added to Review Methodology
- **Discovery Questions by Pattern** - questions each pattern generates
  - Per-pattern tables: Leaf, Sequencer, Fork-Join, Condition, Iteration, Aspects
  - Gap signal → Question to raise mapping
  - Added to CODING_GUIDE.md, series, book, and jbct-reviewer
- **The Six Patterns That Cover Everything** - follow-up article
  - Articles: `articles/six-patterns-that-cover-everything.md`
  - Common language concept, gap detection, right questions
  - Before/after example showing precision gain
- **Request Processing as Data Transformation** - foundational concept
  - Articles: `articles/underlying-process.md` (full article)
  - Articles: `articles/linkedin-data-transformation.md` (LinkedIn post)
  - CODING_GUIDE.md: New section in Foundational Concepts
  - Book: ch01-introduction.md expanded with new section
  - Key insight: sync/async and parallel/sequential are execution details, not structural concerns
  - JBCT patterns as universal primitives for data flow

### Changed
- **jbct-coder.md** - Added Related Agents section with workflow context
- **jbct-reviewer.md** - Added Related Agents section, gap detection step, output format section

## [2.1.1] - 2026-01-08

### Added
- **Parallel JBCT Review System**
  - `/jbct-review` skill for thorough parallel code review
  - 10 focused review areas for comprehensive coverage
  - Severity-based consolidation of findings
  - Support for path and focus arguments
- **fold() Alternatives** guidance across documentation
  - jbct-coder.md: Decision guide and patterns
  - jbct-reviewer.md: Detection of fold() abuse in Quick Reference
  - skills/jbct/patterns/fold-alternatives.md: Full reference with examples
- **Comprehensive Tooling Documentation**
  - AI-TOOLING.md: Claude Code skills, agents, and commands
  - CLI-TOOLING.md: jbct CLI with all 37 lint rules
  - MAVEN-PLUGIN.md: Build integration and CI setup
  - Website navigation updated with Tools section

### Changed
- **jbct-reviewer.md** enhanced with parallel review support
  - Focus parameter for narrow, thorough reviews
  - 10 focus areas with specific violation patterns
  - Improved Quick Reference with fold(), Void detection
- **Pragmatica Core** updated from 0.9.9 to 0.9.10
- **jbct-cli** referenced version updated to 0.4.6

## [2.1.0] - 2026-01-06

### Added
- **Logging Philosophy** section across documentation
  - CODING_GUIDE.md: Full section in Patterns Reference (Aspects)
  - book/ch08-advanced-patterns.md: Subsection with rationale and examples
  - skills/jbct/patterns/aspects.md: Condensed reference with anti-patterns
  - Principle: logging only at leaves and external boundaries
  - Implementation via aspects wrapping leaf implementations
  - Practical considerations: sensitive data sanitization, correlation propagation, high-volume operations
  - "Value highway" testing approach for composition verification

## [2.0.11] - 2026-01-02

### Changed
- **Pragmatica Core** updated from 0.9.3 to 0.9.4
  - TCP Server optimizations (TCP_NODELAY, PooledByteBufAllocator)
  - Consensus Netty network layer
  - Core API unchanged - version bump only

## [2.0.10] - 2026-01-01

### Changed
- **Pragmatica Core** updated from 0.9.0 to 0.9.3
  - 0.9.1: Dependency updates, deprecation warning fixes
  - 0.9.2: KSUID (replaces ULID), JOOQ integration module
  - 0.9.3: Consensus module (CFT protocol)
  - Core API unchanged - version bump only
- **Fixed deprecated `Verify.ensure()` syntax** across documentation
  - Old: `Verify.ensure(CAUSE, value, predicate)` (deprecated, forRemoval)
  - New: `Verify.ensure(value, predicate, CAUSE)` (cause-at-end)
  - Updated: articles/value-objects-cookbook.md, articles/parse-dont-validate.md, CODING_GUIDE.md, README.md
- **jbct-cli 0.4.3 improvements** (parser and formatter fixes)
  - Farthest failure tracking for better error positions
  - Multiple formatter alignment fixes
  - JBCT-SEAL-01 and JBCT-PAT-02 false positive fixes

## [2.0.9] - 2025-12-27

### Changed
- JBCT CLI lint rules count updated from 33 to 36

## [2.0.8] - 2025-12-26

### Changed
- **Pragmatica Core** updated from 0.8.6 to 0.9.0
  - New: `Verify.ensureOption()` for elegant `Result<Option<T>>` validation pattern
  - New: TOML Parser (not documented in JBCT guides)
- **Documentation updates** for `Verify.ensureOption()` pattern
  - CLAUDE.md API reference section
  - CODING_GUIDE.md ReferralCode example
  - jbct-coder.md and jbct-reviewer.md agent configurations
  - Series files: parts 2, 3, 4, 9 with ensureOption examples
  - Book chapters: ch02, ch04, ch05, ch12 with ensureOption pattern
- **Series part count** updated from 9 to 10 across all series files

## [2.0.7] - 2025-12-24

### Changed
- **Pragmatica Core** updated from 0.8.5 to 0.8.6
  - New: `Result.sequence()` for collecting results from iterables
  - New: `.getOrThrow()` for Result and Option
  - New: Instance `all()` for Option and Promise (was Result-only)
- CLI lint rules count updated from 23 to 33

## [2.0.6] - 2025-12-22

### Added
- **Monetization links** - Book and GitHub Sponsors links in site navigation and footer
- **Services page** - Consulting offerings with pricing (CONTACT.md → "Work With Us")
- **File structure guidelines** - Standardized internal structure for JBCT source files
  - Import ordering convention (java → javax → pragmatica → third-party → project → static)
  - Member ordering by file type (use case, value object, error interface, step implementation, utility interface)
  - Utility interface pattern with sealed + `unused` record
  - Added to CODING_GUIDE.md, series/part-09, book/ch15, jbct-coder.md, jbct-reviewer.md
- **Article series for JBCT promotion** - 5-part series for Medium/Dev.to publication

### Changed
- CLI lint rules count updated from 23 to 33
- Repository cleanup and build artifact management
- **Medium compatibility** - Replaced tables with lists in article series for better rendering
- **Pragmatica Core** updated from 0.8.4 to 0.8.5 in all documentation and examples
  - Breaking: `Verify.ensureFn()` removed - use `.filter(cause, predicate)` instead
  - New: RateLimiter with Token Bucket algorithm
  - New: `Result.tryOf()` aliases, `Result.onOk()/onErr()/run()` aliases
  - New: Instance `all()` methods for for-comprehension style
  - Migrated 108 `ensureFn` occurrences across 35 files to `filter` pattern

## [2.0.5] - 2025-12-18

### Added
- **Broader movement acknowledgment** - Added note in Chapter 1 that JBCT is part of a wider industry trend toward compile-time guarantees and type-driven design

### Removed
- **Appendix D (Quick Reference Cards)** - Removed from book due to EPUB rendering issues

## [2.0.4] - 2025-12-14

### Added
- **Tools section in README.md** - Reorganized documentation structure
  - "AI Tools" subsection for Claude Code skill and subagents
  - "CLI Tools" subsection for jbct-cli and Maven plugin
- **JBCT CLI integration** - AI tools now aware of jbct-cli
  - jbct-coder.md: Suggests running `jbct check` after code generation
  - jbct-reviewer.md: Recommends `jbct check` before manual review
  - skills/jbct/SKILL.md: References CLI tool for automated checking
  - All tools suggest installation when CLI not found
- **Tooling section in CODING_GUIDE.md** - Brief overview pointing to README
- **jbct-reviewer.md added to website build**
- **"Why Result" philosophy section** - Error handling mechanism comparison
  - Added to CODING_GUIDE.md, series/part-02-four-return-types.md, book/ch02 and ch05
  - Comparison table: checked/unchecked exceptions, Go-style, functional Result
  - Explains transparency, ergonomics, reliability trade-offs
- **"Promise as Async Result" note** - Clarifies Promise/Result relationship
  - Added to CODING_GUIDE.md, series/part-02, book/ch02
  - Emphasizes symmetry and conversion patterns

## [2.0.3] - 2025-12-14

### Added
- **Static imports section** - Encouraged use of static imports for factory methods and Pragmatica Core APIs
  - Added to jbct-coder.md, jbct-reviewer.md, CODING_GUIDE.md, skills/jbct/SKILL.md
  - Reduces code verbosity while maintaining readability
- **Fluent failure creation** - Explicit preference for `cause.result()` over `Result.failure(cause)`
  - Added anti-pattern documentation with examples
  - Updated all code examples to use fluent style
- **Book content** - Complete JBCT book with 19 chapters and 4 appendices
- **CI workflow** - GitHub Actions workflow to build book PDF
- **Book feedback fixes** - Comprehensive improvements based on Java 25 reviewer feedback
  - JBCT abbreviation decoded on first use ("Java Backend Coding Technology")
  - Prerequisites updated: Mid-/senior Java developers, Java 21+, FP basics
  - "Pragmatic, Not Pure" section clarifying JBCT's non-academic FP approach
  - Return Type Matrix with allowed/discouraged/forbidden nesting rules
  - Validation placement guidelines (value object vs ValidRequest vs use case)
  - Programming errors vs business errors clarification
  - Null policy consolidation statement
  - Fork-Join infrastructure-level dependency warnings (DB locks, rate limits)
  - Aspects operational semantics (timeout, retry, composition order)
  - Test speed classification (fast/slow integration tests)
  - Async Promise testing patterns with timeouts
  - Interoperability section: Optional→Option, CompletableFuture→Promise, exceptions→Cause

### Changed
- **Pragmatica Core** updated from 0.8.3 to 0.8.4 in all documentation and examples
  - New in 0.8.4: Extended `all()`/`Fn`/`Tuple` support from 9 to 15 parameters
  - New integration modules: HTTP Client, JDBC, R2DBC, JOOQ R2DBC
- **jbct-coder.md** and **jbct-reviewer.md** synchronized with system agent definitions
- **ch01-introduction.md**: Prerequisites, JBCT decode, "Pragmatic Not Pure" section
- **ch02-four-return-types.md**: Return Type Matrix (allowed/discouraged/forbidden)
- **ch04-parse-dont-validate.md**: Validation placement guidelines
- **ch05-error-handling.md**: Programming vs business errors clarification
- **ch06-null-policy-recovery.md**: Consolidated null policy statement
- **ch08-advanced-patterns.md**: Fork-Join infra warnings, Aspects operational semantics
- **ch11-testing-practice.md**: Test speed classification, async testing patterns
- **ch17-migration-strategies.md**: Interoperability section (Optional, CF, exceptions)

## [2.0.2] - 2025-12-06

### Added
- **Part 10: Systematic Application Guide** - New series part with checkpoints for coding and review
  - 8 checkpoints covering lambdas, return types, factories, class design, chains, logging, review, and implementation patterns
  - Quick reference violation → fix tables
  - Application order for new code and reviews
  - Nested record vs lambda pattern decision tree
  - Conditional Option composition patterns
  - Validation ownership rules

### Changed
- **Series expanded from 9 to 10 parts** with systematic application guide
- **jbct-coder.md v2.0.2**
  - Added Thread Safety and Immutability section with Fork-Join safety rules
  - Added grouped error enum pattern (`enum General` for fixed-message errors)
  - Added exception mapping with constructor references pattern
  - Updated `Causes.forValue()` to `Causes.forOneValue()` (deprecated name fix)
  - Updated `.match()` to `.fold()` in controller example (correct API)
  - Added Part 10 to references
- **jbct-reviewer.md v2.0.2**
  - Added Thread Safety and Immutability section with Fork-Join checks
  - Added Zone-Based Abstraction Check section with Derrick Brandt attribution
  - Added direct constructor invocation check (bypassing factory methods)
  - Added Verify.Is/parse utilities usage checks
  - Updated `Causes.forValue()` to `Causes.forOneValue()` (deprecated name fix)
  - Enhanced review methodology with zone-based abstraction verification
- Updated series INDEX.md to reflect 10-part structure
- Synced subagents with hivemq-assignment project updates
- Copied updated subagents to system location (~/.claude/agents/)

## [2.0.1] - 2025-11-17

### Fixed
- **Causes API consistency**: Replaced deprecated `Causes.forValue()` with `Causes.forOneValue()` across all documentation
- **Template syntax**: Changed `{}` placeholders to `%s` (String.format syntax) in all Causes factory examples
- **CLAUDE.md API Reference**: Added comprehensive Causes utilities documentation with correct template syntax
- **ValidOrder examples**: Extracted `calculateTotal()` method to follow Single Level of Abstraction principle
- **Error type references**: Renamed `UserLoginError` to `LoginError` to match actual interface definitions
- **UserError interface**: Added `EmailExists` enum constant with consistent naming (`EMAIL_EXISTS`)

## [2.0.0] - 2025-11-13

**Major release: Thread Safety, Concurrency, and Series v2.0.0 (100% Parity)**

### Added

- **Foundational Concepts: Immutability and Thread Confinement**
  - Comprehensive section explaining thread safety model
  - Clear distinction between what MUST be immutable vs what CAN be mutable
  - Thread confinement as key safety mechanism
  - Safe local mutable state example with detailed explanation

- **Promise Resolution and Thread Safety**
  - Documents exactly-once resolution guarantee
  - Explains synchronization point semantics
  - Shows thread-safe resolution with multiple racing threads
  - Details transformation execution order and side effect independence

- **Fork-Join: Independence and Thread Safety unified section**
  - Rewrote to show independence and thread safety as two views of same requirement
  - Added thread safety violation examples (shared mutable state, data races)
  - Enhanced anti-patterns with mutation examples
  - Pattern-specific safety rules inline

- **Thread Safety Quick Reference table** (before Testing Strategy)
  - Comprehensive table for all patterns (Leaf, Sequencer, Fork-Join, Iteration, Condition)
  - Columns: Thread Safety Model, Local Mutable State, Input Data, Result Data
  - Key principles and common mistakes sections
  - Quick lookup for developers

- **Thread Safety notes for each pattern**
  - Leaf: Thread-safe through confinement
  - Sequencer: Safe through sequential execution
  - Iteration: Sequential safe with accumulators, parallel needs immutability
  - Each pattern section now includes thread safety subsection

- **Testing: Mutable test state is acceptable**
  - Explains why mutable test state is safe (single-threaded execution)
  - Example with call log accumulator
  - Clarifies this doesn't violate production immutability rules

- **Series v2.0.0: 100% Parity with CODING_GUIDE.md v2.0.0** (+1,439 lines across all parts)
  - **Part 1: Quick Reference** (+193 lines)
    - Pattern decision tree for selecting correct return type
    - Four Return Kinds reference table
    - Type transformations cheat sheet (Option→Result→Promise)
    - Naming conventions summary (factory methods, validated inputs, zone-based verbs)
    - Positioned after "Setting Up" for immediate use
  - **Part 2: Null Policy** (+237 lines)
    - When null IS acceptable (adapter boundaries only)
    - When null is NOT acceptable (business logic, parameters, returns)
    - `Option.option(nullable)` wrapping pattern
    - Complete examples with repositories and DTOs
  - **Part 2: Error Recovery Patterns** (+172 lines)
    - `.or()`, `.orElse()`, `.recover()` for fallback values
    - Graceful degradation strategies
    - Default values and safe mode examples
    - Multi-level fallback chains
  - **Part 2: Expanded Monadic Composition Rules** (+75 lines)
    - Lambda composition guidelines (what belongs inside/outside)
    - Forbidden patterns (direct field access, nested lambdas)
    - Single pattern per function enforcement
    - Common violations with corrections
  - **Part 2: Pragmatica Core API Reference** (+214 lines)
    - Complete type conversions table
    - Factories (creating instances)
    - Exception handling (lift methods)
    - Validation utilities (Verify.Is predicates)
    - Parse subpackage (JDK wrappers)
    - Aggregation (all/any/allOf)
    - Common methods reference
  - **Part 3: Zone-Based Abstraction Framework** (+62 lines within Single Level of Abstraction)
    - Three zones: Use Case, Orchestration, Implementation
    - Zone-specific verb vocabulary
    - Attribution to Derrick Brandt with link
    - Clear abstraction level boundaries
  - **Part 3: Naming Conventions** (+168 lines)
    - Factory method naming rules
    - Validated input naming (`Valid` prefix)
    - Zone-based verb selection
    - Acronym naming (treat as words: `HttpClient` not `HTTPClient`)
    - Test naming patterns
    - Complete examples for each convention
  - **Part 4: Thread Safety Quick Reference** (+183 lines)
    - Pattern-by-pattern thread safety guarantees
    - Leaf, Sequencer, Fork-Join, Iteration, Condition safety models
    - Common mistakes checklist
    - Independence validation for Fork-Join
    - Mutable state guidelines
  - **Part 6: Module Organization** (+187 lines)
    - Multi-module project structure
    - When to use modules vs single module
    - Gradle and Maven examples
    - Module dependency management
    - Build configuration best practices

### Changed

- **Series restructured from 6 to 9 parts for better learning progression**
  - Part 2 split into 2A (Four Return Types), 2B (Parse Don't Validate), 2C (Error Handling)
  - Part 5 split into 5A (Testing Philosophy), 5B (Testing Practice)
  - Each section now focused and digestible (~450-700 lines vs 2000+)
  - Improved navigation with clear prerequisites and next steps
  - All cross-references updated throughout series
- **Series INDEX.md**: Updated version to 2.0.0 with complete changelog
  - Added all new topics to each part's topic list
  - Updated version history with comprehensive v2.0.0 details
  - Progressive terminology transition documented
  - Thread safety and 100% parity milestones captured
- All pattern sections enhanced with thread safety information
- Zone-based naming integrated throughout series with Derrick Brandt attribution
- Moved basic testing from Part 5 to Part 2 for earlier verification capability

### Fixed

## [1.8.2] - 2025-11-09

**Enhanced documentation for easier adoption**

### Added
- **README: 30-Second Pitch** with before/after code comparison
  - Shows validation hell → parse-don't-validate transformation
  - Concrete example highlighting immediate benefits
  - Positioned at top of README for maximum impact

- **README: Quick Wins section** for incremental adoption
  - Three small changes developers can make today (10 minutes each)
  - Win 1: Convert one value object to parse-don't-validate
  - Win 2: Convert one service method to return Result<T>
  - Win 3: Convert one test to functional assertions
  - Emphasis: "You don't have to rewrite everything"

- **Part 2: Spring to JBCT Translation table**
  - Maps familiar Spring patterns to JBCT equivalents
  - Clear guidance on @Service → use case, @Repository → adapter, etc.
  - Example showing traditional vs JBCT Spring controller
  - Reduces barrier for Spring Boot developers

- **Part 2: "Why Not Java Standard Library?" comparison**
  - Table comparing null, Optional, exceptions, CompletableFuture to JBCT types
  - Shows concrete problems with traditional Java approaches
  - Explains why four types are necessary

- **Part 2: Migration strategy for existing codebases**
  - Three-phase incremental adoption path
  - Keep existing @Valid annotations, add parsing layer
  - Gradual migration from services to value objects
  - Real-world Spring controller example

- **Part 2: Real-world validation examples**
  - Cross-field validation (DateRange with end > start)
  - Dependent validation (password must not contain username)
  - Business rule validation (order total matches line items)
  - Error accumulation with Result.all()

- **Part 2: "When Exceptions Are Still OK" section**
  - Programming errors vs business failures distinction
  - Legitimate exception uses (IllegalArgumentException, framework boundaries)
  - Clear table showing when to use Result vs exceptions

- **Part 2: Basic testing moved forward from Part 5**
  - Functional assertion pattern (onSuccess/onFailure)
  - Examples for Result, Promise, and Option
  - Test naming convention (methodName_outcome_condition)
  - Allows developers to verify code immediately after learning concepts

- **Part 2: Pragmatica Core Quick Reference**
  - Common imports and method cheat sheet
  - Frequently used patterns with descriptions
  - Positioned after validation utilities section

- **Part 3: "Why This Rule Exists" section for Single Pattern Per Function**
  - Shows concrete pain points of mixing patterns
  - Testing brittleness, debugging confusion, code review issues
  - Demonstrates benefits of separation

- **Part 1: Evaluation Framework worked example**
  - Complete analysis of @Transactional vs explicit transactions
  - Applies all 5 criteria with scoring
  - Shows how every JBCT decision is made objectively

### Changed
- **Progressive "Smart Wrapper" → "monad" terminology** across series
  - Part 1: 90% "Smart Wrapper", 10% "monad" (gentle introduction)
  - Part 2: 70% "Smart Wrapper", 30% "monad" (building familiarity)
  - Part 3: 50/50 mix with transition statements
  - Part 4: 70% "monad" (primary term established)
  - Parts 5-6: 80-100% "monad" (correct FP terminology)
  - Eliminates FP phobia while teaching correct terminology

- **Part 3: Simplified async iteration example**
  - Replaced complex reduce with simple for-loop version
  - Shows reduce as "alternative" with note: "clarity matters more than cleverness"
  - Makes async iteration immediately understandable

- **Part 1: Added "Try It Now" exercises**
  - After Smart Wrappers introduction
  - Encourages code exploration before moving to Part 2
  - Observation-focused (don't change yet, just notice patterns)

- **Terminology clarifications**
  - Part 2: Added note that "Cause" ≠ exception cause (means "FailureReason")
  - Part 3: Clarified "Leaf" as "(atomic operation with no substeps)"
  - Part 2: First code example shows full imports for API context

- **CODING_GUIDE.md: Major comprehensive improvements (+1074 lines)**
  - Added complete **Foundational Concepts** section (~250 lines)
    - Side effects and purity explanation
    - Composition fundamentals
    - Smart Wrappers (Monads) with "Do, If/When Available" mental model
    - Functional vs imperative comparison
    - Pipes and values mental model
  - Added **Evaluation Framework worked example**
    - Complete @Transactional analysis with 5-criteria scoring
    - Shows objective decision-making process
  - Added **Spring to JBCT Translation** table
    - Maps @Service, @Repository, @Valid, etc. to JBCT equivalents
    - Before/after Spring controller example
    - Reduces adoption friction for Spring Boot teams
  - Added comprehensive **Testing Strategy** section (~580 lines)
    - Problem with traditional component-focused testing
    - Integration-first philosophy with criteria justification
    - Three testing layers (value objects, leaves, use cases)
    - Evolutionary testing process (Phase 1-N)
    - Complex input handling (3 solutions: builders, vectors, factories)
    - Managing large test counts (3 strategies: nested classes, parameterized, file organization)
    - When to write unit tests (clear guidelines)
    - Migration guide from traditional unit testing
  - Added **Real-World Validation Scenarios** (~95 lines)
    - Cross-field validation (DateRange)
    - Dependent validation (password/username)
    - Business rule validation (order totals)
    - Error accumulation with Result.all()
  - Added **Incremental Adoption Strategy** (~95 lines)
    - 4-phase migration path for existing codebases
    - Keep existing validation while adding JBCT
    - Gradual shift from service layer to value objects
    - Timeline guidance (3-6 months)
  - Added **Pragmatica Core Quick Reference** (~45 lines)
    - Common imports cheat sheet
    - Frequently used patterns with descriptions
    - Positioned early for immediate reference
  - All examples updated with commented-out private constructors
    - `// private Email {}  // Not yet supported in Java`
    - Team discipline note about package-private limitation
  - Terminology note added to Smart Wrappers section
    - Explains Smart Wrapper ↔ monad equivalence
    - Connects to broader FP ecosystem

**Impact:** CODING_GUIDE.md evolved from 3076 lines to 4150 lines of comprehensive, reference-quality documentation that bridges theoretical concepts with practical implementation guidance.

## [1.8.1] - 2025-11-08

### Added
- **Syntax highlighting for code blocks** on pragmatica.dev website
  - Integrated highlight.js with GitHub light/dark themes
  - Dynamic theme switching synced with site theme toggle
  - Fixes Firefox rendering issue where Java code blocks appeared as unreadable gray boxes
- **Cross-references between JBCT skill and subagents**
  - Added "When to Use Specialized Subagents" section to skills/jbct/SKILL.md
  - Clear guidance on when to use jbct-coder vs jbct-reviewer vs skill
  - Invocation instructions with Task tool for both subagents
  - Inline tips in workflow and mistakes sections
  - Enhanced External Resources section highlighting subagent capabilities

### Changed
- **All version references updated** from 1.8.0 to 1.8.1
- **Pragmatica Core API corrections** in CLAUDE.md and jbct-coder.md
  - Added missing factory methods: `Option.from(Optional)`, `Result.unitResult()`, `Promise.unitPromise()`
  - Corrected lift methods: removed non-existent `Promise.async(Runnable)`, use `Promise.lift(ThrowingRunnable)` instead
  - Added missing aggregation: `Promise.failAll()`, `Promise.cancelAll()`
  - Added missing callback methods: `.apply()`, `.fold()`, `.withSuccess()`, `.withFailure()`, `.withResult()`
  - Added Promise-specific operations: `.resolve()`, `.succeed()`, `.fail()`, `.cancel()`, `.isResolved()`, `.timeout()`, `.mapResult()`, `.replaceResult()`, `.trace()`
  - Added query and unsafe operations: `.isPresent()`, `.isEmpty()`, `.isSuccess()`, `.isFailure()`, `.unwrap()`, `.expect()`, `.stream()`, `.toOptional()`
- **JBCT Learning Series consistency fixes** (30 improvements across 6 parts)
  - Fixed navigation metadata: Updated parts 1-3 from "of 5" to "of 6", added "Part: 5 of 6" header
  - Fixed API violation: Changed `Verify.Is::minLength` to `Verify.Is::lenBetween` in Part 6
  - Consolidated testing content: Removed duplication from Part 4, standardized to functional assertion style in Part 5
  - Fixed naming convention: Changed all `ValidatedUser` occurrences to `ValidUser` in Part 6
  - Added forward references: Fork-Join (Part 2), package organization (Part 2), exception handling (Parts 2-3-6)
  - Added definitions: Unit type (Part 3), test vectors (Part 5), monad practical usage (Part 1)
  - Added Promise.allOf() to composition cheat sheet (Part 2)

## [1.8.0] - 2025-10-21

### Added
- **Comprehensive Null Policy** across all JBCT documentation
  - Added dedicated "Null Policy" section to CODING_GUIDE.md
  - Added null policy to skills/jbct/fundamentals/four-return-kinds.md with examples and summary table
  - Added null policy to jbct-coder.md with clear rules and patterns
  - Added null policy to jbct-reviewer.md with review checklist
  - Core principle: "Null exists only at system boundaries, business logic uses Option.none()"
  - Defined when null IS acceptable: adapter boundaries (wrapping external APIs, database nullable columns, test inputs)
  - Defined when null is NOT acceptable: business logic returns, component parameters, null checks
  - Pattern guidance: `Option.option(nullable)` at adapter entry, `.orElse(null)` at adapter exit (DB writes only)
- **Structured JBCT Skill for Claude Code**
  - Reorganized skills/jbct/ with progressive detalization structure
  - fundamentals/: four-return-kinds.md, parse-dont-validate.md, no-business-exceptions.md (3 files)
  - patterns/: leaf.md, sequencer.md, fork-join.md, condition.md, iteration.md, aspects.md (6 files)
  - use-cases/: structure.md, complete-example.md (RegisterUser walkthrough) (2 files)
  - testing/: patterns.md (functional assertions, test organization) (1 file)
  - project-structure/: organization.md (vertical slicing) (1 file)
  - Total: 13 detailed markdown files for granular topic access
  - Updated SKILL.md with references to detailed resources
  - Updated README.md with complete structure overview
  - Self-contained package ready for distribution

### Changed
- **All version references updated** from 1.7.0 to 1.8.0

## [1.7.0] - 2025-10-20

### Added
- **proposals/private-record-constructors.md** - JEP proposal for enabling private canonical constructors in records
  - Complete JEP following OpenJDK JEP 2.0 format
  - Motivation: Enable parse-don't-validate pattern with records
  - Examples comparing current workarounds vs proposed feature
  - Integration with value object patterns
- **Factory method anti-pattern guidance** across all documentation
  - Explicit prohibition of nested record implementations in use case factories
  - Clear examples showing wrong (nested record) vs correct (lambda) patterns
  - Added to jbct-coder.md, CODING_GUIDE.md, jbct-reviewer.md
  - Rule: "Records are for data, lambdas are for behavior"

### Changed
- **Use case factory examples** - All examples now use lambda returns instead of nested records
  - jbct-coder.md RegisterUser example fixed
  - CODING_GUIDE.md RegisterUser and GetUserProfile examples fixed
  - series/part-06-production-systems.md RegisterUser and GetUserProfile examples fixed
  - Reduces verbosity from 10+ lines to 5 lines per factory
- **jbct-coder.md Maven preference** - Added explicit instruction to prefer Maven over Gradle
  - Maven marked as "(preferred)"
  - Gradle marked as "(only if explicitly requested)"
- **jbct-reviewer.md build configuration checks**
  - Added Pragmatica Core dependency verification
  - Check for correct groupId, artifactId, version
  - Build configuration added as Critical priority
  - New review section for dependency issues
- **Pragmatica Core dependency specification** - Added Gradle coordinates alongside Maven in all docs
  - README.md, CODING_GUIDE.md, CLAUDE.md
  - Full artifact coordinates: `org.pragmatica-lite:core:0.8.3`
  - Both Maven and Gradle examples provided

### Fixed
- **Terminology consistency** - "Validated Request" → "Valid Request" in CODING_GUIDE.md
- **Grammar improvements** - "the factory method which builds" → "factory method that builds"
- **All version references updated** from 1.6.2 to 1.7.0

## [1.6.2] - 2025-10-19

### Added
- **jbct-reviewer.md** - Claude Code subagent for JBCT-specialized code review
  - Reviews code for JBCT compliance (Four Return Kinds, Parse Don't Validate, No Business Exceptions)
  - Checks structural patterns (Leaf, Sequencer, Fork-Join, Condition, Iteration, Aspects)
  - Validates project structure and naming conventions
  - Enforces testing requirements
  - Provides actionable feedback with severity levels and examples
- **Unit type guidance** in CODING_GUIDE.md, jbct-coder.md, and Critical Rules Checklist
  - Explicit prohibition of `Void` type usage
  - Mandatory use of `Result<Unit>` or `Promise<Unit>` for operations without meaningful return values
  - Use `Result.unitResult()` for successful `Result<Unit>` creation
- **Project Structure & Package Organization** section in jbct-coder.md
  - Vertical slicing architecture guidelines
  - Package naming conventions and placement rules
  - Layer responsibilities (domain, usecase, adapter)
  - Value object, cause, and step placement rules
- **Testing Requirements** section in jbct-coder.md
  - Mandatory tests (value objects, use cases with end-to-end stubs)
  - Recommended tests (complex leaves, adapters)
  - Functional assertion patterns with onSuccess/onFailure
  - Test organization guidelines
- **Website dark mode feature**
  - Manual theme toggle button with localStorage persistence
  - System preference detection via prefers-color-scheme
  - No-flash initialization script
  - Dark mode CSS variables and styles

### Changed
- **README.md AI collaboration section** replaced with Claude Code Subagents section
  - Added download links for jbct-coder.md and jbct-reviewer.md
  - Installation instructions for subagents (~/.claude/agents/)
  - Usage guidance for invoking subagents
- **All version references updated** from 1.6.1 to 1.6.2

## [1.6.1] - 2025-01-17

### Added
- **INVISIBLE_MIDDLE_LAYER.md** - New article explaining architectural philosophy behind the Coding Technology
  - Explains how coordination mechanics disappear into the type system
  - Three-layer architecture model (Business Domain, Coordination, Language/Runtime)
  - Concrete examples comparing traditional, intermediate, and Coding Technology implementations
  - Pattern demonstrations showing how each pattern eliminates middle layer code
  - Business logic visibility analysis with line count comparisons
  - Compiler as coordination engine concept
  - Composability, type-driven coordination, and pattern-combinator mapping explanations
- **usecase-internal-service example** demonstrating internal service patterns

### Changed
- **Naming convention standardization**: Replaced `Validated` prefix with `Valid` prefix throughout all documentation
  - `ValidatedUser` → `ValidUser`
  - `ValidatedCredentials` → `ValidCredentials`
  - `ValidatedRequest` → `ValidRequest` (where applicable)
  - Rationale: `Valid` is concise and conveys the same meaning; `Validated` adds no semantic value
- **Documentation of Valid prefix naming convention** added to:
  - CODING_GUIDE.md (new "Validated Input Naming" section)
  - jbct-coder.md (added to factory naming section)
  - series/part-02-core-principles.md (expanded naming conventions)
  - series/part-04-advanced-patterns.md (added to naming conventions)
- **All version references updated** from 1.6.0 to 1.6.1
- **Pragmatica Core version** updated from 0.8.0 to 0.8.3 in all examples
- **CLAUDE.md API Reference** updated from Pragmatica Core 0.8.0 to 0.8.3
  - Added new convenience methods: `flatMap2()`, `mapToUnit()`
  - Added Run variants: `onPresentRun()`, `onEmptyRun()`, `onSuccessRun()`, `onFailureRun()`, `onResultRun()`
  - Added async variants for Promise: `onSuccessAsync()`, `onSuccessRunAsync()`, etc.
  - Added async predicate filtering for Promise: `filter(Cause, Promise<Boolean>)`
  - Added lift method variants with custom exception mappers
  - Added delayed Promise factory methods: `promise(TimeSpan delay, ...)`
- **jbct-coder.md** updated to v1.6.1
  - Refined lambda constructor rules: prefer `::new`, inline only with captured parameters
  - Added Condition pattern critical rule: routing only, no transformation
  - Clarified Single Level of Abstraction with constructor reference guidelines
  - Updated version references (v1.5.0 → v1.6.1, 0.8.0 → 0.8.3)

## [1.6.0] - 2025-01-10

### Added
- **Conversation style guidelines** in both CLAUDE.md files
  - Extreme brevity principle (no conversational fluff)
  - Action-first execution pattern
  - Question asking guidelines with clear thresholds
  - Read → Act → Verify execution pattern
  - Proactive todo tracking rules
  - Structured response formats with examples
- **Website favicon** generated from pragmatica.png
  - 32x32, 16x16 PNG favicons
  - 180x180 Apple touch icon
  - Integrated into HTML template
- **EXECUTIVE_SUMMARY_SHORT.md** - Condensed 865-word version for publication
  - Maintains structure of full executive summary
  - Includes diagnostic checklist, code example, metrics
  - Suitable for magazine/journal submission (InformationWeek)

### Changed
- Updated website build script to copy image directory to dist
- Updated conversation style from "ask first" to "execute when clear, ask when necessary"

## [1.5.0] - 2025-01-07

### Added
- **EXECUTIVE_SUMMARY.md** - Executive brief for CTOs/VPs (2-3 pages)
  - Diagnostic checklist with 5 friction signals
  - Visual proof with side-by-side code comparisons and cognitive load analysis
  - Observable outcomes with 3 proxy metrics (review efficiency, onboarding speed, structural consistency)
  - Academic foundations (Brooks's Law, Dijkstra's Structured Programming, Miller's Law, Google's consistency findings)
  - Inevitability narrative (AI code generation, distributed teams, rising team sizes)
  - Evidence-based adoption path with micro-evidence collection framework

### Changed
- **Factory pattern clarifications** in CODING_GUIDE.md and TECHNOLOGY.md
  - Value objects (records): serializable data structures
  - Use cases and steps (lambdas): behavioral components created at assembly time
- All EXECUTIVE_SUMMARY links point to pragmatica.dev
- README updated with executive summary reference
- Website build includes EXECUTIVE_SUMMARY.md

## [1.4.0] - 2025-01-07

### Added
- **Static website for pragmatica.dev**
  - Build script to convert markdown to HTML
  - Professional, responsive CSS design
  - HTML templates with navigation
  - Sitemap generation for SEO
  - GitHub Actions CI/CD for automatic deployment
  - Netlify configuration for hosting
  - Complete deployment documentation
  - Local development server support

### Infrastructure
- GitHub Actions workflow for automated deployment to Netlify
- Netlify configuration with security headers and caching
- Cloudflare DNS setup instructions for custom domain

## [1.3.0] - 2025-01-07

### Added
- **New Part 5: Testing Strategy & Evolutionary Approach** in learning series (~3000 lines)
  - Comprehensive evolutionary testing strategy
  - Integration-first philosophy (test composition, not components)
  - Test organization patterns (nested classes, builders, canonical vectors, parameterized tests)
  - Handling complex input objects with test data builders
  - Managing large test counts without drowning in complexity
  - What to Test Where guidelines (value objects, leaves, use cases, adapters)
  - Test utilities and helpers (ResultAssertions, StubBuilders, PromiseTestUtils)
  - Complete worked example (RegisterUser evolutionary testing)
  - Comparison to traditional unit testing
  - Migration guide from traditional to evolutionary testing
- Former Part 5 "Production Systems" is now Part 6
- Cross-references between Part 4, 5, and 6 for testing content

### Changed
- Series expanded from 5 to 6 parts
- Updated INDEX.md with Part 5 description and 6-part structure
- Updated README.md Quick Start with Part 5 link
- Updated all series parts to reflect "X of 6" instead of "X of 5"
- Part 6 testing section now references detailed Part 5 content
- Part 4 "What's Next" now points to Part 5 (Testing Strategy)

### Documentation
- Series version bumped to 1.1.0
- INDEX.md version history updated

## [1.2.0] - 2025-01-06

### Added
- Comprehensive "Naming Conventions" section consolidating all naming guidelines
- Acronym naming convention: treat acronyms as normal words using camelCase (e.g., `HttpClient` not `HTTPClient`)
- Factory method naming guidelines consolidated in dedicated section
- Test naming pattern consolidated in dedicated section
- Cross-references between sections for better navigation
- Attribution to Daniel Moka's LinkedIn post for acronym naming convention

### Changed
- Replaced inline changelog in CODING_GUIDE.md with reference to CHANGELOG.md file
- Improved document structure by consolidating scattered naming conventions

## [1.1.0] - 2025-01-06

### Added
- Evaluation framework section explaining five objective criteria for code decisions
- Criteria justifications for all core concepts (Four Return Kinds, Parse Don't Validate, No Business Exceptions, Single Pattern Per Function, Single Level of Abstraction)
- Rationale subsections for all patterns (Leaf, Sequencer, Fork-Join, Condition, Iteration, Aspects) based on evaluation criteria
- Criteria justification for vertical slicing philosophy in package organization
- Evaluation framework section integrated into all series parts (Part 1-5)

### Changed
- Enhanced CODING_GUIDE.md with objective evaluation framework
- Enhanced all series/*.md files with criteria-based justifications
- Improved documentation clarity by replacing subjective "best practices" with measurable standards

## [1.0.1] - 2025-01-05

### Added
- Adapter leaves framework independence guidance

## [1.0.0] - 2025-01-05

### Added
- Initial release of Java Backend Coding Technology
- Complete coding guide with patterns and principles
- Five-part learning series
- Management perspective document
- Project structure and package organization guide
