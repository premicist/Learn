---
subjectId: class-12
unitId: class12-u6-3
title: "Introduction, Range, and Quartile Deviation"
summary: "Understand absolute vs. relative measures of dispersion, calculate Range and Coefficient of Range, and master Quartile Deviation across individual, discrete, and continuous series."
date: 2026-12-01
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Meaning and Importance of Dispersion

A measure of central tendency (Mean, Median, Mode) gives only a single representative value for a dataset. However, two datasets can have the exact same average yet differ widely in how their values are spread out.

> **Dispersion** (or **variation**) is the extent to which individual observations scatter or spread around a central value (average).

### 1.1 Absolute vs. Relative Measures of Dispersion

| Type | Definition | Units | Use Case | Examples |
|---|---|---|---|---|
| **Absolute Measure** | Measures spread in the **same unit** as the original data | Rs., kg, cm, marks | Studying variation within a **single** dataset | Range, Quartile Deviation ($QD$), Mean Deviation ($MD$), Standard Deviation ($\sigma$), Variance ($\sigma^2$) |
| **Relative Measure** | A **unit-free ratio or percentage** dividing the absolute measure by a central value | Pure number or `%` | Comparing variability or consistency across **two or more** datasets with different units or means | Coefficient of Range, Coefficient of $QD$, Coefficient of $MD$, Coefficient of Variation ($CV$) |

---

## 2. Range and Coefficient of Range

**Range** is the simplest measure of dispersion. It is the difference between the largest ($L$) and smallest ($S$) values in a series.

$$\text{Range} = L - S$$

$$\text{Coefficient of Range} = \frac{L - S}{L + S}$$

> **Important Rule:** In discrete and continuous series, **ignore frequencies** when calculating Range. Only consider the largest and smallest values of the variable $X$ (or the upper limit of the highest class minus the lower limit of the lowest class).

### Solved Example 1 (Individual Series)
**Find the Range and Coefficient of Range for the data:** $45, 20, 25, 15, 40, 50, 35, 30$.

**Solution:**
1. Arrange in ascending order: $15, 20, 25, 30, 35, 40, 45, 50$.
2. Largest item ($L$) = $50$; Smallest item ($S$) = $15$.
3. $\text{Range} = L - S = 50 - 15 = \mathbf{35}$
4. $\text{Coefficient of Range} = \frac{L - S}{L + S} = \frac{50 - 15}{50 + 15} = \frac{35}{65} = \mathbf{0.54}$

---

## 3. Quartile Deviation (QD) and Coefficient of QD

**Quartile Deviation** (also called **Semi-Interquartile Range**) measures the spread of the middle $50\%$ of observations, avoiding distortion from extreme outliers.

$$QD = \frac{Q_3 - Q_1}{2}$$

$$\text{Coefficient of } QD = \frac{Q_3 - Q_1}{Q_3 + Q_1}$$

Where $Q_1$ is the **Lower Quartile** (25th percentile) and $Q_3$ is the **Upper Quartile** (75th percentile).

### 3.1 Formulas for $Q_1$ and $Q_3$ Across Series

| Measure | Individual Series | Discrete Series | Continuous Series |
|---|---|---|---|
| **Lower Quartile ($Q_1$)** | $\left(\frac{n+1}{4}\right)^{\text{th}}\text{ item}$ | $\left(\frac{N+1}{4}\right)^{\text{th}}\text{ item}$ in $cf$ | $Q_1 = L + \frac{\frac{N}{4} - cf}{f} \times h$ |
| **Upper Quartile ($Q_3$)** | $\left(\frac{3(n+1)}{4}\right)^{\text{th}}\text{ item}$ | $\left(\frac{3(N+1)}{4}\right)^{\text{th}}\text{ item}$ in $cf$ | $Q_3 = L + \frac{\frac{3N}{4} - cf}{f} \times h$ |

*(For continuous series: $L$ = lower limit of quartile class, $cf$ = cumulative frequency of preceding class, $f$ = frequency of quartile class, $h$ = class width, $N = \sum f$).*

### Solved Example 2 (1-Mark Question)
**If the difference and sum of the upper ($Q_3$) and lower ($Q_1$) quartiles are $20$ and $48$ respectively, find the Coefficient of Quartile Deviation.**

**Solution:**
- Given: $Q_3 - Q_1 = 20$ and $Q_3 + Q_1 = 48$
- $\text{Coefficient of } QD = \frac{Q_3 - Q_1}{Q_3 + Q_1} = \frac{20}{48} = \mathbf{0.42}$

### Solved Example 3 (5-Mark Continuous Series)
**Find the Quartile Deviation and Coefficient of Quartile Deviation from the following wage distribution:**

| Wages (Rs.) | 0–10 | 10–20 | 20–30 | 30–40 | 40–50 | 50–60 | 60–70 |
|---|---|---|---|---|---|---|---|
| No. of Workers ($f$) | 5 | 3 | 7 | 5 | 10 | 3 | 2 |

**Solution:**

| Wages ($X$) | Frequency ($f$) | Cumulative Frequency ($cf$) |
|---|---|---|
| 0–10 | 5 | 5 |
| 10–20 | 3 | 8 |
| **20–30** | **7** | **15** ← $Q_1$ class |
| 30–40 | 5 | 20 |
| **40–50** | **10** | **30** ← $Q_3$ class |
| 50–60 | 3 | 33 |
| 60–70 | 2 | $N = 35$ |

1. **Calculate $Q_1$:**
   - Position of $Q_1 = \frac{N}{4} = \frac{35}{4} = 8.75^{\text{th}}$ item $\implies$ lies in class **20–30** ($L = 20, cf = 8, f = 7, h = 10$).
   $$Q_1 = 20 + \frac{8.75 - 8}{7} \times 10 = 20 + \frac{7.5}{7} = 20 + 1.07 = \text{Rs. } 21.07$$

2. **Calculate $Q_3$:**
   - Position of $Q_3 = \frac{3N}{4} = \frac{3 \times 35}{4} = 26.25^{\text{th}}$ item $\implies$ lies in class **40–50** ($L = 40, cf = 20, f = 10, h = 10$).
   $$Q_3 = 40 + \frac{26.25 - 20}{10} \times 10 = 40 + 6.25 = \text{Rs. } 46.25$$

3. **Calculate $QD$ and Coefficient of $QD$:**
   $$QD = \frac{Q_3 - Q_1}{2} = \frac{46.25 - 21.07}{2} = \frac{25.18}{2} = \mathbf{\text{Rs. } 12.59}$$
   $$\text{Coefficient of } QD = \frac{46.25 - 21.07}{46.25 + 21.07} = \frac{25.18}{67.32} = \mathbf{0.374}$$

---

## 📌 Key Takeaways

- **Absolute measures** retain the original units; **relative measures** are unit-free ratios used to compare different datasets.
- **Range ($L - S$)** is quick to compute but heavily affected by extreme outliers; always ignore frequencies.
- **Quartile Deviation ($\frac{Q_3 - Q_1}{2}$)** ignores the extreme $25\%$ tails on both ends, making it ideal for open-ended distributions.
