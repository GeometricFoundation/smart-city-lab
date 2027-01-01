# Proposals

One idea, one folder: `0002-a-short-name`, with two files.

- `proposal.json`: the claim, the experiment and its result.
- `README.md`: the idea in plain words. Who would gain, who might pay, and what you do not know.

## Steps

1. On the page, find your experiment and press "Copy it as a proposal".
2. Make the folder, paste the text in `proposal.json` and fill in the empty fields. `could_fail_if` says which result would prove you wrong: write it **before** the next step.
3. `python -m citylab measure proposals/0002-a-short-name` runs the experiment and writes the result.
4. `python -m citylab check`, then open a pull request. GitHub runs the experiment again and refuses it if the numbers are different.

Every proposal begins as `evidence_required` or `partial`. Another person may move it to `verified`.

If your idea needs a light plan or a rule that the model does not have, write the README and open the pull request without the result: we will look for a way together.

## List

| | Idea | Status |
|---|---|---|
| [0001](0001-honest-detector/README.md) | A detector that says it does not know | partial |
