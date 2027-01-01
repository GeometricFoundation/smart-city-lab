# From a fault in a processor to a street

```
one bit changes in a processor        simulated in fpga-fi-docker
        |
the signal program ends in some way   counted: an outcomes file
        |
the lights do something               one of the effects in effects.json
        |
people wait, or are in danger         simulated here
```

## What exists

- [`effects.json`](effects.json): seventeen things that the lights can do, from "no effect" to "both greens, not stopped".
- The street side: `python -m citylab outcomes FILE --node 7` gives the mean change **per fault**.
- [The signal program](https://github.com/GeometricFoundation/fpga-fi-docker/tree/main/signal), in fpga-fi-docker: one intersection in C, its simulator, and the [rule](https://github.com/GeometricFoundation/fpga-fi-docker/blob/main/signal/RULE.md) that turns what the lamps do into one effect, written before the campaigns.
- [`outcomes.signal.json`](outcomes.signal.json): the first campaigns of that program, on a plain Ibex processor and on two that check each other (lockstep), which then either flash or restart. Nobody outside the project has repeated them yet: hold H-001 stays in force.
- [`outcomes.example.json`](outcomes.example.json): the format, with **invented counts**. It says nothing about any processor.

## What is missing

1. Somebody else who repeats those campaigns.
2. The same program on the design that guards its restore point with a torus.
3. Faults that do not pass, and faults in the memory, in the inputs and in the lamp outputs.

The results already published there come from other programs (a checksum, a matrix product and a sort). **They do not apply to a traffic light**, which runs for ever, reads inputs and drives outputs. New campaigns are needed.

## The format

`smart-city-outcomes/1`, checked by `python -m citylab check`:

| Field | Meaning |
|---|---|
| `kind` | `example` for invented counts, `draft` for campaigns that cannot be repeated by others yet, `simulated` for campaigns with a public simulator |
| `program` | the program that was running |
| `source` | for simulated files: repository, full commit, command, SHA-256 of the raw results; for drafts: command and SHA-256 |
| `campaigns` | for each: `protection`, `fault`, `seed`, `runs`, and `effects` with the count of each ending |

The counts of a campaign must add up to its runs: an ending that fits no effect cannot be left out in silence. If one appears, add an effect.

## Two warnings

- **A mean per fault is not a risk.** It does not say how often faults come. To compare protections, remember that a larger circuit is also hit more often.
- **"0 wrong" is a count, not a promise.** Write the number of runs beside it.
