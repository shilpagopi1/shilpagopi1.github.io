---
title: Theory Lab
summary: How does giving Qwen3-4B a mathematical rule change its accuracy and reasoning cost on coin-toss problems?
categories: [LLM Reasoning]
showToc: false
hideMeta: true
---

In this small-scale reproduction and extension of work on theory-assisted reasoning, I tested how Qwen3-4B uses a mathematical rule to calculate the expected waiting time for a pattern of heads and tails. I also examined where the model went wrong when applying the rule.

**Key findings**

- **Theory utility** - With the same generation budget, Qwen3-4B went from 0% accuracy without a rule to 83.3% when given the correct rule as Python code.
- **Theory versus examples** - Answer-only examples yielded 1.1% accuracy, even when they used the same average number of input tokens as the Python rule.
- **Theory representation** - The model achieved 83.3% accuracy with Python and 78.9% with a formula, compared with 20% for step-by-step instructions in prose.
- **Symbolic execution** - Character-counting errors accounted for 26 of the 34 failures (76.5%) across the formula and Python conditions.

[View on GitHub](https://github.com/shilpagopi1/theory-lab)

{{< project-articles >}}
