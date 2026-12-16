# AI usage record

| Date | Part | What AI did | What the team did |
|---|---|---|---|
| 2026-12-14 | Project plan | Claude Code suggested the research question, scope and stack | Chose to keep the encrypted message, rejected Grover and real IBM hardware, required Qiskit to run live in a backend |
| 2026-12-14 | Architecture diagram | Claude Code drew it | To fill in after review |
| 2026-12-14 | `quantum/bb84.py`, `quantum/test_bb84.py` | Claude Code wrote the code and tests | To fill in after running and reviewing it |
| 2026-12-14 | Eve in `quantum/bb84.py`, new tests, `quantum/compare_eve.py` | Claude Code wrote the code and tests, and checked the results against slide 25 | To fill in after running and reviewing it |
| 2026-12-14 | Noise in `quantum/bb84.py`, new tests, `quantum/compare_noise.py` | Claude Code suggested depolarizing noise and the four levels, and wrote the code and tests | Agreed to the noise type and levels. Review to fill in |
| 2026-12-14 | `quantum/experiments.py`, `quantum/plots.py`, graphs 1 and 2 | Claude Code wrote and ran the experiments, drew the graphs, and checked that the simulator randomness is independent | Agreed to compare 8% and 11% cutoffs. The team writes what the graphs mean |
| 2026-12-14 | `web/src/lib/cascade.ts`, `web/src/lib/safe-key.ts`, tests, safe key experiment, graph 3 | Claude Code rewrote Cascade and Toeplitz from the old project, replaced the fixed 64-bit margin with a key length formula, ran the experiment and fixed a Cascade failure at low error rates | Asked how the false alarm rate is known and answered questions on graphs 1 and 2. The team writes what graph 3 means |
| 2026-12-14 | `quantum/server.py`, `quantum/test_server.py`, `README.md` | Claude Code wrote the backend, tests and README | Decided that the website must run Qiskit live. Review to fill in |
| 2026-12-14 | Website in `web/src/app` and `web/src/components`, `web/src/lib/api.ts`, `web/src/lib/message.ts`, circuit drawing in `quantum/server.py` | Claude Code designed and wrote the pages and tested them in Chrome | Chose a smaller three-page site with the encrypted message. The team writes the graph explanations in `web/src/app/results/page.tsx` |
| 2026-12-14 | Website redesign, photon animation, "How the key was made" section, extra Cascade passes | Claude Code chose the airmail design, wrote the code, and fixed a Cascade failure that hit about 1 run in 20 at 2% noise | Asked for a less generic design, a background animation, and visible Cascade and Toeplitz steps |
| 2026-12-14 | `web/src/components/controls.tsx` | Claude Code wrote the custom sliders and option buttons | Noticed the default controls did not match the design |
| 2026-12-16 | `docs/TEAM.md`, team architecture diagram | Claude Code suggested how to split the code and wrote the guide and diagram | Tha Bunnaroth asked for one part per teammate and gave the team list |
| 2026-12-16 | Backend tests, `ALLOWED_ORIGINS`, end-to-end test, team swap | Claude Code wrote the tests and the setting, and updated the team guide and diagram | Tha Bunnaroth swapped Try Bunheng and Son Nevaly, and chose to own the whole system and the end-to-end test |
