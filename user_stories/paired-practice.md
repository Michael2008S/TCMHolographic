# 先在图上选两处，再核对

As a student in the local classroom, I want to complete both parts before checking, so that the first answer does not give away the second.

## Acceptance criteria

1. **pick-either** Starting blank, I choose option 1 in the second slot first. The first stays blank and neither slot shows correctness, even if I check early.
2. **check-both** For a question keyed to 2 and 0, choosing 2 and 1 lets me check without giving me a hint. Checking marks the first correct and the second incorrect.
3. **revise-one** I change just the second to 0. Both marks disappear until the next check, when both are correct.
4. **fresh-example** A new example or retry clears both choices and all marks.
5. **no-guess** Invalid choices, malformed answer pairs and unknown actions are refused without a guessed answer.
