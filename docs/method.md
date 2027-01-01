# The method in five ideas

Each idea comes from one open lecture by Massimo Medesani, and each has a place in this repository.

## 1. Six layers

Ask one question of one corner, six times: why is the light red?

| Layer | A possible answer |
|---|---|
| physical | the red lamp has power |
| business | the city decided that children cross first |
| application | the morning plan is running |
| data | the detector saw no vehicle, or said nothing |
| infrastructure | the link is down and the controller uses its own plan |
| decision flow | an operator refused a suggestion, with a name and a time |

*Here:* every fault and every proposal names its layer. [Lecture 3](https://doi.org/10.5281/zenodo.25684033)

## 2. Evidence before belief

An assumption helps to think. It becomes dangerous when it is repeated until it looks like a fact. So each claim has a record that says how we know, and a status that can go back as well as forward.

*Here:* [`evidence/`](../evidence/README.md). [Lecture 4](https://doi.org/10.5281/zenodo.25684035)

## 3. Watch before touching

In shadow mode a system receives real data and writes down what it would do, without doing it. This laboratory stands one step before that: its data are invented too. Nothing here has a way to reach a street.

*Here:* there is no function that sends a command, and contributions that add one are not accepted. [Lecture 5](https://doi.org/10.5281/zenodo.25684037)

## 4. Gates that can say no

Between two phases there is a door, closed until somebody shows that it may open. A *hold* says what blocks it, what would release it, who is working on it and who may close it. The last two are different people.

*Here:* [`gates/`](../gates/README.md). [Lecture 6](https://doi.org/10.5281/zenodo.25684039)

## 5. Numbers with their blind side

Every indicator shows something and hides something. We read them together, beside a baseline, and we look for the person whom the average makes invisible.

*Here:* the page writes beside every measure what it can hide. [Lecture 7](https://doi.org/10.5281/zenodo.25684041)
