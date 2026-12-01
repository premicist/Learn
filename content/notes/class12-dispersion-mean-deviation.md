---
subjectId: class-12
unitId: class12-u6-3
title: "Mean Deviation and Central Tendency Review"
summary: "Learn how to calculate Mean Deviation (MD) and Coefficient of MD from Mean, Median, and Mode across individual, discrete, and continuous series."
date: 2026-12-01
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Meaning of Mean Deviation (MD)

While Range and Quartile Deviation depend only on two values, **Mean Deviation** (also called **Average Deviation**) uses **every single observation** in the dataset.

> **Mean Deviation ($MD$)** is the arithmetic average of the absolute deviations (ignoring $\pm$ signs) of all observations from a central value—Mean ($\bar{X}$), Median ($M_d$), or Mode ($M_o$).

### Why Use Absolute Values ($|\cdot|$)?
The algebraic sum of deviations from the arithmetic mean is always zero: $\sum (X - \bar{X}) = 0$. To prevent positive and negative deviations from cancelling each other out, Mean Deviation takes the **modulus (absolute value)** $|X - \bar{X}|$.

---

## 2. Formulas for Mean Deviation and Coefficient of MD

| Base Used | Individual Series | Discrete Series | Continuous Series | Coefficient of MD |
|---|---|---|---|---|
| **From Mean ($\bar{X}$)** | $\frac{\sum \|X - \bar{X}\|}{n}$ | $\frac{\sum f\|X - \bar{X}\|}{N}$ | $\frac{\sum f\|m - \bar{X}\|}{N}$ | $\frac{MD_{\bar{X}}}{\bar{X}}$ |
| **From Median ($M_d$)** | $\frac{\sum \|X - M_d\|}{n}$ | $\frac{\sum f\|X - M_d\|}{N}$ | $\frac{\sum f\|m - M_d\|}{N}$ | $\frac{MD_{M_d}}{M_d}$ |
| **From Mode ($M_o$)** | $\frac{\sum \|X - M_o\|}{n}$ | $\frac{\sum f\|X - M_o\|}{N}$ | $\frac{\sum f\|m - M_o\|}{N}$ | $\frac{MD_{M_o}}{M_o}$ |

*(Where $m$ = mid-value of each class interval, $n$ = number of observations, $N = \sum f$).*

> **Exam Tip:** If a question asks for Mean Deviation without specifying the base, it is standard practice to compute it from the **Median** (since $MD$ is minimum when taken from Median) or the **Mean**.

---

## 3. Quick Review: Mean, Median, and Mode Formulas

Before finding Mean Deviation, you must first calculate the chosen central value:

| Measure | Individual Series | Discrete Series | Continuous Series |
|---|---|---|---|
| **Arithmetic Mean ($\bar{X}$)** | $\frac{\sum X}{n}$ | $\frac{\sum fX}{N}$ | $\frac{\sum fm}{N}$ |
| **Median ($M_d$)** | $\left(\frac{n+1}{2}\right)^{\text{th}}\text{ item}$ | $\left(\frac{N+1}{2}\right)^{\text{th}}\text{ item}$ in $cf$ | $L + \frac{\frac{N}{2} - cf}{f} \times h$ |
| **Mode ($M_o$)** | Most repeated value, or $3M_d - 2\bar{X}$ | Value with highest frequency | $L + \frac{\Delta_1}{\Delta_1 + \Delta_2} \times h$ *(where $\Delta_1 = f_1 - f_0, \Delta_2 = f_1 - f_2$)* |

---

## 4. Worked Numerical Examples

### Example 1: Individual Series (MD from Mean)
**Calculate Mean Deviation from Mean and its Coefficient for:** $10, 12, 14, 16, 18$.

**Solution:**
1. **Mean ($\bar{X}$):** $\frac{10 + 12 + 14 + 16 + 18}{5} = \frac{70}{5} = 14$
2. **Deviation Table:**

