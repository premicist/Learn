---
subjectId: class-12
unitId: class12-u6-3
title: "Standard Deviation and Characteristics of Variance"
summary: "Master Standard Deviation (actual mean and direct methods) across individual, discrete, and continuous series, plus Variance and its 6 mathematical characteristics."
date: 2026-12-01
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Meaning of Standard Deviation (SD)

Introduced by Karl Pearson, **Standard Deviation ($\sigma$)** is the most widely used, reliable, and mathematically sound measure of dispersion.

> **Standard Deviation ($\sigma$)** is the **positive square root of the arithmetic mean of the squared deviations** of all observations from their actual arithmetic mean ($\bar{X}$).

Unlike Mean Deviation, which arbitrarily drops negative signs, Standard Deviation **squares** each deviation—making every term non-negative while preserving full algebraic tractability.

---

## 2. Formulas for Standard Deviation ($\sigma$)

| Series | Actual Mean Method ($x = X - \bar{X}$, $d = m - \bar{X}$) | Direct Method (Recommended for Exams) |
|---|---|---|
| **Individual** | $\sigma = \sqrt{\frac{\sum (X - \bar{X})^2}{n}} = \sqrt{\frac{\sum x^2}{n}}$ | $\sigma = \sqrt{\frac{\sum X^2}{n} - \left(\frac{\sum X}{n}\right)^2}$ |
| **Discrete** | $\sigma = \sqrt{\frac{\sum f(X - \bar{X})^2}{N}} = \sqrt{\frac{\sum fx^2}{N}}$ | $\sigma = \sqrt{\frac{\sum fX^2}{N} - \left(\frac{\sum fX}{N}\right)^2}$ |
| **Continuous** | $\sigma = \sqrt{\frac{\sum f(m - \bar{X})^2}{N}} = \sqrt{\frac{\sum fd^2}{N}}$ | $\sigma = \sqrt{\frac{\sum fm^2}{N} - \left(\frac{\sum fm}{N}\right)^2}$ |

*(Where $m$ = mid-value of class interval, $n$ = number of items, $N = \sum f$).*

> **Exam Tip:** Use the **Direct Method** whenever $\bar{X}$ is a decimal (e.g., $8.17$ or $17.59$). It avoids messy decimal subtractions and rounding errors!

---

## 3. Variance and Its Characteristics

**Variance ($\sigma^2$)** is the square of the Standard Deviation (i.e., the mean of squared deviations before taking the square root):

$$\text{Variance} = \sigma^2 = \frac{\sum (X - \bar{X})^2}{n} \quad \text{(for individual series)}$$

### Six Key Characteristics of Variance (Syllabus 6.1.3)

1. **Always non-negative:** Because deviations are squared, $\sigma^2 \ge 0$ always.
2. **Zero only for constant series:** $\sigma^2 = 0$ if and only if all observations in the dataset are identical (no dispersion).
3. **Sensitive to extreme values:** Squaring gives disproportionately higher weight to large outliers compared to Mean Deviation.
4. **Independent of change of origin:** Adding or subtracting a constant $c$ to every observation leaves variance unchanged:
   $$\text{Var}(X \pm c) = \text{Var}(X)$$
5. **Affected by change of scale:** Multiplying every observation by a constant $k$ multiplies the variance by $k^2$ (and multiplies SD by $|k|$):
   $$\text{Var}(kX) = k^2\,\text{Var}(X), \qquad \text{SD}(kX) = |k|\,\text{SD}(X)$$
6. **Amenable to algebraic treatment:** The combined variance of two or more groups can be computed directly from their individual sizes, means, and variances.

---

## 4. Step-by-Step Solved Numericals (Direct Method)

### 4.1 Individual Series
**Calculate Mean, Variance, and Standard Deviation for Marks ($X$):** $1, 5, 8, 9, 11, 15$.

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
- **Mean ($\bar{X}$):** $\frac{49}{6} = \mathbf{8.17}$
- **Variance ($\sigma^2$):**
  $$\sigma^2 = \frac{\sum X^2}{n} - \left(\frac{\sum X}{n}\right)^2 = \frac{517}{6} - \left(\frac{49}{6}\right)^2 = 86.1667 - 66.6944 = \mathbf{19.47}$$
- **Standard Deviation ($\sigma$):** $\sqrt{19.4722} = \mathbf{4.41}$

---

### 4.2 Discrete Series
**Calculate Standard Deviation and Variance:**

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

---

### 4.3 Continuous Series
**Calculate Standard Deviation and Variance:**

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

---

## 📌 Key Takeaways

- **Standard Deviation ($\sigma$)** is the square root of **Variance ($\sigma^2$)**.
- Always compute $fX^2$ as $X \times fX$ (or $fm^2$ as $m \times fm$) in your table—never square $fX$ by mistake!
- Variance does **not** change when a constant is added or subtracted, but scales by $k^2$ when multiplied by $k$.
