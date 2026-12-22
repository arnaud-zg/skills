# 💡 Explanation

[📚 Docs home](../../../../docs/README.md) › [🏆 testing-trophy](README.md) ›
[🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) · [📖 Reference](reference.md) · **💡
Explanation**

**Why the trophy is widest at integration.**

People use modules together, never one function alone, so a test that uses the code the way they do
catches what they would hit. The testing trophy weighs a suite that way: static checks, a few unit
tests, mostly integration tests, a few end to end. A script counts the tests per layer and flags an
upside-down trophy, mocks of the project's own code, and tests named after functions instead of the
behaviour they prove. To get something done, see the [How-to guides](how-to.md).

## A test earns trust by resembling real use

Users meet modules together, never one function alone. An integration test fails when they do. A
unit test with its neighbours mocked keeps passing.

## A mock of your own code tests the mock

Mocking a module the project owns removes the seam that breaks. Mocks stay at the edge. These are
the network, the clock, a paid API.

## A stand-in is safe only away from the change

A stand-in, such as an in-memory database for the real one, makes tests faster. It proves nothing
about the part it replaces. So it needs the same contract, tests on both versions, and a change that
leaves that part alone. When the change touches it, only the real one can fail for the right reason.

## The name is the failure message

A test titled by its behaviour says what broke when it fails. A test titled `checkLimit` says only
where to start reading.

## The project chooses its strategy

The skill is opt-in. doc-compass asks only that examples are run by some test. Which strategy writes
those tests is the project's call.
