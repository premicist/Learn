---
subjectId: class-12
unitId: class12-u6-4
title: "Laspeyres' and Paasche's Price Index Numbers"
summary: "Master Laspeyres' and Paasche's Price Index Numbers in the simplest way—with memory tricks, 4-column table method, comparison matrix, and solved NEB board exam numericals."
date: 2026-12-07
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Why Do We Need Laspeyres' and Paasche's Indices?

In a simple price index, cheap daily items (like matchboxes) and major staples (like rice) get the same importance. To measure inflation realistically, **weighted aggregative indices** use the **quantities bought** as weights.

Two famous German economists solved the question *"Which year's quantities should we use as weights?"* in opposite ways:
1. **Étienne Laspeyres (1871)** $\to$ Used **Base-Year Quantities ($q_0$)**.
2. **Hermann Paasche (1874)** $\to$ Used **Current-Year Quantities ($q_1$)**.

---

## 2. The Simplest Memory Trick (Never Confuse Them!)

| Index Name | Quantity Used as Weight | Easy Memory Trick | Formula |
|---|---|---|---|
| **Laspeyres' Price Index** | **Base-Year Quantity ($q_0$)** | **L**aspeyres $\to$ **L**ast (older / base) year quantity **$q_0$** | $P_{01}(L) = \frac{\sum p_1 q_0}{\sum p_0 q_0} \times 100$ |
| **Paasche's Price Index** | **Current-Year Quantity ($q_1$)** | **P**aasche $\to$ **P**resent (current) year quantity **$q_1$** | $P_{01}(P) = \frac{\sum p_1 q_1}{\sum p_0 q_1} \times 100$ |

> **Golden Exam Rule:**
> - **Numerator** always has **$p_1$** (current price); **Denominator** always has **$p_0$** (base price).
> - Only the **weight** changes: **$q_0$** for Laspeyres, **$q_1$** for Paasche!

---

## 3. Comparison: Laspeyres vs. Paasche

| Basis | Laspeyres' Price Index | Paasche's Price Index |
|---|---|---|
| **Weights Used** | Base-year quantities ($q_0$) | Current-year quantities ($q_1$) |
| **Data & Cost** | **Easier and cheaper** — base quantities stay fixed for years | **Harder and costlier** — must collect new quantities every year |
| **Substitution Bias** | **Overstates inflation (upward bias):** Ignores that consumers buy less of goods whose prices rose sharply | **Understates inflation (downward bias):** Reflects shifts toward cheaper substitutes |
| **Real-World Use** | Most countries' official **CPI** uses a Laspeyres-type fixed basket | Used in **GDP Deflator** calculations |

---

## 4. Board Numerical 1 (NEB Source Problem)

**Calculate the price index number by using Laspeyres' method and Paasche's method from the following data and interpret the result.**

| Commodities | Base Year 2021 Price ($p_0$) | Base Year 2021 Qty ($q_0$) | Current Year 2023 Price ($p_1$) | Current Year 2023 Qty ($q_1$) |
|---|---|---|---|---|
| A | 2 | 20 | 5 | 15 |
| B | 4 | 4 | 8 | 5 |
| C | 1 | 10 | 2 | 12 |
| D | 5 | 5 | 10 | 6 |

**Solution:** Always create these **4 exact columns**: $p_0 q_0$, $p_1 q_0$, $p_0 q_1$, and $p_1 q_1$.

| Item | $p_0$ | $q_0$ | $p_1$ | $q_1$ | $p_0 q_0$ | $p_1 q_0$ | $p_0 q_1$ | $p_1 q_1$ |
|---|---|---|---|---|---|---|---|---|
| A | 2 | 20 | 5 | 15 | $40$ | $100$ | $30$ | $75$ |
| B | 4 | 4 | 8 | 5 | $16$ | $32$ | $20$ | $40$ |
| C | 1 | 10 | 2 | 12 | $10$ | $20$ | $12$ | $24$ |
| D | 5 | 5 | 10 | 6 | $25$ | $50$ | $30$ | $60$ |
| **Total** | — | — | — | — | **$\sum p_0 q_0 = 91$** | **$\sum p_1 q_0 = 202$** | **$\sum p_0 q_1 = 92$** | **$\sum p_1 q_1 = 199$** |

### 1. Laspeyres' Price Index:
$$P_{01}(L) = \frac{\sum p_1 q_0}{\sum p_0 q_0} \times 100 = \frac{202}{91} \times 100 = \mathbf{221.98\%}$$
**Interpretation:** According to Laspeyres' method, the price level increased by $221.98 - 100 = \mathbf{121.98\%}$ in 2023 compared to 2021.

### 2. Paasche's Price Index:
$$P_{01}(P) = \frac{\sum p_1 q_1}{\sum p_0 q_1} \times 100 = \frac{199}{92} \times 100 = \mathbf{216.30\%}$$
**Interpretation:** According to Paasche's method, the price level increased by $216.30 - 100 = \mathbf{116.30\%}$ in 2023 compared to 2021.

---

## 5. Board Numerical 2 (Extra Practice)

**Compute Laspeyres' and Paasche's Price Index Numbers from the data below:**

| Commodity | $p_0$ | $q_0$ | $p_1$ | $q_1$ |
|---|---|---|---|---|
| Rice | 4 | 10 | 6 | 12 |
| Wheat | 6 | 15 | 8 | 12 |
| Sugar | 5 | 8 | 6 | 10 |
| Salt | 2 | 20 | 3 | 25 |

**Solution Table:**

| Commodity | $p_0$ | $q_0$ | $p_1$ | $q_1$ | $p_0 q_0$ | $p_1 q_0$ | $p_0 q_1$ | $p_1 q_1$ |
|---|---|---|---|---|---|---|---|---|
| Rice | 4 | 10 | 6 | 12 | 40 | 60 | 48 | 72 |
| Wheat | 6 | 15 | 8 | 12 | 90 | 120 | 72 | 96 |
| Sugar | 5 | 8 | 6 | 10 | 40 | 48 | 50 | 60 |
| Salt | 2 | 20 | 3 | 25 | 40 | 60 | 50 | 75 |
| **Total** | — | — | — | — | **$\sum p_0 q_0 = 210$** | **$\sum p_1 q_0 = 288$** | **$\sum p_0 q_1 = 220$** | **$\sum p_1 q_1 = 303$** |

- **Laspeyres' Price Index:** $P_{01}(L) = \frac{288}{210} \times 100 = \mathbf{137.14\%}$ *(Prices increased by $37.14\%$)*
- **Paasche's Price Index:** $P_{01}(P) = \frac{303}{220} \times 100 = \mathbf{137.73\%}$ *(Prices increased by $37.73\%$)*

---

## 📌 Key Takeaways

- **Laspeyres ($q_0$):** $P_{01}(L) = \frac{\sum p_1 q_0}{\sum p_0 q_0} \times 100$ — uses **base-year quantities** (tends to overstate inflation).
- **Paasche ($q_1$):** $P_{01}(P) = \frac{\sum p_1 q_1}{\sum p_0 q_1} \times 100$ — uses **current-year quantities** (tends to understate inflation).
- Build the **4-column table** ($p_0 q_0, p_1 q_0, p_0 q_1, p_1 q_1$) carefully to guarantee full marks!
