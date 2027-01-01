# 0001: A detector that says it does not know

*A worked example, to show what a proposal looks like. Simulated.*

**The idea.** A broken detector on Bridge Street can do two things. It can report zero vehicles, which looks like good news. Or it can be marked as "no information", and the controller then gives the side street its green every time.

**The claim.** With the detector marked, people on the side streets wait less in total, and the avenue pays less than they gain.

**What we found.** Midday, 30 minutes of fault, ten seeds, all twelve intersections together:

| | read as zero | marked as unknown |
|---|---|---|
| total wait on the side streets | 224.5 hours | 195.9 hours |
| longest wait on a side street | 759 s | 94 s |
| total wait on the avenue | 43.1 hours | 43.1 hours |
| total wait on foot | 77.3 hours | 76.9 hours |

The claim stands in this model.

**Why to doubt it.** The avenue loses *nothing at all*. That is too good: in this city the green wave is perfect, so the extra green that the broken detector gives to the avenue is never used. Where vehicles turn or arrive at random, the avenue would pay something.

**What we do not know.** How a controller finds out that its detector is broken. Here it simply knows.

**Next step.** Repeat it with a less perfect green wave. Somebody other than the author should do it.
