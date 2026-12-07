---
subjectId: class-12
unitId: class12-u6-4
title: "Board Exam Numerical Problems & Practice"
summary: "Master formula cheat-sheet, 1-mark quick questions, 5-mark NEB board exam numericals across all Index Number methods, and self-practice exercises with answer keys."
date: 2026-12-07
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Master Formula Cheat-Sheet

| Index Number Method | Formula | Notes |
|---|---|---|
| **Simple Aggregative Price Index** | $P_{01} = \frac{\sum p_1}{\sum p_0} \times 100$ | Unweighted; sensitive to units |
| **Simple Average of Price Relatives** | $P_{01} = \frac{\sum P}{n}$ where $P = \frac{p_1}{p_0} \times 100$ | Unit-free |
| **Weighted Average of Price Relatives** | $P_{01} = \frac{\sum PW}{\sum W}$ | Use $W = p_0 q_0$ if weight is missing |
| **Laspeyres' Price Index** | $P_{01}(L) = \frac{\sum p_1 q_0}{\sum p_0 q_0} \times 100$ | Base-year quantities ($q_0$) as weights |
| **Paasche's Price Index** | $P_{01}(P) = \frac{\sum p_1 q_1}{\sum p_0 q_1} \times 100$ | Current-year quantities ($q_1$) as weights |
| **Simple Aggregative Quantity Index** | $Q_{01} = \frac{\sum q_1}{\sum q_0} \times 100$ | Tracks physical volume |
| **Value Index Number** | $V_{01} = \frac{\sum p_1 q_1}{\sum p_0 q_0} \times 100$ | Tracks total money value |

---

## 2. Quick 1-Mark NEB Exam Questions

### Q1. Interpreting a Price Index
**If the price index number for 2024 taking 2020 as base year is $142.5$, what does it mean?**
- **Answer:** It means the general price level has **increased by $42.5\%$** ($142.5 - 100$) in 2024 compared to 2020.

### Q2. Calculating a Single Price Relative
**The price of 1 kg of sugar rose from Rs. 80 in 2021 to Rs. 100 in 2024. Find its price relative.**
- **Answer:** $P = \frac{p_1}{p_0} \times 100 = \frac{100}{80} \times 100 = \mathbf{125}$ (a $25\%$ price increase).

### Q3. Finding Current Price from Index
**If the base-year price of a commodity is Rs. 200 and its price relative is $135$, find the current-year price.**
- **Answer:** $135 = \frac{p_1}{200} \times 100 \implies p_1 = \frac{135 \times 200}{100} = \mathbf{\text{Rs. } 270}$.

### Q4. Finding Missing $\sum p_1$
**If $\sum p_0 = 500$ and Simple Aggregative Price Index $P_{01} = 120$, find $\sum p_1$.**
- **Answer:** $120 = \frac{\sum p_1}{500} \times 100 \implies \sum p_1 = \frac{120 \times 500}{100} = \mathbf{600}$.

---

## 3. Comprehensive 5-Mark Board Practice Problems

### Problem 1: Simple Aggregative & Price Relatives Together
**From the following data, calculate the Price Index for 2024 (Base = 2020) using (a) Simple Aggregative Method and (b) Average of Price Relatives Method:**

| Item | Milk (Rs.) | Bread (Rs.) | Egg (Rs.) | Butter (Rs.) |
|---|---|---|---|---|
| 2020 ($p_0$) | 40 | 50 | 15 | 100 |
| 2024 ($p_1$) | 50 | 60 | 21 | 125 |

**Solution:**

| Item | $p_0$ | $p_1$ | Price Relative ($P = \frac{p_1}{p_0} \times 100$) |
|---|---|---|---|
| Milk | 40 | 50 | $\frac{50}{40} \times 100 = 125$ |
| Bread | 50 | 60 | $\frac{60}{50} \times 100 = 120$ |
| Egg | 15 | 21 | $\frac{21}{15} \times 100 = 140$ |
| Butter | 100 | 125 | $\frac{125}{100} \times 100 = 125$ |
| **$n = 4$** | **$\sum p_0 = 205$** | **$\sum p_1 = 256$** | **$\sum P = 510$** |

