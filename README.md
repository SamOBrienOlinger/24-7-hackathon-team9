# AllyIndex

A team-built learning website about LGBTQIA+ identities, terminology and history, created for the Code Institute July 2024 hackathon.

**HTML · CSS · JavaScript**

[AllyIndex](https://allyindex.socialfabricsoftware.com/) · [Getting started](#getting-started) · [Data model](#entity-relationship-diagram) · [Repository guide](#repository-guide) · [Checks](#checks-and-review) · [Credits](#credits-and-reuse)

<img src="assets/documentation/img/site-preview.jpg" alt="AllyIndex website preview" width="880">

<sub>Live homepage preview from <a href="https://allyindex.socialfabricsoftware.com/">allyindex.socialfabricsoftware.com</a>, reviewed 18 December 2026.</sub>

## What you can explore

- Browse terminology and learning resources.
- Take a replayable knowledge quiz.
- Explore the team and contact pages.

## Using the project

1. Browse the Learn page for terminology and historical context.
2. Try the Quiz and read the result.
3. Return to the learning resources and try another quiz attempt.

> This fork uses [allyindex.socialfabricsoftware.com](https://allyindex.socialfabricsoftware.com/). The [original team demo](https://declan444.github.io/24-7-hackathon-team9/) is maintained separately.

## Entity relationship diagram

The browser quiz draws ten distinct questions per completed run. Each question defines four choices, the ID of the correct choice and, for some questions, an image. The browser stores the first completed score under `highScore`. A higher score appears in the current result. [Question bank and quiz logic](assets/js/app.js)

[![A quiz run draws questions without repeats. Each question has four choices and stores the identifier of the correct one.](docs/diagrams/allyindex-quiz-data.svg)](docs/diagrams/allyindex-quiz-data.svg)

## Getting started

Requires Git, a browser and a local HTTP server. Python 3 provides one without installing application packages.

```bash
git clone https://github.com/SamOBrienOlinger/24-7-hackathon-team9.git
cd 24-7-hackathon-team9
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000). Serve the repository over HTTP so module imports, relative assets and page links resolve correctly.

## Repository guide

| Path | Purpose |
| --- | --- |
| [index.html](index.html) | Primary browser entry point |
| [assets/](assets/) | Project styles, scripts, data and imagery |

## Checks and review

Run the quiz answer-lock regression tests with Node.js 22 or later (no npm dependencies required):

```bash
node --test tests/quiz-answer-lock.test.cjs
```

These tests exercise the actual quiz script with a deterministic clock and a minimal simulated DOM. They cover rapid and repeated answers, scoring, progression, the final question, and replay. The Quiz regression tests workflow runs the same checks on pull requests and pushes to main. Browser-based accessibility, layout and contact-service testing remain separate manual checks.

For a manual review, follow the main user journey, check keyboard navigation and narrow-screen layouts, and inspect the browser console for missing assets or failed requests.

Supporting notes: [QUIZ-TESTING.md](QUIZ-TESTING.md) · [TESTING.md](TESTING.md).

## Credits and reuse

Created by **Ben, Chris, Declan, Jaimie, Kyle and Sam**, Team 9 (LGBTQIA+CI), for the Code Institute July 2024 hackathon. The [team page](about.html) links each contributor's profile.

The original project credits:

- **Code:** [Josh Comeau's CSS reset](https://www.joshwcomeau.com/css/custom-css-reset/), Google Fonts, SweetAlert2 and jQuery.
- **Media:** Unsplash imagery and [Pexels video](https://www.pexels.com/videos/). Exact asset-creator details should be taken from the original source record where available; these platform credits do not grant reuse permission.
- **Learning content:** Stonewall's terminology resources.
- **Production support:** CloudConvert and the volunteer hackathon support team.

Forked from [Declan444/24-7-hackathon-team9](https://github.com/Declan444/24-7-hackathon-team9). Original authorship and contributor credits remain with that project.

Design decisions, original feature notes, historical testing evidence and detailed acknowledgements remain available in the preserved project record:

- [README.md · original project record](https://github.com/SamOBrienOlinger/24-7-hackathon-team9/blob/31c9ef8c29d7eef637027f60877a9f81b7d01662/README.md)

Learning resources and starter material: [Code Institute](https://codeinstitute.net/).

Created by Team 9 for the July 2024 Code Institute hackathon. See [the team page](about.html) for the individual contributors and the original project record for content and media credits.

No repository-level licence file is present in this snapshot. This README does not grant additional reuse permissions. Check with the relevant rights holders before reusing code, written content or assets.

## Support

Repository maintained in [Sam O’Brien-Olinger’s GitHub account](https://github.com/SamOBrienOlinger). Use the [repository’s pull requests](https://github.com/SamOBrienOlinger/24-7-hackathon-team9/pulls) to propose a documented change, or follow the upstream project’s contribution process.

[Back to top](#allyindex)
