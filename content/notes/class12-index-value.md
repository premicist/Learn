---
subjectId: class-12
unitId: class12-u6-4
title: "Value Index Number"
summary: "Understand Value Index Numbers (V01), how they combine both price and quantity changes, why separate weights are not needed, and how to compare Price, Quantity, and Value indices."
date: 2026-12-07
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Meaning of Value Index Number ($V_{01}$)

When a shopkeeper or a nation checks total revenue, total expenditure, or total export earnings, what matters is **total money value** ($\text{Price} \times \text{Quantity}$).

> A **Value Index Number ($V_{01}$)** measures the percentage change in the **total monetary value** of goods produced, purchased, or sold in the current year compared to the base year.

Because $\text{Value} = \text{Price} \times \text{Quantity}$:
- **Base-year total value:** $\sum p_0 q_0$
- **Current-year total value:** $\sum p_1 q_1$

---

## 2. Formula and Calculation Mechanism

$$V_{01} = \frac{\sum p_1 q_1}{\sum p_0 q_0} \times 100$$

### Why Are No Separate Weights Needed?
Unlike Price or Quantity indices—which need weights ($q_0, q_1, p_0, p_1$) to reflect importance—the **Value Index automatically weights itself** because every item's price is already multiplied by its own quantity ($p \times q$).

---

## 3. Worked Numerical Example

**From the following data (Base Year = 2021, Current Year = 2023), calculate the Value Index Number and interpret the result:**

| Commodities | 2021 Price ($p_0$) | 2021 Qty ($q_0$) | 2023 Price ($p_1$) | 2023 Qty ($q_1$) |
|---|---|---|---|---|
| A | 2 | 20 | 5 | 15 |
| B | 4 | 4 | 8 | 5 |
| C | 1 | 10 | 2 | 12 |
| D | 5 | 5 | 10 | 6 |

**Solution:**

| Item | $p_0$ | $q_0$ | $p_1$ | $q_1$ | Base Value ($p_0 q_0$) | Current Value ($p_1 q_1$) |
|---|---|---|---|---|---|---|
| A | 2 | 20 | 5 | 15 | $2 \times 20 = 40$ | $5 \times 15 = 75$ |
| B | 4 | 4 | 8 | 5 | $4 \times 4 = 16$ | $8 \times 5 = 40$ |
| C | 1 | 10 | 2 | 12 | $1 \times 10 = 10$ | $2 \times 12 = 24$ |
| D | 5 | 5 | 10 | 6 | $5 \times 5 = 25$ | $10 \times 6 = 60$ |
| **Total** | — | — | — | — | **$\sum p_0 q_0 = 91$** | **$\sum p_1 q_1 = 199$** |

$$V_{01} = \frac{\sum p_1 q_1}{\sum p_0 q_0} \times 100 = \frac{199}{91} \times 100 = \mathbf{218.68\%}$$

**Interpretation:** The total monetary value of these four commodities **increased by $218.68 - 100 = 118.68\%$** in 2023 compared to 2021 (driven mainly by higher prices).

---

## 4. Comparison: Price vs. Quantity vs. Value Index

| Feature | Price Index ($P_{01}$) | Quantity Index ($Q_{01}$) | Value Index ($V_{01}$) |
|---|---|---|---|
| **Measures** | Change in price level | Change in physical volume | Change in total money value ($p \times q$) |
| **Core Formula (Aggregative)** | $\frac{\sum p_1}{\sum p_0} \times 100$ | $\frac{\sum q_1}{\sum q_0} \times 100$ | $\frac{\sum p_1 q_1}{\sum p_0 q_0} \times 100$ |
| **Weights Needed?** | Yes (quantities $q_0$ or $q_1$) | Yes (prices $p_0$ or $p_1$) | No (already $p \times q$) |
| **Example Use** | Tracking inflation (CPI) | Tracking industrial output | Tracking total sales revenue or trade value |

---

## 📌 Key Takeaways

- **Value Index ($V_{01}$)** combines **both price and quantity changes** into one figure: $\frac{\sum p_1 q_1}{\sum p_0 q_0} \times 100$.
- No extra weights are required because $p \times q$ already captures each commodity's budget share.
- Always remember: $V_{01} > 100$ means total spending/revenue increased; $V_{01} < 100$ means it fell.
