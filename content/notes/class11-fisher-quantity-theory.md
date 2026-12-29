---
subjectId: class-11
unitId: class11-u3-3
title: "3. Quantity Theory of Money (Fisher's Equation)"
summary: "Learn Irving Fisher's cash transaction approach (MV = PT and MV + M'V' = PT), value of money (1/P), key assumptions, worked NEB-style numerical examples, and major criticisms."
date: "2026-12-29"
slidesEnabled: true
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Statement of the Theory

The **Quantity Theory of Money (QTM)** explains the direct relationship between the **quantity of money** in circulation and the **general price level** (and therefore the **value/purchasing power of money**).

The most famous version—the **Cash Transaction Approach**—was popularized by American economist **Irving Fisher** in his book *The Purchasing Power of Money* (1911).

> **Fisher's Statement:** *"Other things remaining constant, as the quantity of money in circulation increases, the general price level increases in the direct proportion, and the value of money decreases in the inverse proportion."*

In short, if $V$ and $T$ remain constant:
* Doubling the money supply ($M \to 2M$) **doubles** the price level ($P \to 2P$) and **halves** the value of money ($V_m \to \frac{1}{2}V_m$).
* Halving the money supply ($M \to \frac{1}{2}M$) **halves** the price level ($P \to \frac{1}{2}P$) and **doubles** the value of money ($V_m \to 2V_m$).

---

## 2. Fisher's Equation of Exchange

### 2.1 Basic Equation (Currency Only)

Total money spent by buyers in an economy over a period must equal the total monetary value of goods and services sold:

$$MV = PT$$

Solving for the **General Price Level ($P$)**:

$$P = \frac{MV}{T}$$

Where:
* **$M$** = Quantity of legal tender money (currency: notes and coins) in circulation
* **$V$** = **Velocity of circulation** of money (average number of times a unit of currency changes hands in a period)
* **$P$** = General price level (average price per transaction)
* **$T$** = Total volume of transactions (physical quantity of goods and services bought and sold)

Here, **$MV$** represents the **total supply of money** (total spending), while **$PT$** represents the **total demand for money** (value of transactions).

### 2.2 Extended Equation (Including Bank / Credit Money)

In modern economies, people also pay using bank cheques, transfers, and credit money. Fisher extended the equation to include **bank/credit money ($M'$)** and its velocity ($V'$):

$$MV + M'V' = PT$$

Solving for the **General Price Level ($P$)**:

$$P = \frac{MV + M'V'}{T}$$

Where:
* **$M'$** = Total volume of **bank money** (demand deposits / credit money)
* **$V'$** = Velocity of circulation of bank money

### 2.3 Value (Purchasing Power) of Money

The **value of money ($V_m$)** is the amount of goods and services one unit of money can buy. It is the exact **reciprocal** of the price level:

$$V_m = \frac{1}{P} = \frac{T}{MV} \qquad \text{(or } V_m = \frac{T}{MV + M'V'} \text{)}$$

When prices double ($P \uparrow$), each rupee buys half as much ($V_m \downarrow$).

---

## 3. Key Assumptions of Fisher's Theory

Fisher's strict proportional conclusion ($M \propto P$) holds **only** under the following assumptions:

