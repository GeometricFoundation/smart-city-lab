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

- [`effects.json`](effects.json): eleven things that the lights can do, from "no effect" to "both greens, not stopped".
- The street side: `python -m citylab outcomes FILE --node 7` gives the mean change **per fault**.
- [`outcomes.example.json`](outcomes.example.json): the format, with **invented counts**. It says nothing about any processor.

## What is missing

1. A small signal program in C: clock, plan, detector, lamp outputs.
2. The same program on the plain processor, on two processors that check each other (lockstep), and on the design that guards its restore point with a torus.
3. Fault campaigns with that program, in [fpga-fi-docker](https://github.com/GeometricFoundation/fpga-fi-docker).
4. A rule, written **before** the campaigns, that turns each ending of the program into one effect.

The results already published there come from other programs (a checksum, a matrix product and a sort). **They do not apply to a traffic light**, which runs for ever, reads inputs and drives outputs. New campaigns are needed.

## The format

`smart-city-outcomes/1`, checked by `python -m citylab check`:

| Field | Meaning |
|---|---|
| `kind` | `example` for invented counts, `simulated` for real campaigns |
| `program` | the program that was running |
| `source` | for simulated files: repository, full commit, command, SHA-256 of the raw results |
| `campaigns` | for each: `protection`, `fault`, `seed`, `runs`, and `effects` with the count of each ending |

The counts of a campaign must add up to its runs: an ending that fits no effect cannot be left out in silence. If one appears, add an effect.

## Two warnings

- **A mean per fault is not a risk.** It does not say how often faults come. To compare protections, remember that a larger circuit is also hit more often.
- **"0 wrong" is a count, not a promise.** Write the number of runs beside it.
