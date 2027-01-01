# Open questions

Nobody here has the answer yet. Take one, change it, or add yours.

1. **The danger that no delay shows.** With both greens on, the mean wait can stay normal. Which indicator, cheap enough for a real control room, would reveal it in less than ten seconds?
2. **The honest detector.** A detector that says "I do not know" serves the side street and wastes some green. When is honesty worth its cost? The [first proposal](../proposals/0001-honest-detector/README.md) begins here.
3. **The boundary.** System A and system B meet between Tower Street and School Street. If the link fails on one side only, who should act, and what should the other side do?
4. **The silent fallback.** A controller that returns to its own plan is safe and slightly worse. How long can it stay so before anyone notices, and whose task is it to look?
5. **Who checks the checker?** A monitor cuts a conflict to one second. What if the monitor is the broken part?
6. **The person who gives up.** Somebody who waits fifteen minutes on foot will cross on red or go home. How should the model count them?
7. **The price of protection.** Protecting a processor costs area and time. At which intersection, if any, is it worth it, and who decides?
8. **Explaining a No-Go.** An idea was tested and rejected. How do you tell the city in one page?

Questions 5 and 7 need more campaigns of the signal program on the simulated processor: see [`faults/`](../faults/README.md).
