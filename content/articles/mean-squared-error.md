---
title: How one large error changes mean squared error
date: 2026-12-12
draft: true
tags: [regression, metrics]
math: true
summary: Two sets of predictions can have the same average absolute error. Squaring the errors shows where they differ.
---

## A three-prediction example

Imagine two models predicting the same three values. Both miss by a total of six units in absolute terms.

| Model | Absolute errors | Mean absolute error | Mean squared error |
|:------|:----------------|--------------------:|-------------------:|
| A | 2, 2, 2 | 2 | 4 |
| B | 0, 0, 6 | 2 | 12 |

Model B gets two predictions exactly right. Why is its mean squared error three times as high?

## Squaring before averaging

For `n` observations with targets \(y_i\) and predictions \(\hat y_i\), the mean squared error is

$$
\mathrm{MSE} = \frac{1}{n}\sum_{i=1}^{n}(y_i - \hat y_i)^2.
$$

Model A contributes three squared errors of four each. Model B's single miss contributes 36. Dividing each total by three gives the last column.

## Check the arithmetic

```python
from statistics import mean

for errors in ([2, 2, 2], [0, 0, 6]):
    print(mean(e**2 for e in errors))  # 4, then 12
```

If a single large miss is especially costly, the squared error makes that difference visible. If each unit of error costs the same, mean absolute error reflects that cost directly.
