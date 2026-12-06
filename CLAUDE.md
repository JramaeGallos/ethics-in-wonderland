# IS201 Ethics in Wonderland: simulator site

Before any work, read these two files:
1. `../README.md`: the decision log, which is the source of truth for what to build.
2. `../DEVELOPMENT.md`: the task list. Follow its resume protocol: continue from the first unchecked task, then tick it, log it and commit.

Rules:
- Use plain HTML, CSS and JS with classic scripts. No build step.
- Never invent values for pending items. Use the pending pattern described in DEVELOPMENT.md.
- Preview with `preview_start {name: "site"}` from `.claude/launch.json` (port 5501). If a different config name starts, stop it.
- Ask the user before creating or pushing the GitHub repo.
