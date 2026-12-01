---
subjectId: class-12
unitId: class12-u6-3
title: "Measures of Dispersion"
summary: "Complete guide to Range, Quartile Deviation, Mean Deviation, Standard Deviation, Variance, and Coefficient of Variation across individual, discrete, and continuous series with solved NEB numericals."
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

> **Important Rule:** In discrete and continuous series, **ignore frequencies** when calculating Range. Only consider the largest and smallest values of the variable $X$ (or upper limit of the highest class minus lower limit of the lowest class).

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

### Solved Example 2 (Short 1-Mark Question)
**If the difference and sum of the upper ($Q_3$) and lower ($Q_1$) quartiles are $20$ and $48$ respectively, find the Coefficient of Quartile Deviation.**

**Solution:**
- Given: $Q_3 - Q_1 = 20$ and $Q_3 + Q_1 = 48$
- $\text{Coefficient of } QD = \frac{Q_3 - Q_1}{Q_3 + Q_1} = \frac{20}{48} = \mathbf{0.42}$

### Solved Example 3 (Continuous Series)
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

## 4. Mean Deviation (MD)

**Mean Deviation** is the arithmetic average of the absolute deviations (ignoring $\pm$ signs) of all observations from a central value—Mean ($\bar{X}$), Median ($M_d$), or Mode ($M_o$).

| Base Used | Individual Series | Discrete Series | Continuous Series | Coefficient of MD |
|---|---|---|---|---|
| **From Mean ($\bar{X}$)** | $\frac{\sum \|X - \bar{X}\|}{n}$ | $\frac{\sum f\|X - \bar{X}\|}{N}$ | $\frac{\sum f\|m - \bar{X}\|}{N}$ | $\frac{MD_{\bar{X}}}{\bar{X}}$ |
| **From Median ($M_d$)** | $\frac{\sum \|X - M_d\|}{n}$ | $\frac{\sum f\|X - M_d\|}{N}$ | $\frac{\sum f\|m - M_d\|}{N}$ | $\frac{MD_{M_d}}{M_d}$ |
| **From Mode ($M_o$)** | $\frac{\sum \|X - M_o\|}{n}$ | $\frac{\sum f\|X - M_o\|}{N}$ | $\frac{\sum f\|m - M_o\|}{N}$ | $\frac{MD_{M_o}}{M_o}$ |

*(Where $m$ = mid-value of each class interval, $N = \sum f$).*

### Supporting Central Tendency Formulas

| Measure | Individual Series | Discrete Series | Continuous Series |
|---|---|---|---|
| **Mean ($\bar{X}$)** | $\frac{\sum X}{n}$ | $\frac{\sum fX}{N}$ | $\frac{\sum fm}{N}$ |
| **Median ($M_d$)** | $\left(\frac{n+1}{2}\right)^{\text{th}}\text{ item}$ | $\left(\frac{N+1}{2}\right)^{\text{th}}\text{ item}$ in $cf$ | $L + \frac{\frac{N}{2} - cf}{f} \times h$ |
| **Mode ($M_o$)** | Most repeated value, or $3M_d - 2\bar{X}$ | Value with highest frequency | $L + \frac{\Delta_1}{\Delta_1 + \Delta_2} \times h$ *(where $\Delta_1 = f_1 - f_0, \Delta_2 = f_1 - f_2$)* |

---

## 5. Standard Deviation (SD), Variance, and Coefficient of Variation (CV)

**Standard Deviation ($\sigma$)**, introduced by Karl Pearson, is the most widely used and mathematically rigorous measure of dispersion. It is the **positive square root of the arithmetic mean of the squared deviations** of all observations from their actual mean.

### 5.1 Formulas for Standard Deviation ($\sigma$)

