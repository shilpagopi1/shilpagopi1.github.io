---
title: Theory-Assisted Reasoning in Small Language Models
date: 2026-12-13
projectStatus: Completed
paper: https://arxiv.org/abs/2611.34751
repository: https://github.com/shilpagopi1/theory-lab
summary: Investigating theory utility, reasoning efficiency and symbolic execution failures using Qwen3-4B.
categories: [LLM Reasoning]
showToc: false
hideMeta: true
---
Inspired by Jun Gao and Shuchao Bi's paper, What Is a Theory Worth to an LLM Solver? Measuring, Inducing, and Merging Theories in Context, this project investigates how mathematical knowledge supplied at inference time influences the reasoning capabilities of small language models.

Using Qwen3-4B, I explored theory induction, different representations of mathematical knowledge, reasoning efficiency and the limitations of symbolic execution.

The study involved 630 inference attempts across seven experimental conditions and three decoding seeds.

**Key findings**

- **Theory utility** - With the same generation budget, Qwen3-4B went from 0% accuracy without a rule to 83.3% when given the correct rule as Python code.
- **Theory versus examples** - Answer-only examples yielded 1.1% accuracy, even when they used the same average number of input tokens as the Python rule.
- **Theory representation** - The model achieved 83.3% accuracy with Python and 78.9% with a formula, compared with 20% for step-by-step instructions in prose.
- **Symbolic execution** - Character-counting errors accounted for 26 of the 34 failures (76.5%) across the formula and Python conditions.

**Reference**

Gao, J., & Bi, S. (2026). *What Is a Theory Worth to an LLM Solver? Measuring, Inducing, and Merging Theories in Context.* [arXiv:2611.34751]({{< param paper >}}) [cs.AI]. [DOI 10.48550/arXiv.2611.34751](https://doi.org/10.48550/arXiv.2611.34751)
