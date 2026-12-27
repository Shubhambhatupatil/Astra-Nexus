# ASTRA NEXUS

Founder: Shubham Bhatu Patil. Phase 1: interactive procedural galaxy.

## Run locally
Do not double-click index.html (modules are blocked on file://). In this folder run
`python -m http.server 8000` and open http://localhost:8000

## Deploy
1. On GitHub (Shubhambhatupatil), create a public repository named `astra-nexus`.
2. Add file > Upload files: drag in the CONTENTS of this folder, keeping css/ and js/. Commit.
3. If `.nojekyll` was skipped, use Add file > Create new file, name it `.nojekyll`, commit.
4. Settings > Pages > Deploy from a branch > `main`, `/ (root)` > Save.
5. After a few minutes open https://shubhambhatupatil.github.io/astra-nexus/
To update, upload the changed files again and commit.

## Known limitations
- The galaxy is decorative, with rigid rotation. It is not an astrophysical model.
- Needs WebGL and internet access (Three.js 0.160.0, MIT license, from jsDelivr).
- Star selection and other labs are not built yet.

## Checkpoint
Done: index.html, css/style.css, js/app.js, js/engines/galaxy.js.
Decisions: static site, ES modules, import map, hash navigation.
Next: Phase 2, solar system in js/engines/solar-system.js.
