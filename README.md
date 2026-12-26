# Grounded or not?

A small, offline checker for short English support replies. It compares each claim with a reference policy and returns a verdict, a reason and relevant policy excerpts. No packages or API keys.

## Run

With Node.js 22 or newer, run all five examples from the project folder.

    node checker.js

Or open index.html in a browser. Keep both JavaScript files next to it.

To check your own reply, pass the policy first and the reply second. Any extra arguments are required statements copied from the policy.

    node checker.js "Returns are free. A receipt is required." "Returns are free. Pickup is available." "A receipt is required."

This supports the first claim, flags pickup as unsupported and reports the missing receipt requirement. Omit the last argument when the reply only needs to address part of the policy.

Run the tests with one command.

    node --test

## How it works

The exported function check(reference, answer, required = []) splits both texts into simple statements. It normalizes case, whitespace, some contractions and a few permission phrases. It compares each claim against every policy statement.

| Verdict | Rule |
| --- | --- |
| supported | The normalized statements match. |
| contradicted | Otherwise matching statements differ by an explicit negation or a fixed value such as a fee or duration. |
| unsupported | Neither rule matched. The excerpt with the most shared keywords is a reading aid only. Zero overlap hints at an off-topic reply. |
| review | The reference contains both a match and an apparent contradiction. |

I kept word overlap out of the support decision. “Shipping takes 5 days” and “Shipping is free” share a topic, but the first statement says nothing about price.

## Limits and next step

Use short declarative sentences, ideally one fact per line. This is a wording check. Unsupported means the checker could not verify the claim. A valid paraphrase like “There is no delivery fee” can miss “Delivery is free”. The splitter can mishandle lists, questions and conditions that apply across clauses. A required fact must match a whole policy statement.

With more time I would build a set of paired paraphrases and near misses, then measure how often a new matching rule accepts a false claim before enabling it.