- **(a) Simple Aggregative Method:**
  $$P_{01} = \frac{\sum p_1}{\sum p_0} \times 100 = \frac{256}{205} \times 100 = \mathbf{124.88\%}$$
  *Interpretation:* Prices rose by $\mathbf{24.88\%}$ in 2024 compared to 2020.

- **(b) Average of Price Relatives Method:**
  $$P_{01} = \frac{\sum P}{n} = \frac{510}{4} = \mathbf{127.50\%}$$
  *Interpretation:* On average, prices rose by $\mathbf{27.50\%}$ in 2024 compared to 2020.

---

### Problem 2: Combined Laspeyres', Paasche's, and Value Index
**From the data below, compute (a) Laspeyres' Price Index, (b) Paasche's Price Index, and (c) Value Index Number:**

| Commodity | $p_0$ | $q_0$ | $p_1$ | $q_1$ |
|---|---|---|---|---|
| X | 10 | 5 | 15 | 6 |
| Y | 20 | 3 | 25 | 4 |
| Z | 5 | 10 | 6 | 12 |

**Solution Table:**

| Item | $p_0$ | $q_0$ | $p_1$ | $q_1$ | $p_0 q_0$ | $p_1 q_0$ | $p_0 q_1$ | $p_1 q_1$ |
|---|---|---|---|---|---|---|---|---|
| X | 10 | 5 | 15 | 6 | 50 | 75 | 60 | 90 |
| Y | 20 | 3 | 25 | 4 | 60 | 75 | 80 | 100 |
| Z | 5 | 10 | 6 | 12 | 50 | 60 | 60 | 72 |
| **Total** | — | — | — | — | **$\sum p_0 q_0 = 160$** | **$\sum p_1 q_0 = 210$** | **$\sum p_0 q_1 = 200$** | **$\sum p_1 q_1 = 262$** |

- **(a) Laspeyres' Price Index:** $P_{01}(L) = \frac{210}{160} \times 100 = \mathbf{131.25\%}$ *(Price rose by $31.25\%$)*
- **(b) Paasche's Price Index:** $P_{01}(P) = \frac{262}{200} \times 100 = \mathbf{131.00\%}$ *(Price rose by $31.00\%$)*
- **(c) Value Index Number:** $V_{01} = \frac{262}{160} \times 100 = \mathbf{163.75\%}$ *(Total value rose by $63.75\%$)*

---

## 4. Self-Practice Exercises (With Answer Keys)

1. **Simple Aggregative:** If $\sum p_0 = 400$ and $\sum p_1 = 520$, find $P_{01}$ and interpret it.  
   *Answer: $P_{01} = 130\%$ (prices increased by $30\%$).*
2. **Weighted Price Relative:** Given price relatives $P = [120, 150, 200]$ with weights $W = [2, 3, 5]$, find the weighted price index.  
   *Answer: $\sum PW = 240 + 450 + 1,000 = 1,690$; $\sum W = 10 \implies P_{01} = \mathbf{169\%}$.*
3. **Quantity Index:** Base quantities $q_0 = [20, 30, 50]$ and current quantities $q_1 = [25, 36, 59]$. Find the Simple Aggregative Quantity Index.  
   *Answer: $\sum q_0 = 100, \sum q_1 = 120 \implies Q_{01} = \mathbf{120\%}$ (physical output increased by $20\%$).*
4. **Laspeyres vs. Paasche:** Given $\sum p_0 q_0 = 250$, $\sum p_1 q_0 = 325$, $\sum p_0 q_1 = 300$, and $\sum p_1 q_1 = 375$, calculate $P_{01}(L)$ and $P_{01}(P)$.  
   *Answer: $P_{01}(L) = 130\%$; $P_{01}(P) = 125\%$.*
