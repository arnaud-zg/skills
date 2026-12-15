# Onboarding, radically simpler

_A made-up flow, to show the shape of an answer._

Today a new user signs up, confirms an email, answers a survey and takes a tour. Support then types
a welcome email.

**Before → after**: 4 steps → 3 steps, and 4 steps before the product → 0. Cycle time not measured.

**First change**: remove the survey.

**Protected**: the email check, in the request. `@acme/security` can lift it.

## Question

| Element       | Why it exists                                     | Verdict                                           |
| ------------- | ------------------------------------------------- | ------------------------------------------------- |
| Account form  | "Save your work", says its title                  | Keep, but ask for it later                        |
| Email check   | "Stops fake accounts", in the security notes      | Ask `@acme/security`: can it wait until the save? |
| Survey        | Not found in the docs or the history              | Remove                                            |
| Tour          | "The first screen confuses people", in its commit | Remove, the sample replaces it                    |
| Welcome email | "Brings people back", in the growth plan          | Keep                                              |

## Remove

- Drop the survey. Nothing breaks: no report reads its answers.
- Drop the tour. Nothing breaks.

**May come back**: the tour, if new users open the sample and leave without changing it.

## Simplify

The account form keeps one field: the email address.

## Reimagine

1. Open a sample workspace.
2. Change something in it.
3. Enter an email address to save.

## Accelerate

Check the email address after the save, if `@acme/security` agrees. The user never waits for it.

## Automate

Send the welcome email when the user saves. Support no longer types it.

Next: ask for the change, starting with the survey.
