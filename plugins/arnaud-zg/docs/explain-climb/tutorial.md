# 🚀 Tutorial

[📚 Docs home](../../../../docs/README.md) › [🪜 explain-climb](README.md) › **🚀 Tutorial** ·
[🛠️ How-to](how-to.md) · [📖 Reference](reference.md) · [💡 Explanation](explanation.md)

**Explain a tool to a reader outside the field, in about five minutes.**

You will:

1. ask for an explanation that climbs
2. check its first sentence on its own
3. see where each kind of reader stops

## 1. Ask for it

In Claude Code, with the plugin installed:

```text
/arnaud-zg:explain-climb migration-preflight for a product manager
```

Claude reads the project, then writes one text. The example it can give is
[`migration-preflight.md`](../../examples/explain-climb/migration-preflight.md).

## 2. Read the first sentence alone

> Find the migration that would break your live data while your tests run, not after it ships.

It says what the reader gets, not what the tool is. A product manager can stop here and repeat it.

## 3. Follow the climb

The second paragraph names the idea: migrations replayed against rows already in place. The third
says what it trades: it tests the rows you seed, not production data. No heading says which reader
each paragraph is for. Each paragraph goes one step deeper.

## What you learned

- The value comes first, in everyday words.
- Each paragraph goes one step deeper, and each one stands alone.
- The levels shape the order and never show.

## Next

- 🛠️ [How-to guides](how-to.md): explain for a named reader, or open a README.
- 📖 [Reference](reference.md): the four steps and the rules.
- 💡 [Explanation](explanation.md): why the levels stay hidden.
