# Question packs

All educational content lives in plain JSON under `src/data/packs/`. You can add words,
letters, riddles or themes with a pull request — no Phaser or TypeScript knowledge needed.

`src/data/schema.ts` types every pack and exposes the loaders used by the scenes
(`lettersFor`, `numbersFor`, `shapesFor`, `wordsFor`, `boardsFor`, `themesFor`), plus a
deterministic shuffle so a stage always deals the same board.

## Rules for every entry

1. **Kid-safe**: no scary, violent or age-inappropriate words, clues or answers.
2. **`difficulty`** is one of `easy` (ages 4–5), `medium` (5–7) or `hard` (7+).
3. **`lang`** is `ar` or `en`. Arabic text is written with normal letters; harakat are welcome
   in example words (e.g. «شَمْس») because the font renders them.
4. **`chunks` must join back to the answer exactly**: `chunks.join('') === answer`. Use 2–3
   readable chunks (e.g. `["ق","طة"]`, `["rock","et"]`). Never slice Arabic strings by index.
5. Keep ids unique and lower-case (`ar-easy-قطة`, `en-hard-rocket`).

## `letters.json`

```json
{ "id": "ar-easy-أ", "lang": "ar", "difficulty": "easy", "letter": "أ", "word": "أسد", "emoji": "🦁" }
```

Used by **Letters Cove**: stage 1 matches the letter, stage 2 asks for the first letter of the
word, stage 3 shows the emoji as a clue and asks for the word.

## `numbers.json`

```json
{ "id": "count-easy-1", "difficulty": "easy", "kind": "count", "count": 3, "item": "coin" }
{ "id": "missing-easy-1", "difficulty": "easy", "kind": "missing", "start": 1, "step": 1, "length": 5, "index": 3 }
{ "id": "add-easy-1", "difficulty": "easy", "kind": "add", "a": 2, "b": 1 }
{ "id": "sub-hard-1", "difficulty": "hard", "kind": "sub", "a": 9, "b": 4 }
```

`count` draws coins or gems; `missing` hides the number at `index` in the sequence;
`add` / `sub` are simple sums. Keep results between 0 and 20.

## `shapes.json`

```json
{ "id": "match-easy-circle", "difficulty": "easy", "kind": "match", "shape": "circle" }
{ "id": "find-medium-star", "difficulty": "medium", "kind": "find", "shape": "star" }
{ "id": "pattern-hard-1", "difficulty": "hard", "kind": "pattern",
  "pattern": ["star", "diamond", "circle", "star", "diamond", "circle"], "answer": "star" }
```

Shapes: `circle`, `triangle`, `square`, `star`, `diamond`.

## `words.json`

```json
{
  "id": "en-medium-lion",
  "lang": "en",
  "difficulty": "medium",
  "category": "animals",
  "word": "lion",
  "clue": "The king of the jungle",
  "emoji": "🦁",
  "chunks": ["l", "ion"]
}
```

Categories in use: `animals`, `fruits`, `space`, `nature`, `colors`, `jobs`.
Words are used by **Words Island** stage 1 (letter scramble) and stage 2 (chunk tiles).

## `fathal.json`

A board is a small "Fathal Al-Arab" style puzzle: several clues share one pool of chunk tiles.

```json
{
  "id": "en-easy-1",
  "lang": "en",
  "difficulty": "easy",
  "title": "Animals",
  "clues": [
    {
      "clue": "A pet that says meow",
      "answer": "cat",
      "letterCount": 3,
      "category": "animals",
      "emoji": "🐱",
      "chunks": ["c", "at"]
    }
  ]
}
```

Boards hold 3 clues on `easy`, 4 on `medium` and 5–6 on `hard`. Every chunk of every clue on a
board is shuffled into one shared pool. Chunks are taken out while they sit in a clue and return
to the pool once that clue is solved, so two identical chunks would still be solvable — but the
pack generator keeps every chunk unique inside a board to avoid confusing young players.

## `wordsearch.json`

```json
{
  "id": "en-easy-farm",
  "lang": "en",
  "difficulty": "easy",
  "theme": "Farm animals",
  "grid": 4,
  "words": ["cat", "dog", "hen", "cow"]
}
```

`grid` is the side length: 4 on easy, 5 on medium, 6 on hard. Every word must be shorter than or
equal to `grid`. Words are placed horizontally or vertically; the builder fills the remaining
cells deterministically and verifies each word, so a theme that cannot be placed will fail loudly
during testing instead of shipping a broken grid.

## Adding a pack (pull request checklist)

1. Edit or add a JSON file under `src/data/packs/` following the shapes above.
2. Run `npm run build` — it type-checks the packs through `src/data/schema.ts`.
3. Run `npm test` if you added new words to a word-search theme (the grid builder is verified
   in the test suite).
4. Describe the new content in the PR (language, difficulty, number of entries).

Thank you for helping kids learn!
