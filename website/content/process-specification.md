# Process Specification

A Process Specification says what a business process does, completely enough that nobody has to guess. It is a Markdown file. People read it as a document, and a tool called `pspec` checks it, draws the process, and points at what is missing.

## What you write

You write down the steps and what each of them needs, takes, gives and changes. This is a part of a specification for lending a book:

```markdown
### holdCopy
- does: Shelf.hold

### takeDeposit
- does: Payments.take
- needs: CopyHold

### Adapter Payments
#### take
- takes: MemberId
- gives: Deposit
- can fail with: DepositDeclined
- effect: changes who has the deposit
- inverse: return
```

## What you get back

From the whole file the tool draws this. ✗ marks what can fail, and with what:

```text
Lend a book
├─ check the input: member, title  ✗ InvalidInput
├─ hold copy                       ✗ NoCopyLeft
├─ take deposit                    ✗ DepositDeclined
│  └─ when it fails, undo hold copy
├─ record loan  (cannot be undone)
└─ result: loan
```

Nobody wrote that the copy goes back on the shelf when the deposit is declined. It follows from what the steps say about themselves, and so does their order.

## What it refuses

The useful part is often the question you did not think of. Here somebody removed one line from a specification for renting a bike, the line that says the deposit is held before the bike is unlocked:

```text
PS137 step unlockBike cannot be undone, and may be done before it is known whether step
      holdDeposit fails; let it wait with `- needs: DepositHold`
```

A document would have kept quiet about it. Other things the tool asks about: a failure that the caller can get and the specification does not list, a table with a missing row, a thing that comes back in a condition no rule mentions, an action that cannot be undone and that nobody is told about.

## Try it

This installs one file into `~/.local/bin`, on Linux and macOS, without Java:

```bash
curl -fsSL https://raw.githubusercontent.com/siy/pspec/main/install.sh | sh
```

For Windows, download `pspec-windows-x64.exe` from the [releases page](https://github.com/siy/pspec/releases). Then:

- [Your first specification](https://github.com/siy/pspec/blob/main/language/first-specification.md) goes from an empty file to a finished one.
- [Examples](https://github.com/siy/pspec/blob/main/language/examples.md), each with its drawing.
- [The language](https://github.com/siy/pspec/blob/main/language/language.md), all of it.

## How it fits with the rest

[Process-First Design](/method/pfd/) is how you find a process. A Process Specification is how you write down what you found. You can use either one without the other, and a specification says nothing about Java, a framework or a database.

## Where it stands

This is version 0.1, and it is early. The tool does everything shown on this page. The language may still change in ways that break your files. It does not generate code.

The source is on [GitHub](https://github.com/siy/pspec) under the MIT licence. If a message of the tool leaves you guessing, that is a defect: please [open an issue](https://github.com/siy/pspec/issues).
