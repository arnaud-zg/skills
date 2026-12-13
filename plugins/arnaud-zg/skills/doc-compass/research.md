# Research

**The writing guide stands on studies of how people read documentation, not on taste.** Each entry
says what was found and what [write.md](write.md) does with it. The evidence from real projects is
in [evidence.md](evidence.md).

## R-01 · Developers search and scan, then copy the example

Meng, Steinhardt and Schubert watched developers solve tasks with an unfamiliar API, with screen
recordings and eye tracking (_How Developers Use API Documentation: An Observation Study_,
Communication Design Quarterly, ACM SIGDOC, 2019). Most worked opportunistically: they searched for
one piece of information, scanned it, and went back to the code. Fewer read top down. Sample code
was used most, and code with placeholders pointing to other examples slowed them.

Used for: the answer line under the title, examples first and complete, a form that serves both the
scanner and the careful reader.

## R-02 · On the web, people scan in an F when the page gives them nothing better

Nielsen Norman Group eye-tracking studies (_F-Shaped Pattern For Reading Web Content_, 2006, seen
again on desktop and mobile in later studies) found readers of unformatted text read the first
lines, then only the left edge. The pattern comes from walls of text with no headings, bold or
lists; formatting that signals the content gives a better scan.

Used for: front-loading every heading and line, headings that inform, the right form per content.

## R-03 · Minimalism: action-oriented, task-sized documentation

Carroll's minimal manual (_The Nurnberg Funnel_, MIT Press, 1990; _Minimalism Beyond the Nurnberg
Funnel_, 1998) anchored instruction in the reader's real tasks, cut what did not serve them, and let
readers act at once. Users learned faster with it than with the standard manual. Carroll and van der
Meij warn it is not "write less", but "write only what the task needs".

Used for: one task per section, cutting asides and history, tasks titled as verbs.

## R-04 · Multimedia learning: coherence, signaling, segmenting, pictures with words

Mayer's principles (_Multimedia Learning_, Cambridge University Press) are among the best tested in
instructional design. Words with a relevant picture beat words alone; cutting extraneous material
(coherence), signaling the structure, and segmenting into learner-paced parts each help. Independent
meta-analyses find smaller effects than Mayer's own reviews (signaling d ≈ 0.38) but confirm them.

Used for: a diagram where the content is a flow, bold signals used sparingly, short sections.

## R-05 · Readers meet wrong content, and content badly shown

Aghajani and colleagues mined 878 artifacts from mailing lists, Stack Overflow, issue trackers and
pull requests (_Software Documentation Issues Unveiled_, ICSE 2019) and sorted the documentation
issues into four kinds: content (incorrect, incomplete, outdated), presentation (organisation,
format, readability), process and tool support. A second study had 146 practitioners rate them (ICSE
2020). The GitHub Open Source Survey (2017) found 93% of respondents had met incomplete or outdated
documentation.

Used for: the check that keeps docs true and reachable, examples a test runs, and a shape that stays
the same across every set.

## R-06 · What helps a newcomer slows an expert

Kalyuga, Ayres, Chandler and Sweller named it the expertise reversal effect (_Educational
Psychologist_, 2003): guidance that helps learners with little knowledge loses its value, and can
hurt, as they gain it, because experts must process what they no longer need. Nielsen Norman Group's
progressive disclosure applies the same idea to interfaces: the essential first, the rest on demand.

Used for: explaining the core idea at several levels, the value first, each reader stopping at
theirs.