| Series | Actual Mean Method ($x = X - \bar{X}$, $d = m - \bar{X}$) | Direct Method (Recommended for Exams) |
|---|---|---|
| **Individual** | $\sigma = \sqrt{\frac{\sum (X - \bar{X})^2}{n}} = \sqrt{\frac{\sum x^2}{n}}$ | $\sigma = \sqrt{\frac{\sum X^2}{n} - \left(\frac{\sum X}{n}\right)^2}$ |
| **Discrete** | $\sigma = \sqrt{\frac{\sum f(X - \bar{X})^2}{N}} = \sqrt{\frac{\sum fx^2}{N}}$ | $\sigma = \sqrt{\frac{\sum fX^2}{N} - \left(\frac{\sum fX}{N}\right)^2}$ |
| **Continuous** | $\sigma = \sqrt{\frac{\sum f(m - \bar{X})^2}{N}} = \sqrt{\frac{\sum fd^2}{N}}$ | $\sigma = \sqrt{\frac{\sum fm^2}{N} - \left(\frac{\sum fm}{N}\right)^2}$ |

### 5.2 Variance and Its Characteristics

**Variance ($\sigma^2$)** is simply the square of the standard deviation:

$$\text{Variance} = \sigma^2 = \frac{\sum (X - \bar{X})^2}{n} \quad \text{(for individual series)}$$

**Key Characteristics of Variance:**
1. **Always non-negative:** Since deviations are squared, $\sigma^2 \ge 0$ always.
2. **Zero only for constant series:** $\sigma^2 = 0$ if and only if every observation in the dataset is identical.
3. **Sensitive to extreme values:** Squaring gives disproportionately higher weight to large outliers.
4. **Independent of change of origin:** Adding or subtracting a constant $c$ to every observation leaves the variance unchanged: $\text{Var}(X \pm c) = \text{Var}(X)$.
5. **Affected by change of scale:** Multiplying every observation by a constant $k$ multiplies the variance by $k^2$: $\text{Var}(kX) = k^2 \text{Var}(X)$ (and multiplies SD by $|k|$).
6. **Amenable to algebraic treatment:** Variance of combined groups can be computed from group means, sizes, and variances.

### 5.3 Coefficient of SD and Coefficient of Variation (CV)

$$\text{Coefficient of SD} = \frac{\sigma}{\bar{X}}$$

$$\text{Coefficient of Variation (CV)} = \frac{\sigma}{\bar{X}} \times 100\%$$

**Decision Rule for Comparing Consistency:**
- **Lower CV $\implies$ Greater consistency / uniformity / stability.**
- **Higher CV $\implies$ Greater variability / dispersion / risk.**

### Solved Example 4 (Finding Mean from CV and SD)
**If the coefficient of variation is $0.39$ (i.e., $39\%$) and standard deviation is $7.48$, find the mean.**

**Solution:**
- $\text{Coefficient of SD} = \frac{\sigma}{\bar{X}} \implies 0.39 = \frac{7.48}{\bar{X}}$
- $\bar{X} = \frac{7.48}{0.39} = \mathbf{19.18}$

### Solved Example 5 (Comparing Consistency — 5-Mark Board Question)
**If the coefficients of variation (as decimals) of Factory A and Factory B are $0.78$ and $0.96$ respectively:**
- **(a)** In which factory is there greater variation in the distribution of wages per employee?
- **(b)** Which factory shows more consistency?

**Solution:**
- $CV_A = 0.78 \times 100\% = 78\%$
- $CV_B = 0.96 \times 100\% = 96\%$
- **(a)** Since $CV_B (96\%) > CV_A (78\%)$, **Factory B** has greater variation in wage distribution.
- **(b)** Since $CV_A (78\%) < CV_B (96\%)$, **Factory A** shows more consistency in wages.

---

## 6. Step-by-Step Solved Numericals for Standard Deviation

### 6.1 Individual Series (Direct Method)
**Calculate Mean, Variance, Standard Deviation, and CV for Marks ($X$):** $1, 5, 8, 9, 11, 15$.

| $X$ | $X^2$ |
|---|---|
| 1 | 1 |
| 5 | 25 |
| 8 | 64 |
| 9 | 81 |
| 11 | 121 |
| 15 | 225 |
| **$\sum X = 49$** | **$\sum X^2 = 517$** |

