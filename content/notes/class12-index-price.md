---
subjectId: class-12
unitId: class12-u6-4
title: "Price Index Number"
summary: "Learn how Price Index Numbers are calculated using Simple Aggregative, Simple Average of Price Relatives (AM & GM), and Weighted Average of Price Relatives with NEB board numericals."
date: 2026-12-07
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. What Is a Price Index Number?

A **Price Index Number ($P_{01}$)** measures the average percentage change in the prices of a group of commodities between a **base year ($0$)** and a **current year ($1$)**.

- **$p_0$** = Price in the base year
- **$p_1$** = Price in the current year
- **$n$** = Number of commodities

---

## 2. Calculation Mechanism: Simple vs. Weighted Methods

There are two broad ways to construct a Price Index Number:

1. **Unweighted (Simple) Methods:** Give **equal importance** to every commodity (e.g., salt and rice are treated equally).
   - Simple Aggregative Method
   - Simple Average of Price Relatives Method
2. **Weighted Methods:** Give **importance (weights $W$)** to commodities based on how much people actually buy or spend on them.
   - Weighted Average of Price Relatives Method
   - Weighted Aggregative Methods (Laspeyres' & Paasche's — covered in Lesson 5)

---

## 3. Method 1: Simple Aggregative Price Index

This is the simplest method. You add all current-year prices, divide by the sum of all base-year prices, and multiply by $100$.

$$P_{01} = \frac{\sum p_1}{\sum p_0} \times 100$$

### Board Numerical 1 (From NEB Solution)
**Find the price index number by using the simple aggregative method, taking 2020 as the current year and 2019 as the base year, and interpret the result.**

| Commodities | Tomato | Potato | Wheat | Paddy |
|---|---|---|---|---|
| Price in 2019 (Rs.) | 50 | 70 | 100 | 67 |
| Price in 2020 (Rs.) | 100 | 130 | 80 | 150 |

**Solution:**

| Commodities | Price in 2019 ($p_0$) | Price in 2020 ($p_1$) |
|---|---|---|
| Tomato | 50 | 100 |
| Potato | 70 | 130 |
| Wheat | 100 | 80 |
| Paddy | 67 | 150 |
| **Total** | **$\sum p_0 = 287$** | **$\sum p_1 = 460$** |

$$P_{01} = \frac{\sum p_1}{\sum p_0} \times 100 = \frac{460}{287} \times 100 = \mathbf{160.28\%}$$

**Interpretation:** The general price level increased by $160.28 - 100 = \mathbf{60.28\%}$ in 2020 compared to 2019.

> **Limitation:** This method is affected by the **units** used (e.g., Rs. per kg vs. Rs. per quintal). Price Relatives solve this problem!

---

## 4. Method 2: Simple Average of Price Relatives

First, we convert each item's price change into a unit-free percentage called a **Price Relative ($P$)**:

$$P = \frac{p_1}{p_0} \times 100$$

Then we take the average of all price relatives:
- **Using Arithmetic Mean (AM):** $P_{01}(\text{AM}) = \frac{\sum P}{n}$
- **Using Geometric Mean (GM):** $P_{01}(\text{GM}) = \text{Antilog}\left[\frac{\sum \log P}{n}\right]$

### Board Numerical 2 (From NEB Solution)
**From the given data, find the price index number for the year 2020 taking 2019 as a base year using the average of price relative method.**

| Commodities | A | B | C | D | E |
|---|---|---|---|---|---|
| Price in 2019 (Rs.) | 6 | 2 | 4 | 10 | 8 |
| Price in 2020 (Rs.) | 10 | 2 | 6 | 12 | 12 |

**Solution:**

| Commodities | $p_0$ | $p_1$ | Price Relative ($P = \frac{p_1}{p_0} \times 100$) |
|---|---|---|---|
| A | 6 | 10 | $\frac{10}{6} \times 100 = 166.67$ |
| B | 2 | 2 | $\frac{2}{2} \times 100 = 100.00$ |
| C | 4 | 6 | $\frac{6}{4} \times 100 = 150.00$ |
| D | 10 | 12 | $\frac{12}{10} \times 100 = 120.00$ |
| E | 8 | 12 | $\frac{12}{8} \times 100 = 150.00$ |
| **$n = 5$** | — | — | **$\sum P = 686.67$** |

$$P_{01} = \frac{\sum P}{n} = \frac{686.67}{5} = \mathbf{137.33\%}$$

**Interpretation:** Prices increased by $137.33 - 100 = \mathbf{37.33\%}$ in 2020 compared to 2019.

---

## 5. Method 3: Weighted Average of Price Relatives

When commodities have different importance, we assign a weight $W$ to each item.

$$P_{01}(\text{AM}) = \frac{\sum PW}{\sum W}, \qquad P_{01}(\text{GM}) = \text{Antilog}\left[\frac{\sum W \log P}{\sum W}\right]$$

> **Board Exam Rule:** If weights ($W$) are not explicitly given in the table, **always use base-year expenditure as the weight**: $W = p_0 q_0$.

### Board Numerical 3 (From NEB Solution)
**Calculate the price index from the following data using weighted average of price relatives for the year 2020.**

| Commodities | 2019 Price ($p_0$) | 2019 Quantity ($q_0$) | 2020 Price ($p_1$) | 2020 Quantity ($q_1$) |
|---|---|---|---|---|
| A | 10 | 100 | 20 | 120 |
| B | 11 | 150 | 25 | 180 |
| C | 12 | 180 | 30 | 210 |
| D | 14 | 200 | 40 | 250 |

**Solution:** Since weights are not given, take $W = p_0 q_0$.

| Item | $p_0$ | $p_1$ | $q_0$ | $P = \frac{p_1}{p_0} \times 100$ | $W = p_0 q_0$ | $PW$ |
|---|---|---|---|---|---|---|
| A | 10 | 20 | 100 | $200.00$ | $1,000$ | $200,000$ |
| B | 11 | 25 | 150 | $227.27$ | $1,650$ | $375,000$ |
| C | 12 | 30 | 180 | $250.00$ | $2,160$ | $540,000$ |
| D | 14 | 40 | 200 | $285.71$ | $2,800$ | $800,000$ |
| **Total** | — | — | — | — | **$\sum W = 7,610$** | **$\sum PW = 1,915,000$** |

$$P_{01} = \frac{\sum PW}{\sum W} = \frac{1,915,000}{7,610} = \mathbf{251.64\%}$$

**Interpretation:** Prices increased by $251.64 - 100 = \mathbf{151.64\%}$ in 2020 compared to 2019.

---

## 📌 Key Takeaways

- **Simple Aggregative:** $P_{01} = \frac{\sum p_1}{\sum p_0} \times 100$ (easy, but affected by unit size).
- **Price Relative ($P$):** $\frac{p_1}{p_0} \times 100$ (removes unit problems).
- **Weighted Average:** $P_{01} = \frac{\sum PW}{\sum W}$; if $W$ is missing, use **$W = p_0 q_0$**.
- Always end every numerical with a one-sentence **Interpretation** ($P_{01} - 100$).