1. **Constant Velocity ($V$ and $V'$ are constant):** Payment habits, banking technology, and frequency of wage payments do not change in the short run.
2. **Constant Volume of Transactions ($T$ is constant):** The economy operates at **full employment**, so total output and transactions cannot expand when more money enters.
3. **Price Level ($P$) is a Passive Factor:** $P$ is determined by $M, V, M', V', T$ and does not independently cause changes in them.
4. **Constant Ratio of Bank Money to Cash ($M'/M$ is constant):** When currency $M$ rises by a certain percentage, credit money $M'$ rises by the exact same percentage.
5. **No Hoarding (Money is Only a Medium of Exchange):** People spend all the money they receive rather than hoarding it as idle cash or savings.
6. **Long-Run Analysis:** The theory focuses on long-run equilibrium effects rather than short-run business cycles.

---

## 4. Worked Numerical Examples (NEB Exam Style)

### Worked Example 1 (Basic Equation: $MV = PT$)
Suppose in an economy: $M = \text{Rs. } 500$, $V = 4$, and $T = 1,000$ units.
1. Find the price level ($P$) and value of money ($V_m$).
2. What happens to $P$ and $V_m$ if the money supply ($M$) is **doubled**, assuming $V$ and $T$ remain constant?

**Solution:**
1. **Initial situation:**
   $$P = \frac{MV}{T} = \frac{500 \times 4}{1,000} = \frac{2,000}{1,000} = \mathbf{\text{Rs. } 2}$$
   $$V_m = \frac{1}{P} = \frac{1}{2} = \mathbf{0.5 \text{ units per rupee}}$$

2. **When money supply doubles ($M_1 = 2 \times 500 = \text{Rs. } 1,000$):**
   $$P_1 = \frac{M_1 V}{T} = \frac{1,000 \times 4}{1,000} = \frac{4,000}{1,000} = \mathbf{\text{Rs. } 4}$$
   $$V_{m1} = \frac{1}{P_1} = \frac{1}{4} = \mathbf{0.25 \text{ units per rupee}}$$

*Conclusion:* Doubling $M$ (from Rs. 500 to Rs. 1,000) **doubled** $P$ (from Rs. 2 to Rs. 4) and **halved** $V_m$ (from 0.5 to 0.25).

---

### Worked Example 2 (Extended Equation: $MV + M'V' = PT$)
Given: $M = \text{Rs. } 400$, $V = 5$, $M' = \text{Rs. } 600$, $V' = 4$, and $T = 2,200$ units.
1. Calculate the price level ($P$) and value of money ($V_m$).
2. Calculate the new $P$ if both $M$ and $M'$ increase by **50%**, keeping $V, V', T$ unchanged.

**Solution:**
1. **Initial situation:**
   $$P = \frac{MV + M'V'}{T} = \frac{(400 \times 5) + (600 \times 4)}{2,200} = \frac{2,000 + 2,400}{2,200} = \frac{4,400}{2,200} = \mathbf{\text{Rs. } 2}$$
   $$V_m = \frac{1}{P} = \frac{1}{2} = \mathbf{0.5}$$

2. **After 50% increase in $M$ and $M'$:**
   * $M_1 = 400 + 0.5(400) = \text{Rs. } 600$
   * $M'_1 = 600 + 0.5(600) = \text{Rs. } 900$
   $$P_1 = \frac{(600 \times 5) + (900 \times 4)}{2,200} = \frac{3,000 + 3,600}{2,200} = \frac{6,600}{2,200} = \mathbf{\text{Rs. } 3}$$

*Check:* $\frac{3 - 2}{2} \times 100\% = +50\%$. Price rose by the exact same **50%** as $M$ and $M'$.

---

### Worked Example 3 (Solving for Unknown Velocity $V$)
If the price level is $P = \text{Rs. } 5$, total transactions are $T = 800$ units, and the money supply is $M = \text{Rs. } 1,000$ (with no bank money), find the velocity of circulation ($V$).

**Solution:**
$$MV = PT \implies V = \frac{PT}{M} = \frac{5 \times 800}{1,000} = \frac{4,000}{1,000} = \mathbf{4}$$
Each rupee circulates **4 times** during the period.

---

## 5. Summary Table: Proportional Effect of Changes in $M$

| Change in Money Supply ($M$) | Price Level ($P$) | Value of Money ($V_m = 1/P$) | Condition |
| :--- | :--- | :--- | :--- |
| $M$ doubles ($\times 2$) | Doubles ($\times 2$) | Halves ($\div 2$) | $V, V', T$ and $M'/M$ constant |
| $M$ increases by $50\%$ | Increases by $50\%$ | Decreases to $\frac{2}{3}$ of original | $V, V', T$ and $M'/M$ constant |
| $M$ halves ($\div 2$) | Halves ($\div 2$) | Doubles ($\times 2$) | $V, V', T$ and $M'/M$ constant |

---

## 6. Criticisms of Fisher's Quantity Theory

Despite its clarity, modern economists (especially **J. M. Keynes**) strongly criticize Fisher's theory:

1. **Unrealistic Assumption of Full Employment ($T$ Constant):** Developing economies like Nepal almost always have unemployed labour and idle capacity. When $M$ rises, output and transactions ($T$) may rise instead of just prices ($P$).
2. **Velocity ($V$) is Not Constant:** Velocity fluctuates with business confidence, interest rates, inflation expectations, and digital payment growth (e.g., QR/mobile banking increases velocity).
3. **Truism, Not a Causal Theory:** $MV = PT$ is an accounting **identity** (*total spent = total sold*). It does not explain *why* and *through what mechanism* more money raises prices.
4. **Ignores Store-of-Value Function & Hoarding:** People do not instantly spend every rupee they earn; they hold money for precautionary and speculative motives (as Keynes stressed).
5. **Ignores Non-Monetary Causes of Inflation:** Prices can rise due to oil shocks, poor harvests, import costs, wages, or taxes—even when the money supply stays flat.
6. **Ignores Rate of Interest:** Fisher overlooked how an increase in money supply affects interest rates, which in turn affects investment, output, and income before prices adjust.
7. **Variables Are Not Independent:** Changes in $P$ can affect $T$ (higher prices incentivize production) and $V$ (people spend faster during high inflation).

---

## Key Takeaways

* Fisher's equation: **$MV = PT$** (basic) and **$MV + M'V' = PT$** (extended with bank money).
* General price level **$P = \frac{MV + M'V'}{T}$** and value of money **$V_m = \frac{1}{P}$**.
* Under constant $V, V', T$ and fixed $M'/M$, $P$ varies **directly and proportionally** with $M$, while $V_m$ varies **inversely**.
* Keynes criticized the theory because **full employment**, **constant velocity**, and **no hoarding** rarely hold in the real world—especially in the short run.