- $n = 6$
- **Mean ($\bar{X}$):** $\frac{\sum X}{n} = \frac{49}{6} = \mathbf{8.17}$
- **Variance ($\sigma^2$):** $\frac{\sum X^2}{n} - \left(\frac{\sum X}{n}\right)^2 = \frac{517}{6} - \left(\frac{49}{6}\right)^2 = 86.1667 - 66.6944 = \mathbf{19.47}$
- **Standard Deviation ($\sigma$):** $\sqrt{19.4722} = \mathbf{4.41}$
- **Coefficient of Variation ($CV$):** $\frac{4.4127}{8.1667} \times 100\% = \mathbf{54.03\%}$

---

### 6.2 Discrete Series (Direct Method)
**Calculate Standard Deviation, Variance, and CV:**

| Marks ($X$) | 5 | 10 | 15 | 20 | 25 |
|---|---|---|---|---|---|
| Frequency ($f$) | 2 | 6 | 4 | 6 | 9 |

**Calculation Table:**

| $X$ | $f$ | $fX$ | $fX^2 = X \times fX$ |
|---|---|---|---|
| 5 | 2 | 10 | 50 |
| 10 | 6 | 60 | 600 |
| 15 | 4 | 60 | 900 |
| 20 | 6 | 120 | 2,400 |
| 25 | 9 | 225 | 5,625 |
| **Total** | **$N = 27$** | **$\sum fX = 475$** | **$\sum fX^2 = 9,575$** |

- **Mean ($\bar{X}$):** $\frac{475}{27} = \mathbf{17.59}$
- **Variance ($\sigma^2$):** $\frac{9,575}{27} - \left(\frac{475}{27}\right)^2 = 354.6296 - 309.4993 = \mathbf{45.13}$
- **Standard Deviation ($\sigma$):** $\sqrt{45.1303} = \mathbf{6.72}$
- **Coefficient of Variation ($CV$):** $\frac{6.7179}{17.5926} \times 100\% = \mathbf{38.19\%}$

---

### 6.3 Continuous Series (Direct Method)
**Calculate Standard Deviation, Variance, and CV:**

| Marks ($X$) | 5–10 | 10–15 | 15–20 | 20–25 |
|---|---|---|---|---|
| Frequency ($f$) | 2 | 8 | 6 | 3 |

**Calculation Table:**

| Class Interval | Mid-value ($m$) | Frequency ($f$) | $fm$ | $fm^2 = m \times fm$ |
|---|---|---|---|---|
| 5–10 | 7.5 | 2 | 15.0 | 112.50 |
| 10–15 | 12.5 | 8 | 100.0 | 1,250.00 |
| 15–20 | 17.5 | 6 | 105.0 | 1,837.50 |
| 20–25 | 22.5 | 3 | 67.5 | 1,518.75 |
| **Total** | — | **$N = 19$** | **$\sum fm = 287.5$** | **$\sum fm^2 = 4,718.75$** |

- **Mean ($\bar{X}$):** $\frac{287.5}{19} = \mathbf{15.13}$
- **Variance ($\sigma^2$):** $\frac{4,718.75}{19} - \left(\frac{287.5}{19}\right)^2 = 248.3553 - 228.9647 = \mathbf{19.39}$
- **Standard Deviation ($\sigma$):** $\sqrt{19.3906} = \mathbf{4.40}$
- **Coefficient of Variation ($CV$):** $\frac{4.4035}{15.1316} \times 100\% = \mathbf{29.10\%}$

---

## 📌 Key Takeaways

- **Range ($L - S$):** Quickest measure; ignore frequencies in grouped data.
- **Quartile Deviation ($\frac{Q_3 - Q_1}{2}$):** Best when data has open-ended classes or extreme outliers.
- **Mean Deviation:** Uses absolute deviations ($|X - \bar{X}|$) ignoring signs.
- **Standard Deviation ($\sigma$) & Variance ($\sigma^2$):** Mathematically ideal; independent of origin ($\pm c$) but scales with multiplication ($\times k$ for SD, $\times k^2$ for Variance).
- **Coefficient of Variation ($CV = \frac{\sigma}{\bar{X}} \times 100\%$):** The definitive tool to compare **consistency**—smaller $CV$ means greater consistency.
