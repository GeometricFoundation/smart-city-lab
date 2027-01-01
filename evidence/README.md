# The register of evidence

One claim, one file in `records/`, ten fields. The reader to keep in mind is a colleague who arrives in eight years and asks why we believed this.

| Field | What to write |
|---|---|
| `id` | EV- and a number |
| `topic` | a few words |
| `claim` | one sentence that could be false |
| `evidence_class` | `documented`, `reasonable_inference` or `not_specified` |
| `source_owner` | who made the evidence |
| `received` | the date |
| `confidence` | from 0 to 1, your honest estimate |
| `confidentiality` | always `public` here |
| `status` | see [the life of a claim](../CONTRIBUTING.md#the-life-of-a-claim) |
| `provenance_flag` | `true` if the origin has a doubt to resolve |

Add `where` for the evidence itself and `next_step` while the claim is not verified. A verified record also needs `review`, with `by` and `date`: a person other than the owner.
