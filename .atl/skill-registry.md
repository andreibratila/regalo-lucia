# Skill Registry — lucia-cumple
Generated: 2026-05-11
Source: user-skills only (no project-level skills found)

---

## User Skills

| Skill | Trigger | Path |
|-------|---------|------|
| branch-pr | Creating, opening, or preparing PRs for review | `~/.claude/skills/branch-pr/SKILL.md` |
| chained-pr | PRs over 400 lines, stacked PRs, review slices | `~/.claude/skills/chained-pr/SKILL.md` |
| cognitive-doc-design | Writing guides, READMEs, RFCs, onboarding, architecture, or review-facing docs | `~/.claude/skills/cognitive-doc-design/SKILL.md` |
| comment-writer | PR feedback, issue replies, reviews, Slack messages, or GitHub comments | `~/.claude/skills/comment-writer/SKILL.md` |
| go-testing | Go tests, go test coverage, Bubbletea teatest, golden files | `~/.claude/skills/go-testing/SKILL.md` |
| issue-creation | Creating GitHub issues, bug reports, or feature requests | `~/.claude/skills/issue-creation/SKILL.md` |
| judgment-day | Judgment day, dual review, adversarial review, juzgar | `~/.claude/skills/judgment-day/SKILL.md` |
| skill-creator | New skills, agent instructions, documenting AI usage patterns | `~/.claude/skills/skill-creator/SKILL.md` |
| work-unit-commits | Implementation, commit splitting, chained PRs, keeping tests and docs with code | `~/.claude/skills/work-unit-commits/SKILL.md` |

---

## Compact Rules

### branch-pr
- Every PR MUST link an approved issue (`status:approved`) — no exceptions.
- Branch names: `type/description` matching `^(feat|fix|chore|docs|style|refactor|perf|test|build|ci|revert)\/[a-z0-9._-]+$`.
- Add exactly one `type:*` label per PR.
- Commit messages: `type(scope): description` format (conventional commits).
- No `Co-Authored-By` trailers.
- Run shellcheck on modified scripts before pushing.
- PR body MUST contain: linked issue, type checkbox, summary, changes table, test plan, contributor checklist.

### chained-pr
- Split PRs exceeding 400 changed lines unless maintainer accepts `size:exception`.
- Each PR must be reviewable in ≤60 minutes.
- One deliverable work unit per PR; keep tests/docs with the unit they verify.
- Do not mix Stacked PR and Feature Branch Chain strategies in the same change.
- Feature Branch Chain: create a draft/no-merge tracker PR; children target the tracker.
- Treat polluted diffs as base bugs — retarget or rebase before review.

### cognitive-doc-design
- Lead with the answer: put decision, action, or outcome first.
- Use progressive disclosure: happy path → details → edge cases → references.
- Prefer tables, checklists, and examples over dense prose.
- For PRs: state what to review first and what is intentionally out of scope.
- Link previous and next PR when work is chained.
- Default structure: title, one-para summary, quick path, details table, checklist, next step.

### comment-writer
- Start with the actionable point — do not recap the whole PR before feedback.
- Keep it short: 1–3 paragraphs or a tight bullet list.
- Give the technical reason when requesting a change.
- Comment on the highest-value issue, not every tiny preference.
- Match thread language; use Rioplatense voseo in Spanish threads.
- No em dashes; use commas, periods, or parentheses instead.

### go-testing
- Prefer table-driven tests with `t.Run(tt.name, ...)` for multiple cases.
- Test behavior and state transitions, not implementation trivia.
- Use `t.TempDir()` for filesystem tests; never use a real home directory.
- Keep integration tests skippable with `testing.Short()`.
- For Bubbletea: test `Model.Update()` directly for state; use `teatest` for interactive flows.
- Golden files must be deterministic; update only via `-update` flag, then rerun without it.
- Use small mocks/interfaces at system/command execution boundaries.

### issue-creation
- Blank issues are disabled — MUST use a template (bug report or feature request).
- Every issue gets `status:needs-review` automatically on creation.
- A maintainer MUST add `status:approved` before any PR can be opened.
- Questions go to Discussions, not issues.
- Search for duplicates before creating a new issue.

### judgment-day
- Resolve project skills before launching judges; inject the same compact rules into both judge prompts.
- Launch two blind judges in parallel with identical target and criteria — never review yourself.
- Classify warnings as `WARNING (real)` only if normal intended use can trigger them; otherwise downgrade to INFO.
- Ask before fixing Round 1 confirmed issues.
- After any fix agent runs, re-launch both judges in parallel before commit/push/done.
- Terminal states: `JUDGMENT: APPROVED` or `JUDGMENT: ESCALATED` only.
- After 2 fix iterations with remaining issues, ask the user whether to continue.

### skill-creator
- A skill is a runtime instruction contract for an LLM — not human documentation.
- Target 180–450 tokens in the skill body; recommended max 700, hard max 1000.
- `description` MUST be one physical line, quoted, YAML-safe, ≤160 chars (hard max 250), trigger words first.
- Do not add a `Keywords` section; preserve trigger words in `description`.
- References must point to local files only.
- Frontmatter MUST include: `name`, `description`, `license`, `metadata.author`, `metadata.version`.
- Sections order: Activation Contract, Hard Rules, Decision Gates, Execution Steps, Output Contract, References.

### work-unit-commits
- A commit represents a deliverable behavior, fix, migration, or docs unit — not a file type.
- Keep tests with the behavior they verify in the same commit.
- Keep docs with the user-visible change they explain.
- Each commit should leave the repo in a meaningful state and be rollback-safe independently.
- If SDD tasks forecast >400-line change, group commits into chained PR slices before implementation.
- SDD workload guard applies: follow `delivery_strategy` from sdd-tasks for `ask-on-risk`, `auto-chain`, `single-pr`, or `exception-ok`.

---

## Convention Files (Global)

| File | Path |
|------|------|
| CLAUDE.md (global) | `~/.claude/CLAUDE.md` |
| engram-convention.md | `~/.claude/skills/_shared/engram-convention.md` |
| openspec-convention.md | `~/.claude/skills/_shared/openspec-convention.md` |
| persistence-contract.md | `~/.claude/skills/_shared/persistence-contract.md` |
| skill-resolver.md | `~/.claude/skills/_shared/skill-resolver.md` |

### Key CLAUDE.md Conventions
- Conventional commits only — no AI attribution or Co-Authored-By.
- CLI tools: bat, rg, fd, sd, eza (not cat/grep/find/sed/ls).
- Default to short answers; one question at a time; wait before continuing.
- Architecture: Clean/Hexagonal/Screaming, atomic design, container-presentational.
- Language: match user; Rioplatense Spanish (voseo) for Spanish conversations.
- Engram memory: ALWAYS ACTIVE — proactively save decisions, bugs, discoveries, conventions.
