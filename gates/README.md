# Holds and risks

A **hold** is something to resolve now: until then, it blocks a step. A **risk** is something that could happen later.

- [`holds.json`](holds.json): what is blocked, why, what would release it, who is working on it (`working`), who may close it (`closes`). These two are never the same person. A hold does not expire: it is closed by written evidence.
- [`risks.json`](risks.json): the event, how likely and how serious, what we do about it, and an owner with a name.

Anyone may open a hold. It is not a criticism; it means "not yet, and here is why".
