# An example result

**One [result](result.md) that passes the check, to copy the shape from.**

Against a source holding "The build check makes a breaking change between the two apps impossible,
because it compares their schemas before merge.", this result prints `AUDIT OK`:

```json
{
  "subject": "Release gate",
  "verdict": "Good idea. One thing to fix.",
  "good": ["It names the two incidents it answers."],
  "findings": [
    {
      "title": "The check runs too early",
      "severity": "critical",
      "lno": "leverage",
      "evidence": "Both incidents broke at release, after the merge check had passed.",
      "tests": { "real": true, "covered": false, "raised": false },
      "kept": true
    }
  ],
  "comments": [
    {
      "type": "Challenge",
      "group": "post first",
      "lno": "leverage",
      "quote": "makes a breaking change between the two apps impossible",
      "text": "Problem: The check runs at merge, but both incidents broke at release. I am not sure it would have stopped them.\nProposal: I think we could compare against the version live in production before each release.\nExample: App A ships on Monday and app B on Thursday. Monday's check never sees B's change, so users get a broken page on Thursday.",
      "confidence": {
        "score": 8.5,
        "why": "Both incidents show it. The check was not run at release."
      }
    }
  ],
  "questions": [],
  "sources": {
    "read": ["the proposal"],
    "notRead": [],
    "notTested": "My judgement, nothing was run."
  }
}
```
