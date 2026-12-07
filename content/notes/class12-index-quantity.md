---
subjectId: class-12
unitId: class12-u6-4
title: "Quantity Index Number"
summary: "Understand Quantity Index Numbers (Q01), how they measure physical volume changes using Simple Aggregative, Quantity Relatives, and Weighted Quantity methods with worked examples."
date: 2026-12-07
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Meaning of Quantity Index Number ($Q_{01}$)

While a **Price Index** tracks changes in prices, a **Quantity Index Number ($Q_{01}$)** measures the average percentage change in the **physical volume** of goods produced, consumed, imported, or exported between a base year ($0$) and a current year ($1$).

- **$q_0$** = Physical quantity in the base year
- **$q_1$** = Physical quantity in the current year

> **Simple Rule:** To turn any Price Index formula into a Quantity Index formula, simply **swap $p$ and $q$**!

---

## 2. Methods of Calculating Quantity Index Number

### 2.1 Simple Aggregative Quantity Index
Adds up total base-year and current-year quantities directly (useful only when all goods share the same physical unit, such as kg or tonnes):

$$Q_{01} = \frac{\sum q_1}{\sum q_0} \times 100$$

### 2.2 Simple Average of Quantity Relatives
Converts each item's quantity change into a unit-free **Quantity Relative ($Q$)** first:

$$Q = \frac{q_1}{q_0} \times 100, \qquad Q_{01} = \frac{\sum Q}{n}$$

### 2.3 Weighted Quantity Index (Laspeyres' and Paasche's Quantity Forms)
When goods have different units (kg, litres, pieces), we use **prices** ($p_0$ or $p_1$) as weights:

- **Laspeyres' Quantity Index (uses base-year prices $p_0$ as weights):**
  $$Q_{01}(L) = \frac{\sum q_1 p_0}{\sum q_0 p_0} \times 100$$

- **Paasche's Quantity Index (uses current-year prices $p_1$ as weights):**
  $$Q_{01}(P) = \frac{\sum q_1 p_1}{\sum q_0 p_1} \times 100$$

---

## 3. Worked Numerical Examples

### Example 1: Simple Aggregative & Average of Quantity Relatives
**Calculate the Quantity Index Number for 2024 (Base Year = 2020) using (a) Simple Aggregative Method and (b) Average of Quantity Relatives Method:**

| Commodity | Unit | 2020 Quantity ($q_0$) | 2024 Quantity ($q_1$) |
|---|---|---|---|
| Rice | Quintal | 50 | 60 |
| Wheat | Quintal | 40 | 50 |
| Maize | Quintal | 25 | 30 |
| Millet | Quintal | 10 | 15 |

**Solution:**

| Commodity | $q_0$ | $q_1$ | Quantity Relative ($Q = \frac{q_1}{q_0} \times 100$) |
|---|---|---|---|
| Rice | 50 | 60 | $\frac{60}{50} \times 100 = 120$ |
| Wheat | 40 | 50 | $\frac{50}{40} \times 100 = 125$ |
| Maize | 25 | 30 | $\frac{30}{25} \times 100 = 120$ |
| Millet | 10 | 15 | $\frac{15}{10} \times 100 = 150$ |
| **$n = 4$** | **$\sum q_0 = 125$** | **$\sum q_1 = 155$** | **$\sum Q = 515$** |

**(a) Simple Aggregative Quantity Index:**
$$Q_{01} = \frac{\sum q_1}{\sum q_0} \times 100 = \frac{155}{125} \times 100 = \mathbf{124.00\%}$$
*Interpretation:* Total physical quantity increased by $124.00 - 100 = \mathbf{24\%}$ in 2024 compared to 2020.

**(b) Simple Average of Quantity Relatives:**
$$Q_{01} = \frac{\sum Q}{n} = \frac{515}{4} = \mathbf{128.75\%}$$
*Interpretation:* On average, physical output across the four crops rose by $\mathbf{28.75\%}$.

---

### Example 2: Weighted Quantity Index (Laspeyres' & Paasche's)
**Using the data below (Base Year = 2021, Current Year = 2023), compute (a) Laspeyres' Quantity Index and (b) Paasche's Quantity Index:**

| Commodities | 2021 Price ($p_0$) | 2021 Qty ($q_0$) | 2023 Price ($p_1$) | 2023 Qty ($q_1$) |
|---|---|---|---|---|
| A | 2 | 20 | 5 | 15 |
| B | 4 | 4 | 8 | 5 |
| C | 1 | 10 | 2 | 12 |
| D | 5 | 5 | 10 | 6 |

**Solution:**

| Item | $p_0$ | $q_0$ | $p_1$ | $q_1$ | $q_0 p_0$ | $q_1 p_0$ | $q_0 p_1$ | $q_1 p_1$ |
|---|---|---|---|---|---|---|---|---|
| A | 2 | 20 | 5 | 15 | 40 | 30 | 100 | 75 |
| B | 4 | 4 | 8 | 5 | 16 | 20 | 32 | 40 |
| C | 1 | 10 | 2 | 12 | 10 | 12 | 20 | 24 |
| D | 5 | 5 | 10 | 6 | 25 | 30 | 50 | 60 |
| **Total** | — | — | — | — | **$\sum q_0 p_0 = 91$** | **$\sum q_1 p_0 = 92$** | **$\sum q_0 p_1 = 202$** | **$\sum q_1 p_1 = 199$** |

**(a) Laspeyres' Quantity Index:**
$$Q_{01}(L) = \frac{\sum q_1 p_0}{\sum q_0 p_0} \times 100 = \frac{92}{91} \times 100 = \mathbf{101.10\%}$$
*Interpretation:* Using 2021 prices as weights, overall physical quantity rose slightly by $\mathbf{1.10\%}$.

**(b) Paasche's Quantity Index:**
$$Q_{01}(P) = \frac{\sum q_1 p_1}{\sum q_0 p_1} \times 100 = \frac{199}{202} \times 100 = \mathbf{98.51\%}$$
*Interpretation:* Using 2023 prices as weights, overall physical quantity decreased by $100 - 98.51 = \mathbf{1.49\%}$.

---

## 📌 Key Takeaways

- **Quantity Index ($Q_{01}$)** tracks **physical volume** ($q_1$ vs. $q_0$), not prices.
- Swap $p$ and $q$ in any Price Index formula to get the corresponding Quantity Index formula.
- Weighted Quantity Indices use **prices** ($p_0$ or $p_1$) as weights so items with different units can be combined cleanly.
