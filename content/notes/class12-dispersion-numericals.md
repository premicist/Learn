---
subjectId: class-12
unitId: class12-u6-3
title: "Solved Numericals & Board Exam Practice"
summary: "Master formula cheat-sheet, 1-mark and 5-mark NEB board exam numericals, and self-practice problems with answer keys for Measures of Dispersion."
date: 2026-12-01
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Master Formula Cheat-Sheet

| Measure | Absolute Formula | Relative Formula (Coefficient) |
|---|---|---|
| **Range** | $L - S$ | $\frac{L - S}{L + S}$ |
| **Quartile Deviation ($QD$)** | $\frac{Q_3 - Q_1}{2}$ | $\frac{Q_3 - Q_1}{Q_3 + Q_1}$ |
| **Mean Deviation ($MD$)** | $\frac{\sum \|X - \text{Base}\|}{n}$ *(or $\frac{\sum f\|X - \text{Base}\|}{N}$)* | $\frac{MD}{\text{Base}}$ *(Mean, Median, or Mode)* |
| **Standard Deviation ($\sigma$)** | $\sqrt{\frac{\sum X^2}{n} - \left(\frac{\sum X}{n}\right)^2}$ *(Direct)* | $\text{Coeff. of SD} = \frac{\sigma}{\bar{X}}$; $\quad CV = \frac{\sigma}{\bar{X}} \times 100\%$ |
| **Variance ($\sigma^2$)** | $\sigma^2 = \frac{\sum (X - \bar{X})^2}{n}$ | — |

---

## 2. Quick 1-Mark Exam Numericals

### Q1. Missing Observation from Mean
**Find the value of $K$ if the mean of the given income (in Rs.) is $9$:** $8, 4, 12, K, 10, 13$.
- $\bar{X} = \frac{\sum X}{n} \implies 9 = \frac{8 + 4 + 12 + K + 10 + 13}{6} = \frac{47 + K}{6}$
- $47 + K = 54 \implies K = 54 - 47 = \mathbf{7}$

### Q2. Empirical Relationship (Asymmetrical Distribution)
**If the Mode of an asymmetrical distribution is $370$ and Median is $300$, find the Mean.**
- Using $M_o = 3M_d - 2\bar{X}$:
- $370 = 3(300) - 2\bar{X} \implies 2\bar{X} = 900 - 370 = 530 \implies \bar{X} = \mathbf{265}$

### Q3. Coefficient of Quartile Deviation
**If $Q_1 = 25$ and $Q_3 = 75$, find $QD$ and Coefficient of $QD$.**
- $QD = \frac{75 - 25}{2} = \mathbf{25}$
- $\text{Coefficient of } QD = \frac{75 - 25}{75 + 25} = \frac{50}{100} = \mathbf{0.50}$

### Q4. Finding SD from Mean and CV
**If the Mean of a dataset is $40$ and its Coefficient of Variation is $25\%$, find its Standard Deviation and Variance.**
- $CV = \frac{\sigma}{\bar{X}} \times 100\% \implies 25 = \frac{\sigma}{40} \times 100 \implies \sigma = \frac{25 \times 40}{100} = \mathbf{10}$
- $\text{Variance} = \sigma^2 = 10^2 = \mathbf{100}$

---

## 3. Comprehensive 5-Mark Board Practice Problem

**From the following marks distribution, compute (a) Standard Deviation and (b) Coefficient of Variation:**

| Marks | 0–10 | 10–20 | 20–30 | 30–40 | 40–50 |
|---|---|---|---|---|---|
| No. of Students ($f$) | 2 | 3 | 5 | 6 | 4 |

**Solution:**

| Class | Mid-value ($m$) | $f$ | $fm$ | $fm^2 = m \times fm$ |
|---|---|---|---|---|
| 0–10 | 5 | 2 | 10 | 50 |
| 10–20 | 15 | 3 | 45 | 675 |
| 20–30 | 25 | 5 | 125 | 3,125 |
| 30–40 | 35 | 6 | 210 | 7,350 |
| 40–50 | 45 | 4 | 180 | 8,100 |
| **Total** | — | **$N = 20$** | **$\sum fm = 570$** | **$\sum fm^2 = 19,300$** |

1. **Mean ($\bar{X}$):** $\frac{\sum fm}{N} = \frac{570}{20} = \mathbf{28.5}$
2. **Standard Deviation ($\sigma$):**
   $$\sigma = \sqrt{\frac{\sum fm^2}{N} - \left(\frac{\sum fm}{N}\right)^2} = \sqrt{\frac{19,300}{20} - (28.5)^2}$$
   $$\sigma = \sqrt{965 - 812.25} = \sqrt{152.75} = \mathbf{12.36}$$
3. **Coefficient of Variation ($CV$):**
   $$CV = \frac{\sigma}{\bar{X}} \times 100\% = \frac{12.36}{28.5} \times 100\% = \mathbf{43.37\%}$$

---

## 4. Self-Practice Exercises (With Answer Keys)

1. **Range:** Find Range and Coefficient of Range for: $12, 48, 25, 90, 18, 60$.  
   *Answer: Range = $78$; Coefficient of Range = $0.765$*
2. **Quartile Deviation:** If $Q_3 - Q_1 = 36$ and $Q_3 + Q_1 = 96$, find $QD$ and Coefficient of $QD$.  
   *Answer: $QD = 18$; Coefficient of $QD = 0.375$*
3. **Consistency ($CV$):** Firm X has Mean wage Rs. $15,000$ and SD Rs. $3,000$. Firm Y has Mean wage Rs. $20,000$ and SD Rs. $3,600$. Which firm has more consistent wages?  
   *Answer: $CV_X = 20\%$, $CV_Y = 18\%$ $\implies$ **Firm Y** is more consistent.*
4. **Variance Transformation:** If the variance of a series $X$ is $16$, what is the new variance if every value is multiplied by $3$ and then $5$ is added?  
   *Answer: Adding $5$ has no effect; multiplying by $3$ scales variance by $3^2 = 9 \implies 16 \times 9 = \mathbf{144}$.*