| $X$ | $\|X - \bar{X}\| = \|X - 14\|$ |
|---|---|
| 10 | 4 |
| 12 | 2 |
| 14 | 0 |
| 16 | 2 |
| 18 | 4 |
| **$n = 5$** | **$\sum \|X - \bar{X}\| = 12$** |

3. **Mean Deviation ($MD_{\bar{X}}$):** $\frac{\sum |X - \bar{X}|}{n} = \frac{12}{5} = \mathbf{2.4}$
4. **Coefficient of $MD_{\bar{X}}$:** $\frac{MD_{\bar{X}}}{\bar{X}} = \frac{2.4}{14} = \mathbf{0.1714}$

---

### Example 2: Discrete Series (MD from Median)
**Find Mean Deviation from Median and its Coefficient:**

| $X$ | 10 | 20 | 30 | 40 | 50 |
|---|---|---|---|---|---|
| $f$ | 2 | 4 | 8 | 4 | 2 |

**Solution:**
1. **Find Median ($M_d$):**

| $X$ | $f$ | $cf$ | $\|X - M_d\| = \|X - 30\|$ | $f\|X - M_d\|$ |
|---|---|---|---|---|
| 10 | 2 | 2 | 20 | 40 |
| 20 | 4 | 6 | 10 | 40 |
| **30** | **8** | **14** | **0** | **0** |
| 40 | 4 | 18 | 10 | 40 |
| 50 | 2 | 20 | 20 | 40 |
| **Total** | **$N = 20$** | — | — | **$\sum f\|X - M_d\| = 160$** |

- Position of $M_d = \left(\frac{N+1}{2}\right)^{\text{th}} = \left(\frac{20+1}{2}\right)^{\text{th}} = 10.5^{\text{th}}$ item $\implies$ lies in $cf = 14 \implies M_d = 30$.
2. **Mean Deviation ($MD_{M_d}$):** $\frac{\sum f|X - M_d|}{N} = \frac{160}{20} = \mathbf{8.0}$
3. **Coefficient of $MD_{M_d}$:** $\frac{MD_{M_d}}{M_d} = \frac{8}{30} = \mathbf{0.2667}$

---

### Example 3: Continuous Series (MD from Mean)
**Calculate Mean Deviation from Mean and its Coefficient:**

| Class | 0–10 | 10–20 | 20–30 | 30–40 | 40–50 |
|---|---|---|---|---|---|
| $f$ | 4 | 6 | 10 | 6 | 4 |

**Solution:**

| Class | Mid-value ($m$) | $f$ | $fm$ | $\|m - \bar{X}\| = \|m - 25\|$ | $f\|m - \bar{X}\|$ |
|---|---|---|---|---|---|
| 0–10 | 5 | 4 | 20 | 20 | 80 |
| 10–20 | 15 | 6 | 90 | 10 | 60 |
| 20–30 | 25 | 10 | 250 | 0 | 0 |
| 30–40 | 35 | 6 | 210 | 10 | 60 |
| 40–50 | 45 | 4 | 180 | 20 | 80 |
| **Total** | — | **$N = 30$** | **$\sum fm = 750$** | — | **$\sum f\|m - \bar{X}\| = 280$** |

1. **Mean ($\bar{X}$):** $\frac{\sum fm}{N} = \frac{750}{30} = 25$
2. **Mean Deviation ($MD_{\bar{X}}$):** $\frac{280}{30} = \mathbf{9.33}$
3. **Coefficient of $MD_{\bar{X}}$:** $\frac{9.33}{25} = \mathbf{0.3733}$

---

## 📌 Key Takeaways

- **Mean Deviation** uses every item in the series and ignores algebraic signs using absolute values ($|\cdot|$).
- Always compute the base (**Mean, Median, or Mode**) accurately before building the $|X - \text{Base}|$ column.
- **Merit:** Less affected by extreme values than Standard Deviation; **Demerit:** Ignoring $\pm$ signs makes it unsuitable for advanced algebraic treatment.
