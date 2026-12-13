---
title: "When knowing the theory isn't enough: Exploring LLM reasoning with Qwen3-4B"
date: 2026-12-12
draft: false

project: theory-lab
categories:
  - LLM Reasoning

tags:
  - Theory Induction
  - Reasoning Compression
  - Symbolic Execution
  - Tokenisation
  - Qwen3
  - Small Language Models

math: true
---

## Motivation

I recently read [What Is a Theory Worth to an LLM Solver? Measuring, Inducing, and Merging Theories in Context](https://arxiv.org/abs/2611.34751), by Jun Gao and Shuchao Bi. The paper explores an interesting question: instead of asking a language model to reason through a problem from scratch every time, can we provide it with a useful mathematical theory and reduce the amount of reasoning required?

In their experiments, providing the correct theory increased Qwen3-14B's accuracy on pattern waiting-time problems from 37% to 83%, while substantially reducing the reasoning tokens needed for correct solutions.

This made me curious about how a much smaller language model would behave under similar conditions. I tried a small version of this experiment using Qwen3-4B, running locally on my MacBook with MLX. Along the way, I became interested in two additional questions:
 - Does the representation of a theory influence how effectively a model can apply it?
 - Why does a model still fail when it is given the correct theory?

This is my independent reproduction and exploratory extension of one problem family from the paper. The implementation, experimental configurations, datasets and results are available in my repository: [Theory Lab](https://github.com/shilpagopi1/theory-lab).

## A simple probability problem

Imagine repeatedly tossing a fair coin until a given pattern of heads and tails appears for the first time. What is the expected number of tosses?

Compare `HT` with `HH`. Both have two characters. Would you expect to wait equally long for each?

Patterns of the same length can have different waiting times because of overlaps between their prefixes and suffixes.

For a pattern \(s\) of length \(n\), let \(B(s)\) contain every length \(k\) from 1 to \(n\) for which the first \(k\) characters match the last \(k\). The full length always qualifies. The expected waiting time is

$$
\mathbb{E}[T_s] = \sum_{k \in B(s)} 2^k.
$$

Take `HTHT`. It starts and ends with `HT`, so \(B(s)=\{2,4\}\). That gives \(2^2+2^4=20\) tosses.

The rule can be written in Python:

```python
def expected_tosses(s):
    return sum(
        2**k
        for k in range(1, len(s) + 1)
        if s[:k] == s[-k:]
    )
```

This makes it easy to generate examples and evaluate the model's answers automatically.

{{< coin-pattern >}}

## Experimental setup

I used a quantised Qwen3-4B model running locally through MLX-LM. There were ten curated observations for theory induction and 30 held-out coin-pattern problems for evaluation. Thinking mode was enabled, with a maximum generation budget of 8,192 tokens. No model weights were updated.

The solver was evaluated under five initial conditions: no theory, a partially correct induced theory, and three correct oracle theories expressed as a formula, prose algorithm or Python function. The Python function was provided as text, not executed.

I used `Qwen/Qwen3-4B-MLX-4bit` with temperature 0.6, top-p 0.95, top-k 20 and min-p 0.0. The [Experiment 003 metadata](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp003_robustness/robustness-01/metadata.json) records the model revision, MLX 0.32.5 and MLX-LM 0.32.2.

## Can the model discover a theory?

I asked the model to discover a general mathematical rule from ten pattern-answer observations. The prompt encouraged it to test hypotheses against the observations and reject inconsistent rules.

**Theory induction prompt**

```text
A fair coin is repeatedly tossed until a target
pattern appears for the first time.

The following observations contain the target
patterns and their expected waiting times:

[
  {'pattern': 'H', 'answer': 2},
  {'pattern': 'HH', 'answer': 6},
  {'pattern': 'HT', 'answer': 4},
  {'pattern': 'HHH', 'answer': 14},
  {'pattern': 'HHT', 'answer': 8},
  {'pattern': 'HTH', 'answer': 10},
  {'pattern': 'HHHH', 'answer': 30},
  {'pattern': 'HHHT', 'answer': 16},
  {'pattern': 'HTHT', 'answer': 20},
  {'pattern': 'HTTH', 'answer': 18}
]

Discover a mathematical rule that predicts
the expected waiting time for any target pattern.

Instructions:
- Identify the simplest rule consistent with the data.
- Test your hypothesis against the observations.
- Reject hypotheses that contradict the data.
- Do not attempt a formal mathematical proof.
- If an exact rule cannot be found, return a partial rule.

Return only:
1. The mathematical rule.
2. Definitions of variables.
3. Three examples verifying the rule.

Keep the final answer under 300 words.
```

Some early attempts ran out of reasoning tokens. One historical response identified the importance of prefix-suffix overlaps but did not recover the exact rule. I manually condensed it into a partial theory that considers only the longest proper overlap.

For `HHH`, the partial rule counts the whole pattern and the overlap `HH`, giving \(2^3+2^2=12\). It misses the single `H` that contributes the last \(2^1=2\) tosses.

I froze this manually edited rule for evaluation. A separate attempt to reproduce the induction also failed to recover the exact rule.

<!-- TODO: Link the historical output, frozen theory and reproduced induction record. -->

## Measuring theory utility

[Experiment 001](https://github.com/shilpagopi1/theory-lab/blob/main/experiments/exp001_initial.yaml) was an exploratory evaluation using regex answer extraction. [Experiment 002](https://github.com/shilpagopi1/theory-lab/blob/main/experiments/exp002_structured.yaml) used a JSON schema in the prompt, strict Pydantic validation and a consistent batch size of four.

Both experiments used the same [theory texts](https://github.com/shilpagopi1/theory-lab/blob/main/theories/coin_waiting_time.json). Expand a cell in the second column to see the exact text I supplied. The last two columns show accuracy on the same 30 problems.

| Condition | Theory supplied to the model | [Experiment 001](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp001_initial/reproduction-01/summary.csv) | [Experiment 002](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp002_structured/reproduction-01/summary.csv) |
| --- | --- | ---: | ---: |
| Baseline | None | 0.0% | 0.0% |
| Induced theory | {{< theory-text "induced" "Longest overlap rule" >}} | 40.0% | 60.0% |
| Oracle formula | {{< theory-text "oracle_formula" "Sum over matching lengths" >}} | 80.0% | 83.3% |
| Oracle prose | {{< theory-text "oracle_prose" "Step-by-step instructions" >}} | 33.3% | 13.3% |
| Oracle Python | {{< theory-text "oracle_python" "Python function" >}} | 86.7% | 90.0% |

In both reproductions, the partial theory improved accuracy over the baseline. The Python version of the exact rule had the highest observed accuracy.

See the results for [Experiment 001](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp001_initial/reproduction-01/summary.csv) and [Experiment 002](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp002_structured/reproduction-01/summary.csv). Both use run ID `reproduction-01`.

## Is theory more useful than examples?

For [Experiment 003](https://github.com/shilpagopi1/theory-lab/blob/main/experiments/exp003_robustness.yaml), I repeated the evaluation across three decoding seeds and introduced two answer-only demonstration controls. One received all ten training observations; the other received a subset selected to approximately match the Python theory's input token budget.

Gao and Bi also investigate example-based controls in their paper. My controls provide pattern-answer pairs, not full worked solutions, so this is a related but distinct comparison.

I ran each of the seven conditions on the same 30 problems with seeds 42, 123 and 456. That gave 630 attempts.

| Condition | Accuracy | Correct / attempts |
| --- | ---: | ---: |
| Baseline | 0.0% | 0/90 |
| Few-shot (matched) | 1.1% | 1/90 |
| Few-shot (full) | 1.1% | 1/90 |
| Oracle prose | 20.0% | 18/90 |
| Induced theory | 55.6% | 50/90 |
| Oracle formula | 78.9% | 71/90 |
| Oracle Python | 83.3% | 75/90 |

![Accuracy across three seeds. The Python and formula conditions lead, while both example-only conditions solve one attempt each.](images/accuracy.png)

An especially useful comparison is between the matched examples and Python. Both prompts averaged 224 input tokens. The examples produced one correct answer in 90 attempts. The Python function produced 75.

Python led the formula by 4.4%. The [paired bootstrap interval](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp003_robustness/robustness-01/confidence_intervals.csv), resampling problems, ranged from −3.4 to +13.3% at 95% confidence. With these 30 problems I can’t reliably rank the two.

The partial theory raised a different question. When I [evaluated the rule directly](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp003_robustness/robustness-01/induced_theory_evaluation.csv), it solved 27 of the 30 test problems. Qwen3 given the same rule solved 50 of 90 attempts. Even an incomplete rule could have taken the model further if it had applied it consistently.

## What does the theory compress?

In the reproduction of [Experiment 002](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp002_structured/reproduction-01/summary.csv), the Python oracle increased accuracy from 0% to 90% while reducing observed reasoning tokens.

| Metric | Baseline | Python oracle |
| --- | ---: | ---: |
| Accuracy | 0% | 90% |
| Average input tokens | 156 | 224 |
| Average thinking tokens | 8,140 | 2,698 |
| Thinking completion | 6.7% | 100% |
| Amortised time per example | 46.03 s | 12.94 s |

Approximately 68 additional input tokens were associated with a 67% reduction in observed reasoning tokens and a 3.6× throughput improvement.

The same pattern held across three seeds in [Experiment 003](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp003_robustness/robustness-01/summary_aggregated.csv). The baseline averaged 8,110 thinking tokens per attempt and the Python condition averaged 2,956. The matched examples still averaged 8,059.

![Mean accuracy versus thinking tokens in Experiment 003. The Python condition used fewer thinking tokens and achieved higher accuracy than either examples-only condition.](images/accuracy_vs_thinking_tokens.png)

There’s a limit to what I can call compression here. The baseline often hit the generation cap and never produced a correct answer. I can compare how much of the budget each condition used, but I can’t estimate how much computation the baseline would need to match 90% accuracy. The timings measure batch throughput, not the latency of an individual request.

## Why does the model fail with the correct theory?

A formula can save the model the work of deriving a rule. It still has to count the characters and identify the overlaps.

In [Experiment 003](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp003_robustness/robustness-01/summary_aggregated.csv), both the formula and Python oracle eliminated incomplete reasoning, but neither achieved perfect accuracy. Across their 180 inference attempts, 34 produced incorrect answers.

| Failure category | Count | Share of failures |
| --- | ---: | ---: |
| Character counting | 26 | 76.5% |
| Prefix-suffix matching | 7 | 20.6% |
| Omitting the full-length term | 1 | 2.9% |

[Review the 34 annotated errors](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp003_robustness/robustness-01/oracle_failure_audit.csv).

Consider the pattern `TTHTTHHHH`. It contains nine characters and has no proper matching prefix and suffix. The correct answer is 2⁹ = 512.

Yet across all six formula and Python attempts, the model counted eight characters and returned 256. Some reasoning traces show the model spending thousands of tokens reconsidering its calculations without correcting the original counting error.

The model only saw the Python source. Actually executing `len("TTHTTHHHH")` would have returned 9.

## Does input structure influence failures?

I also examined the structure of the patterns that caused failures.

| Pattern ending | Attempts | Failures | Failure rate |
| --- | ---: | ---: | ---: |
| Repeated characters | 114 | 32 | 28.1% |
| Different characters | 66 | 2 | 3.0% |

Patterns with repeated endings were approximately 9.3 times as likely to fail in these observed attempts. However, some patterns with longer repetitions were consistently solved correctly. Repetition alone does not explain the errors.

The recorded tokenisation of `TTHTTHHHH` is:

```text
[TT] [HT] [TH] [HH] [H]
```

The first four groups contain eight characters. That matches the model’s answer if it dropped the final group, but the trace doesn’t establish that it did. I also reused patterns across conditions and seeds, so the failure rates describe these attempts only.

<!-- TODO: Verify tokenisation in the actual prompt context and link the input-structure analysis. Add figure if useful. -->

## Limitations

This is a small-scale study of one model and one known mathematical problem family. The model may have seen the rule during pretraining. The test set contains only 30 unique problems, and three decoding seeds do not turn those into 90 independent problems.

The induced theory was manually condensed, and the oracle prompts differ in wording and token count. We cannot isolate representation as the sole cause of the observed differences. The baseline is also heavily limited by the generation budget.

The failure categories come from inspection of the generated reasoning traces and should not be treated as proof of the model's internal mechanism. The association with repeated endings is exploratory.

## Conclusion

I started this project to understand whether theory-assisted reasoning could work on a small language model running on consumer hardware.

On these coin patterns, a short rule helped Qwen3-4B solve more problems within a smaller observed thinking budget. The matched examples make the result especially interesting to me. Spending the same number of input tokens on answers alone did very little.

For me, the experiment raises a broader question: how much of reasoning involves discovering the right abstraction, and how much involves reliably executing it?

The next comparison I’d like to make is between reading the Python function and calling it. Would the counting errors disappear if the model could delegate that step?

## Code and reproducibility

[Theory Lab](https://github.com/shilpagopi1/theory-lab) · [Experiment 003 configuration](https://github.com/shilpagopi1/theory-lab/blob/main/experiments/exp003_robustness.yaml) · [Per-seed results](https://github.com/shilpagopi1/theory-lab/blob/main/results/reproductions/exp003_robustness/robustness-01/summary_by_seed.csv)

<!-- TODO: Check reproduction commands and links before publication. Verify the repeated-ending classification and tokenisation against the full prompts. -->

## Acknowledgements

Thanks to Jun Gao and Shuchao Bi for their paper and for inspiring this project. Theory Lab is an independent implementation and exploratory extension of their work.
