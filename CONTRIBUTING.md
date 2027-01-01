# How to take part

## Four ways

1. **Ask.** Open an issue. A question needs no answer ready.
2. **Propose.** Find an experiment on the page, press "Copy it as a proposal", and add your claim and what would prove it wrong.
3. **Repeat.** Run the experiment of somebody else with other seeds or your own program. Say what you find, above all if it is different.
4. **Improve.** Change the model, the page or the texts with a pull request.

If you do not use GitHub often, an issue is enough: somebody will help to turn it into a proposal. English is the common language here, and it does not need to be perfect.

## Six rules

1. **Say how you know.** Each claim is *documented*, a *reasonable inference* or *not specified*.
2. **Say what would prove you wrong.** A claim that nothing could contradict is not tested here.
3. **Nobody reviews their own work.** A claim is *verified* only by somebody who did not make it, with a name and a date.
4. **A "no" is a result.** Ideas that fail stay in the repository with their numbers.
5. **Only an invented city.** No names of real streets, cities, institutions, suppliers or products, and no data about real people or real installations. This also protects places that we could describe badly.
6. **Only what is yours to give.** Share texts, data and programs that you wrote or whose licence allows it, and name the source.

Do not send weaknesses of real traffic systems here. Report them to whoever runs the system.

## The life of a claim

| Status | Meaning |
|---|---|
| `evidence_required` | where every claim begins |
| `partial` | some evidence, not enough; the next step is written down |
| `hold` | something missing or contradictory blocks it |
| `fail` | examined, and it does not stand |
| `verified` | reviewed by somebody else, under stated conditions |
| `eligible` | it may enter the next review. **It never means permission to control a street** |

Claims move in both directions.

## Before a pull request

```
python -m citylab check
python -m unittest discover tests
```

- If you changed `city/city.json` or `faults/effects.json`: `python -m citylab build`.
- If you changed the model: change `citylab/engine.py` and `web/engine.js` together, run `python tests/make_expected.py`, open `tests/compare.html`, and explain why the results changed.

By contributing you accept the licences of this repository: Apache 2.0 for code, CC BY 4.0 for texts. Your name stays on your proposal. Please read the [code of conduct](CODE_OF_CONDUCT.md).
