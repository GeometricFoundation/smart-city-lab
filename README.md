# Smart City Lab

**An invented city where ideas, and faults, can be tried before anyone touches a real street.**

**[Open the laboratory](https://geometricfoundation.github.io/smart-city-lab/)**, choose an intersection and break its traffic controller. The page shows what happens to drivers and pedestrians, beside the same demand without the fault, and what each number can hide.

> **Simulated only.** The city is invented. The faults are imposed by hand. Nothing here was measured on a real street or a real controller, and nothing here may be used to control one.

## Why

A smart city is often judged by its averages. In this city, two streets can have green at the same moment while the mean wait stays as good as before. The danger is not in that number. We want to know which questions reveal it, and who should ask them.

## Take part

You do not need to write programs. Engineers, planners, lawyers, doctors, teachers and citizens see different things at the same corner.

| You have | Do this |
|---|---|
| a question | open an issue, "Ask a question" |
| an idea to test | open an issue, "Propose an idea", or add a folder in [`proposals/`](proposals/README.md) |
| a fault we forgot | open an issue, "Describe a fault" |
| doubts about a result | repeat it and say what you find: a repetition is a contribution |

Start from the [open questions](docs/open-questions.md). The rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Run it

The page needs no installation. For the commands: Python 3.10 or later, no packages.

```
python -m citylab run --effect stuck_main --node 7     one fault, beside the same demand without it
python -m citylab check                                check every contribution
python -m unittest discover tests                      test the simulator
```

## What is inside

| Folder | What it holds |
|---|---|
| [`docs/`](docs/method.md) | the method, the model and its limits, the open questions |
| `city/` | the invented corridor: twelve intersections, two systems, one boundary |
| `citylab/`, `web/` | the simulator, in Python and in JavaScript. The two must give identical results |
| [`faults/`](faults/README.md) | from a fault in a processor to an effect on the street |
| [`evidence/`](evidence/README.md) | one record for each claim, with ten fields |
| [`gates/`](gates/README.md) | what blocks the next step, and the risks |
| [`proposals/`](proposals/README.md) | the ideas, each with a result that anyone can reproduce |

## The link with fault injection

In [fpga-fi-docker](https://github.com/GeometricFoundation/fpga-fi-docker) we put faults in a simulated RISC-V processor and count what happens to its programs. Here we ask the next question: **what would the same fault do to people at a crossing?**

The link works. A [signal program](https://github.com/GeometricFoundation/fpga-fi-docker/tree/main/signal) runs on a simulated processor, and the endings of its first 24,000 faults are in `faults/outcomes.signal.json`. Anybody can repeat them, but nobody outside the project has done it yet, so this laboratory makes no claim about the safety of any processor. The plan is in [`faults/`](faults/README.md).

## State

| | |
|---|---|
| Invented city, page, two simulators | working, tested against each other |
| Rules, records, gates, proposals | ready, one worked example |
| Signal program on the simulated processor | first campaigns public, waiting for somebody else to repeat them |
| Comparison of the traffic model with published data | to be done |

## Licence and citation

Code: [Apache 2.0](LICENSE). Texts: [CC BY 4.0](LICENSE-TEXTS.md). To cite, see [CITATION.cff](CITATION.cff).

The method comes from the open course by Massimo Medesani, *Systems Architecture and Evidence-Based Methodology for Smart Cities*, [doi:10.5281/zenodo.25684031](https://doi.org/10.5281/zenodo.25684031).
