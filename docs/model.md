# The model and its limits

The corridor is small on purpose: one person can read the whole simulator, [`citylab/engine.py`](../citylab/engine.py), in an evening.

## What it does

- Market Street crosses twelve side streets. The first six intersections belong to system A, the others to system B.
- Time moves one second at a time, for 90 minutes. The first 15 minutes are not counted.
- The lights repeat every 90 seconds: 50 of green for the avenue, 5 all red, 30 for the side street, 5 all red. People on foot cross the avenue in the first 15 seconds of the side green.
- If nobody is waiting on the side street at the moment of the change, the avenue keeps its green.
- Neighbouring lights are half a cycle apart, and the road between them takes 45 seconds: this makes a green wave in both directions.
- One vehicle enters every two seconds of green, and every six seconds when the lights flash. A road holds 40 vehicles; when it is full, the intersection before it is blocked.
- The fault begins after 30 minutes. When a fault changes the plan, there are 5 seconds of all red first, except for conflicting greens.
- Demand depends only on the seed. The same seed gives the same people with and without the fault, so the difference comes from the fault.

All sums are whole numbers, so the results are the same on every computer. The Python and JavaScript versions are compared on 37 cases.

## What it does not do

- **Nobody turns.** Vehicles on the avenue stay on it; vehicles on side streets cross it and leave.
- **Nobody adapts.** Drivers do not change road, and people on foot do not cross on red, however long they wait.
- **No accidents.** We count seconds with both greens and the vehicles that enter. We do not say how many collisions would follow.
- **Flashing is crude.** Each approach gets the same slow rate, whatever the others do.
- **The numbers of the city are invented.** They are plausible; they were not fitted to any place.
- **No frequency of faults.** The model says what follows a fault, never how often it comes.

A better model is welcome if it stays readable, or if it is kept beside this one and compared with it.
