// Made by 'python -m citylab build'. Do not edit.
var LAB = {
 "city": {
  "note": "An invented corridor. It describes no real street, city, supplier or product.",
  "link_seconds": 45,
  "link_capacity": 40,
  "cycle": 90,
  "main_green": 50,
  "clearance": 5,
  "side_green": 30,
  "walk": 15,
  "headway": 2,
  "flash_headway": 6,
  "flash_ped_wait": 10,
  "local_offset_error": 30,
  "late_clock_seconds": 20,
  "lost_green_seconds": 16,
  "restart_seconds": 6,
  "duration": 5400,
  "warmup": 900,
  "nodes": [
   {
    "name": "Mill Street",
    "system": "A",
    "offset": 0,
    "ped_factor": 1
   },
   {
    "name": "Station Square",
    "system": "A",
    "offset": 45,
    "ped_factor": 3
   },
   {
    "name": "Garden Street",
    "system": "A",
    "offset": 0,
    "ped_factor": 1
   },
   {
    "name": "Bridge Street",
    "system": "A",
    "offset": 45,
    "ped_factor": 1
   },
   {
    "name": "Library Street",
    "system": "A",
    "offset": 0,
    "ped_factor": 2
   },
   {
    "name": "Tower Street",
    "system": "A",
    "offset": 45,
    "ped_factor": 1
   },
   {
    "name": "School Street",
    "system": "B",
    "offset": 0,
    "ped_factor": 8
   },
   {
    "name": "Harbour Street",
    "system": "B",
    "offset": 45,
    "ped_factor": 1
   },
   {
    "name": "Clinic Street",
    "system": "B",
    "offset": 0,
    "ped_factor": 2
   },
   {
    "name": "Park Street",
    "system": "B",
    "offset": 45,
    "ped_factor": 1
   },
   {
    "name": "Forge Street",
    "system": "B",
    "offset": 0,
    "ped_factor": 1
   },
   {
    "name": "Hill Street",
    "system": "B",
    "offset": 45,
    "ped_factor": 1
   }
  ],
  "main_street": "Market Street",
  "scenarios": {
   "morning": {
    "title": "Morning peak",
    "east": 720,
    "west": 540,
    "side": 270,
    "ped": 30
   },
   "midday": {
    "title": "Midday",
    "east": 480,
    "west": 480,
    "side": 200,
    "ped": 30
   },
   "quiet": {
    "title": "Quiet evening",
    "east": 240,
    "west": 240,
    "side": 90,
    "ped": 12
   }
  }
 },
 "effects": [
  {
   "id": "none",
   "title": "No effect",
   "controller": "The fault is hidden or corrected before it reaches the lamps.",
   "street": "Nothing changes.",
   "layer": "physical",
   "question": "Would anyone know that a fault was there?"
  },
  {
   "id": "local_plan",
   "title": "Fallback to the local plan",
   "controller": "The controller notices a problem, leaves the coordinated plan and runs its own fixed plan, 30 seconds out of step.",
   "street": "The lights are safe, but the green wave breaks at this intersection.",
   "layer": "application",
   "question": "Is the fallback reported, or does it stay for months?"
  },
  {
   "id": "comm_loss",
   "title": "Link lost for a whole system",
   "controller": "Every controller of the same system falls back to its local plan, all with the same error.",
   "street": "The green wave breaks at the boundary between system A and system B.",
   "layer": "infrastructure",
   "question": "Who is responsible at the boundary?"
  },
  {
   "id": "late_clock",
   "title": "Clock 20 seconds late",
   "controller": "Every device works, but one clock is wrong.",
   "street": "The green arrives after the vehicles.",
   "layer": "infrastructure",
   "question": "Which indicator would reveal it?"
  },
  {
   "id": "false_zero",
   "title": "Detector that reports zero",
   "controller": "A broken detector says that no vehicle is waiting, and the side green is skipped unless a pedestrian calls.",
   "street": "Side-street drivers wait for a green that does not come.",
   "layer": "data",
   "question": "Can the system tell 'no vehicle' from 'no information'?"
  },
  {
   "id": "flagged_silence",
   "title": "Detector that says it does not know",
   "controller": "The same broken detector is marked as 'no information', so the side green is always given.",
   "street": "Side-street drivers are served; some green may be wasted.",
   "layer": "data",
   "question": "What does the honest answer cost?"
  },
  {
   "id": "flash",
   "title": "Flashing lights",
   "controller": "The controller stops the plan and flashes.",
   "street": "Every approach gives way, and pedestrians cross without a signal.",
   "layer": "physical",
   "question": "Safe for whom?"
  },
  {
   "id": "stuck_main",
   "title": "Stuck on main green",
   "controller": "The phase never changes.",
   "street": "The avenue looks perfect while the side street and pedestrians wait.",
   "layer": "application",
   "question": "Would the average delay show it?"
  },
  {
   "id": "stuck_side",
   "title": "Stuck on side green",
   "controller": "The phase never changes.",
   "street": "The avenue fills up and the queue can block the intersections before it.",
   "layer": "application",
   "question": "Where did the queue begin?"
  },
  {
   "id": "conflict",
   "title": "Conflicting greens, not stopped",
   "controller": "A wrong output reaches the lamps and nothing checks it.",
   "street": "Both streets have green. The delays may look normal; the danger does not appear in them.",
   "layer": "physical",
   "question": "Which number reports danger and not delay?"
  },
  {
   "id": "conflict_caught",
   "title": "Conflicting greens, stopped by a monitor",
   "controller": "A separate monitor sees both greens and forces flashing after one second.",
   "street": "One second of danger, then flashing lights.",
   "layer": "physical",
   "question": "Who checks the monitor?"
  },
  {
   "id": "brief",
   "title": "One wrong second",
   "controller": "The lamps are wrong for a second, then the plan goes on.",
   "street": "One second of red for everybody; almost nobody notices.",
   "layer": "physical",
   "question": "Is a fault that heals itself ever reported?"
  },
  {
   "id": "conflict_once",
   "title": "Conflicting greens for one second",
   "controller": "A wrong output reaches the lamps and is corrected one second later.",
   "street": "Both streets have green for a second.",
   "layer": "physical",
   "question": "How long must a danger last to be counted?"
  },
  {
   "id": "stuck_red",
   "title": "Stuck on red",
   "controller": "The program still runs, but always asks for red.",
   "street": "Nobody has green, on either street.",
   "layer": "application",
   "question": "Who notices a controller that is alive and wrong?"
  },
  {
   "id": "short_clearance",
   "title": "No red between the greens",
   "controller": "A time of the plan is wrong: the side green lasts until the avenue green.",
   "street": "The last vehicle and the last pedestrian have no time to clear. The delays do not show it.",
   "layer": "application",
   "question": "Who checks the time between two greens?"
  },
  {
   "id": "wrong_plan",
   "title": "Plan with a wrong time",
   "controller": "A time of the plan is wrong: the avenue green ends 16 seconds early, with red in its place.",
   "street": "The avenue loses a third of its green in every cycle.",
   "layer": "application",
   "question": "Who would compare the plan that runs with the plan that was approved?"
  },
  {
   "id": "restart",
   "title": "Restart after an alert",
   "controller": "Two processors disagree: a separate circuit forces red, loads the program again and restarts it.",
   "street": "Six seconds of red for everybody, then the plan goes on.",
   "layer": "physical",
   "question": "How many restarts in a day should call a technician?"
  }
 ]
};
