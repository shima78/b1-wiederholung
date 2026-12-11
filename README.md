# B1 Wiederholung

German B1 review: multiple-choice quiz, gap-fill, flashcards and grammar rules, with pronunciation.
Plain HTML, CSS and JavaScript – no build step, no dependencies.

Live: https://shima78.github.io/b1-wiederholung/

## Run locally

Browsers don't load JavaScript modules from `file://`, so use a small local server:

    python -m http.server 8000

Then open http://localhost:8000.

## Structure

    index.html          page skeleton
    css/                base (tokens, layout), header, components, one file per area
    js/main.js          starts the app
    js/views/           quiz, gaps, flashcards, rules
    js/data/            all study content – edit these files to add questions or cards
    js/progress.js      progress bar and result screen
    js/grade.js         grade thresholds
    js/round.js         state of one exercise round
    js/speech.js        text-to-speech
    js/storage.js       saved progress (localStorage, this browser only)

## Grades

| Percent | Grade |
| --- | --- |
| 90–100 | 1 · sehr gut |
| 80–89 | 2 · gut |
| 70–79 | 3 · befriedigend |
| 60–69 | 4 · ausreichend |
| below 60 | 5 · nicht bestanden |

While practising, a grade appears after 5 answers. For flashcards, it counts the cards known at first sight.
