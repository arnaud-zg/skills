# The order of the next steps

**For a chat with no terminal: read the doc, and take the first line that holds.** With a terminal,
`next` already says it, under the same name. Each line: its name, who does it, when it holds, and
the step.

1. `one-chapter` · Claude · the first chapter not closed is not the only Open one → fix
   [the statuses](chapters.md#open-and-close)
2. `close-last` · Claude · the draft is created, and a chapter is still open → close it
3. `lessons` · person · "Create the draft" has its `Live:` link, "Lessons" is To do → answer one of
   the three questions
4. `finished` · nobody · "Create the draft" is Done → say that all is done, 100%
5. `publish-anyway` · either · there is a draft, and "Publish anyway" says Yes → as `create-draft`
6. `codes` · Claude · an OK has no code (terminal only) → `approve.mjs --stamp`
7. `edited-after-ok` · Claude · a text changed after its OK (terminal only) → set it to To review
8. `setup` · Claude · no draft, "Pre-flight" or "First snapshot" is not Done → do it: in chat, the
   snapshot is the export
9. `start-prompts` · person · no draft, an empty paste zone, "Measurement prompts" is To do → start
   the prompts
10. `map` · person · "Section map agreed" says No → agree, or say what to move
11. `boxes` · either · a box, zone or answer up to the open chapter is not done and OK → write,
    paste, [grade](exam.md), rebuild, or pick OK
12. `missing-map` · Claude · no draft and no section map → [write it](shape.md#the-section-map)
13. `close` · Claude · the open chapter, before the draft, has nothing left →
    [close it](chapters.md#open-and-close), open the next
14. `draft` · Claude · no Draft tab, or "Full draft" is not Done → [write it](draft.md)
15. `not-ok` · either · a passage or a row is Not OK → say what is wrong, or rebuild from their note
16. `keep-it` · person · a "Your words" line whose review is not OK → `Keep it`, or what is wrong
17. `talk` · either · From you is under its share, "Go on below the share" says No →
    [the next question](review.md#part-1-you-talk-i-write)
18. `claims` · either · a row of "Is it true?" is To review, or a claim has no OK →
    [the next claim](review.md#part-2-what-to-review)
19. `placeholders` · Claude · an `[Image to add]`, or a picture not made yet → [make it](visuals.md)
20. `checks` · Claude · a line of section 6 says To check → [check it](review.md#ready-to-publish)
21. `to-verify` · person · another line of section 6 is open → its source, or `estimate`
22. `read-aloud` · either · "Read aloud" is not Done, and a part is To review →
    [read it aloud](feedback.md)
23. `approve` · Claude · every part is OK, a passage has no OK (terminal only) →
    [`approve.mjs`](review.md#the-record)
24. `close-reading` · Claude · the reading chapter has nothing left → close it, open the last
25. `create-draft` · either · none of the above → [set it to Ready](publish.md), then they create it
    on the platform

"Either" is yours when you have all you need, such as a note beside a Not OK, and theirs otherwise.
In chat, the share from them is the last one on the scoreboard, with its date.
