# The Claude Docs connector

**What its edits ask for, learned from refused calls.** Its own guide wins when the two disagree.

## One change

| You want to                        | Send                                                                                                                          |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| change words                       | `replace`, target `{"kind":"find","text":"…"}`, with no guard. The words are there once in that tab. It works in a code block |
| change or delete a whole block     | its full id, plus `ifHash`, its last `h`, and `ifRev`, the `rev` of the last read that showed it                              |
| give the new content               | `with` for `replace`, `source` for `insert`: `{"as":"text","from":{"kind":"inline","content":"…"}}`                           |
| add bold, a link or a mention      | the same, with `"as":"markdown"`                                                                                              |
| change a status that is a dropdown | replace its paragraph by a new chip. Its `index` follows the enum's own order, so read it                                     |
| change the scoreboard              | `draft-edit`, then `publish`: without the second, nobody sees it                                                              |

## Several changes

- **Several tabs, or several changes of one step: one `batch`.** All of it lands, or nothing does.
- `fix.mjs` and `chapter.mjs` print the whole argument of `batch`. Send it as it is, never retyped.
- **Never send a connector call in the same response as a shell call**: it may be refused.

## What a script needs to read

- A read of the doc gives the tabs, each with its tab id and its body id. Edits take the body id.
- A large answer is saved to a file: give that file to the script, and never read it into the
  conversation. A small one is in the session's transcripts: give their folder, with `--doc <link>`.

**Refused?** Nothing changed. `find_none` or `guard_mismatch` means that someone edited that block:
their text wins. Put the two saved files back with git, [export again](save.md), then run the script
again.
