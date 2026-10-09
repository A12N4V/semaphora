Run the Semaphora UX audit loop.
1. Use the `run` skill to start Studio (static) and Local (`node local-edition/server.mjs`).
2. With Playwright and the preinstalled Chromium, capture each primary view at 360 px and 1280 px, light and dark, and check for horizontal overflow.
3. Have the design-steward agent review the screenshots and markup against the `semaphora-design` skill. Count primary actions per Simple view (at most four).
4. Run an accessibility scan if axe-core is available. Otherwise check contrast and focus manually.
5. Write findings to `research/reports/YYYY-MM-DD-ux-audit.md`. File small fixes as proposals for the Build team.
