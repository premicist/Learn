---
subjectId: class-12
unitId: class12-u6-3
title: "Coefficient of Variation (CV) and Consistency Analysis"
summary: "Understand Coefficient of SD and Coefficient of Variation (CV) to compare variability, risk, and consistency across two or more datasets."
date: 2026-12-01
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Why Standard Deviation Alone Is Not Enough

Standard Deviation ($\sigma$) is an **absolute measure** expressed in the same unit as the data (Rs., kg, runs, marks). You cannot directly compare the $\sigma$ of two datasets if:
1. They are measured in **different units** (e.g., heights in cm vs. weights in kg), or
2. Their **averages (means)** differ significantly (e.g., a Rs. 500 spread around a Rs. 1,000 wage vs. a Rs. 500 spread around a Rs. 50,000 salary).

To make fair comparisons, we convert Standard Deviation into a **relative, unit-free measure** called the **Coefficient of Variation (CV)**.

---

## 2. Formulas for Coefficient of SD and CV

$$\text{Coefficient of SD} = \frac{\sigma}{\bar{X}}$$

$$\text{Coefficient of Variation (CV)} = \frac{\sigma}{\bar{X}} \times 100\%$$

Where:
- $\sigma$ = Standard Deviation
- $\bar{X}$ = Arithmetic Mean

---

## 3. The Decision Rule: Consistency vs. Variability

When comparing two or more series (factories, batsmen, investment portfolios, branches):

| Comparison Outcome | Economic / Statistical Interpretation |
|---|---|
| **Lower $CV$** | **More consistent**, uniform, stable, and reliable (less relative dispersion) |
| **Higher $CV$** | **More variable**, erratic, unstable, and risky (greater relative dispersion) |

> **Exam Tip:** Always conclude a $CV$ comparison problem with two explicit sentences: (1) which group has **greater variability** (higher $CV$), and (2) which group is **more consistent** (lower $CV$).

---

## 4. Worked Exam Problems

### Example 1: Finding Missing Mean from CV and SD (1-Mark Question)
**If the coefficient of variation is $0.39$ (i.e., $39\%$) and standard deviation is $7.48$, find the mean.**

**Solution:**
- Given: $\text{Coefficient of SD} = \frac{\sigma}{\bar{X}} = 0.39$, and $\sigma = 7.48$.
- Substituting values:
  $$0.39 = \frac{7.48}{\bar{X}}$$
  $$\bar{X} = \frac{7.48}{0.39} = \mathbf{19.18}$$

---

### Example 2: Comparing Two Factories (5-Mark Board Question)
**If the coefficients of variation (as decimals) of Factory A and Factory B are $0.78$ and $0.96$ respectively, find:**
- **(a)** In which factory is there greater variation in the distribution of wages per employee?
- **(b)** Which factory shows more consistency?

**Solution:**
- $CV_A = 0.78 \times 100\% = \mathbf{78\%}$
- $CV_B = 0.96 \times 100\% = \mathbf{96\%}$
- **(a)** Since $CV_B (96\%) > CV_A (78\%)$, **Factory B** has greater variation in wage distribution per employee.
- **(b)** Since $CV_A (78\%) < CV_B (96\%)$, **Factory A** shows more consistency in wages.

---

### Example 3: Comparing Two Batsmen from Raw Scores
**The scores of two batsmen A and B in 5 innings are:**
- **Batsman A:** $40, 50, 60, 50, 50$
- **Batsman B:** $10, 90, 50, 20, 80$

**Who is a better scorer on average, and who is more consistent?**

**Solution:**
1. **For Batsman A:**
   - $\bar{X}_A = \frac{40 + 50 + 60 + 50 + 50}{5} = \frac{250}{5} = 50$
   - Deviations $(X - 50)$: $-10, 0, +10, 0, 0 \implies \sum (X - \bar{X}_A)^2 = 100 + 0 + 100 + 0 + 0 = 200$
   - $\sigma_A = \sqrt{\frac{200}{5}} = \sqrt{40} = 6.32$
   - $CV_A = \frac{6.32}{50} \times 100\% = \mathbf{12.64\%}$

2. **For Batsman B:**
   - $\bar{X}_B = \frac{10 + 90 + 50 + 20 + 80}{5} = \frac{250}{5} = 50$
   - Deviations $(X - 50)$: $-40, +40, 0, -30, +30 \implies \sum (X - \bar{X}_B)^2 = 1600 + 1600 + 0 + 900 + 900 = 5,000$
   - $\sigma_B = \sqrt{\frac{5,000}{5}} = \sqrt{1,000} = 31.62$
   - $CV_B = \frac{31.62}{50} \times 100\% = \mathbf{63.24\%}$

3. **Conclusion:** Both batsmen have the **same average score ($50$ runs)**, but since $CV_A (12.64\%) < CV_B (63.24\%)$, **Batsman A is far more consistent**.

---

## 📌 Key Takeaways

- **$CV = \frac{\sigma}{\bar{X}} \times 100\%$** is a unit-free percentage used to compare spread across different datasets.
- **Lower $CV \implies$ More Consistent**; **Higher $CV \implies$ More Variable / Risky**.
- If you are given $CV$ as a decimal (e.g., $0.39$), it represents $\frac{\sigma}{\bar{X}}$ directly; multiply by $100$ to express it as $39\%$.
