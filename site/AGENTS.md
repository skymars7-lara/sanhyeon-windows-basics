# Prototype Instructions

User decisions: ponytail full for coding; do not change model names. Title: 산현중 1학년 윈도우 기본기능 정복하기. Selected title: second displayed design, pixel quest with white Persian cat holding a tablet; use assets/title.png intact. Public Windows notebooks without a Windows password, Google Chrome, @goedu.kr accounts for real-service exercises only. No app login, no progress persistence, all 18 lessons immediately selectable. Feedback may live in memory only. Never collect real passwords or send practice emails. Publish via GitHub Pages as authorized; preserve Sites compatibility.

The user dislikes scrolling. Home must fit one viewport: selected title artwork, one lesson dropdown, and one start-from-beginning button. No course-card grid or long list on home. Use dropdown navigation inside lessons; keep missions short and step-based. Do not shrink text just to hide overflow. Artwork is now losslessly encoded as assets/title.webp and assets/moa.webp.

Home artwork must fill the viewport without an outer card frame or margins. Put only the lesson dropdown and start button in a compact overlay at the bottom. The title asset now contains the cat speech bubble with exact text: 윈도우는 처음이지? 함께하자. Preserve title and cat visibility on notebook viewports.

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.
