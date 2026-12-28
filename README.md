# Lebenslauf

A life simulation game for learning German from zero. You start as a baby at home, go to school, study, travel, work, marry, raise children and grow old in a German town. Everything people say and every sign is in German; tap a word for its meaning, gender, forms and an example.

- Eleven stages of life with their own street, about 60 words each and 55 kinds of games: der/die/das, cases, sentences to build, separable verbs to catch, dictation, riddles, crime cases, bottle deposit, sorting rubbish, train platforms, menus, songs and more.
- Answers to write: once a word was right three times it may be typed instead of tapped, more often from stage to stage. ae, oe, ue and ss count as ä, ö, ü and ß; a slip of the finger counts, a wrong form does not (`src/js/06b-write.js`).
- Listening from the baby stage on (`src/js/08e-listen.js`): words are heard before they are read, later phrases, sentences and conversations. One speed for everything that is spoken, and all of it playable with the sound off.
- Five minutes a day (`src/js/11c-day.js`): a few reviews, a few new words and a game, then a page of a story in 27 chapters that goes on only there. Seven days in a row bring something to wear; a missed day can be covered. After twelve new words there is a short recap.
- Notes for another player (`src/js/11e-notes.js`): a text, a missing word or words to put in order, sent as a link. The code (`11d-note.js`) is the same file in Chisme and 人生.
- Progress moves to another phone in a file (in the book).
- The daily revision is a quiz or flashcards, German or English first; on a card the player says whether it was known, and that decides when the word comes back (`18b-karten.js`).
- A level check at the start or from the book leads straight to a later stage; the words left out come up for revision over the next weeks (`src/js/11b-level.js`).
- The calendar of the game skips ahead: every few game days brings the next festival, from Three Kings to New Year's Eve.
- A stage ends when 85% of its words were read right on two days in the game. Words come back after ten minutes, then one, three, seven, sixteen, thirty-five and ninety days.
- Works offline once opened. Progress is kept on the device.

## Build and test

    node src/build.mjs        # writes index.html, sw.js, manifest, fonts, icons and dist/claude/
    node src/build.mjs -v     # also lists forms that belong to two words
    node tests/run.mjs        # a bot plays a whole life and every game (needs Playwright)

The build works out every form of every word (`src/forms.mjs`) and fails when a word in any text has no entry.

## Recordings

`src/audio/strings.mjs` lists every text the game reads aloud, `src/audio/gen.py` records what is new and writes the packs to the repository german-life-audio beside this one, served on its own Pages site. Its header says which voices and tools it needs. Texts without a recording are read by the device.

## Content

Everything to read is in `src/content/*.txt`, columns separated by `|`, `#` for comments.

| File | Holds |
|---|---|
| `01`–`10`, `06b` | one stage each: `place key \| German \| picture \| word groups \| games \| note`, then `words group \| title` with `noun, plural \| English \| picture \| sentence \| English` |
| `20-shops` | shops, menus, rubbish |
| `21-grammar` | gap sentences `Ich sehe [den] Hund. \| English \| right, wrong, wrong \| why`, word order, compounds, du/Sie. In `order` the *verbs* to be put in place stand between asterisks |
| `22-texts` | signs, reading texts, chats, replies, songs, recipes (the first answer is the right one) |
| `25-trains` | words that grow part by part |
| `33-bau` | whole sentences to build: `parts / *verbs* \| verbs as a clue \| English` |
| `34-hoeren` | conversations: `dialog stage \| picture \| woman \| man`, lines with ♀ or ♂, questions with ? |
| `35-saga` | the story: `saga \| picture \| title \| English`, then seven pages `pictures \| German \| English` |
| `36-schatz` | treasure hunt: `ort place \| picture`, then `clue \| English` |
| `38-teile` | what words are made of: endings, loose parts of verbs, and words with a dot between their parts, `Bröt(Brot)·chen` |
| `37-akzent` | where people come from: `akzent key \| town \| longitude latitude`, then `what they say \| standard German \| English \| what gives it away` |
| `26-riddles`, `27-cases` | riddles `word \| clue \| English …`, crime cases with suspects, clues and solution |
| `28-year` | festivals: date, who says what, words, questions, note |
| `29-cv` | lines of a CV and their headings |
| `30-knigge` | manners and customs: a subject with its culture notes, then situations with one right and two wrong answers and the reason |
| `32-autobahn` | the motorway: what the passenger says and the sign to follow; warnings and the lanes that are free |
| `41-cafe` | a career in episodes: said lines, papers (`>`), questions (`?`), free choices (`!`, `-`) with consequences, special parts (`=`), conditions (`(`…`)`); the start of the file lists them all. The player is `13-folgen.js`, the rules of the café `13b-cafe-modell.js`. |
| `42-tier` | the pet: animals in the shelter, needs, commands, hiding places (each heading has a comment with its columns) and its story in episodes; `{n}` is the name of the pet. Code: `14-tier-bild.js` (drawing, following, needs; shared with 人生), `14b-tier.js`. |
| `43-muster` | patterns and small words, one at a time: `muster key | stage | klein, praep, binde or gram | German | English | what to remember`, then sentences with a [gap], English and three answers, the right one first. Code: `15-muster.js`, also the Focus page. |
| `44-lesen`, `45-klemme`, `46-eigen` | longer texts with questions on the whole, conversations when something goes wrong, things to say in one's own words; the format stands at the top of each. Code: `16-lesen.js` |
| `47-wendung` | everyday expressions, sayings and phrases that help when nothing was understood, by stage: sentence with a [gap], meaning, three answers, a situation and its English, a note, the group. Code: `17-wendung.js` |
| `48-beruf` | careers: six taster days for teenagers, the direction at university, the choice of a job, doctor and teacher (eight episodes and a visit in retirement each), patients, exercise books and lessons; format in `13-folgen.js`, the reusable parts in `13d-beruf.js` |
| `49-zeitung` | the journalist: ten episodes with one big case, clues, letters to compare, headlines and rumours; its parts in `13e-zeitung.js` |
| `50-bau` | the architect: eight episodes, floor plans to draw from wishes, changes to a plan, a building site and a competition; its parts in `13f-bau.js` |
| `51-buero` | the office: eight episodes in an umbrella company, e-mails to understand and answer in the right tone, a time that suits everybody; its parts in `13g-buero.js` |
| `52-haus` | moving house in the family years, whatever the career: six episodes, every other day; the furnishing game in `13h-haus.js` |
| `53-essen` | words for eating out; the six situations (coffee, a table outside, a recommendation, booking by phone, the bill, a family party) are made up in `19-essen.js` |
| (no text file) | hands-free review of words and expressions, by ear only: `18-frei.js`. Its English questions and meanings are recorded too, as `E:` texts. |
| `40-spiele` | games shared with 人生: group chats (`gruppe`), announcements (`ansage`, `{}` stands for the part that changes), textbook and spoken German (`umgang`), the flea market, phone apps (`app`), errands (`ausflug`), love letters (`brief`), a day alone (`tag`); each heading has a comment with its columns |
| `31-touren` | tours of the countries and regions where German is spoken: facts, local words (written, or only spoken), situations, questions |
| `23-notes`, `24-guide` | culture notes, grammar pages |
| `90-glossary` | all other words: `word \| English \| extra forms` |

A form that could be two words is marked: `Wagen{Wagen}`. Separable verbs are written `auf·stehen`. German inside the code goes through `W('…')` so that the build can check it.

Explanations are in English and go through `t()`, which fills in `%1` and the name of the pet `{n}`.

Font: Barlow, SIL Open Font License (`src/assets/OFL.txt`).
