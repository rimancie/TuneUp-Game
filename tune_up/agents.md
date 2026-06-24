# Agent guide

## What this is

Logic Shooter - Endless Survival — stack `vanilla`.

## Preserve

- (none yet)

## Stack

- `vanilla`
- Patch incrementally; do not greenfield rewrite working systems.

## Patch policy

- **mode:** incremental
- **max_change:** 85
- **max_change_protected:** 75
- **replace_paths:** none
- **strict_regression:** true

## Phases

## Phases

- **Active:** Phase 1 (in progress)
- **Phase 1:** script.js, config.js, index.html, styles.css, agents.md, utils/scores.js
- **Deferred:** —

## File tasks

## File tasks

### agents.md
- [ ] Implement agents.md

### config.js
- [ ] Implement config.js

### index.html
- [ ] Implement index.html

### script.js
- [x] merge the 80 new questions into baseQuestions, then fix the nextQuestion()` / pool logic to prevent reshuffling mid

### styles.css
- [ ] Implement styles.css

### utils/scores.js
- [ ] Implement utils/scores.js

## Assets

- Project keys only: `iris_code_import_library` / `iris_code_asset_fetch_url` → `IrisAssetLoader`.
- Never `https://iris.finalmoment.ai` or `/textures/...` in source (patch blocked).

## User rules

- Enhancement only: add features without removing working visuals or gameplay.

## Build notes

- After adding durable systems, append them under ## Preserve.
- Approved plan synced — follow ## Phases and ## File tasks for build scope.
- Phase 1 build batch saved — continue deferred paths in a follow-up build if listed.
