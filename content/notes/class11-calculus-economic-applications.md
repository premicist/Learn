---
subjectId: class-11
unitId: class11-u6-3
title: "3. Economic Applications of Simple Derivatives"
summary: "Use simple derivatives to compute MU, MP, MC, MR, Marginal Profit (Mπ), profit-maximizing output (MR = MC), and price/income elasticities."
date: 2026-12-14
slidesEnabled: true
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Marginal Concepts in Economics

In economics, **marginal** simply means the **first derivative** of a **total** function—it tells us the extra amount from 1 more unit:

| Economic Concept | Total Function | Marginal Function (Derivative) |
| :--- | :--- | :--- |
| **Marginal Utility ($MU$)** | $U = f(x)$ | $MU = \frac{dU}{dx}$ |
| **Marginal Product ($MP$)** | $Q = f(L)$ | $MP = \frac{dQ}{dL}$ |
| **Marginal Cost ($MC$)** | $TC = f(Q)$ | $MC = \frac{d(TC)}{dQ}$ |
| **Marginal Revenue ($MR$)** | $TR = f(Q)$ | $MR = \frac{d(TR)}{dQ}$ |
| **Marginal Profit ($M\pi$)** | $\pi = TR - TC$ | $M\pi = \frac{d\pi}{dQ} = MR - MC$ |

---

## 2. Profit-Maximizing Output ($MR = MC$)

> **Why does $MR = MC$ maximize profit?**
> - If selling one more unit brings **more extra revenue than extra cost** ($MR > MC$), producing it increases profit.
> - If it **costs more than it brings in** ($MR < MC$), producing it reduces profit.
> - Therefore, total profit reaches its peak right where **$MR = MC$** (equivalently, where Marginal Profit $M\pi = 0$).

### Worked Example 1 (Marginal Cost, Marginal Revenue & Profit Maximization)
Suppose a firm's Total Revenue and Total Cost functions are:
$$TR = 100Q - 2Q^2, \qquad TC = 50 + 20Q + 0.5Q^2$$
1. **Find $MR$ and $MC$:**
   $$MR = \frac{d(TR)}{dQ} = 100 - 4Q, \qquad MC = \frac{d(TC)}{dQ} = 20 + Q$$
2. **Find Profit-Maximizing Output ($Q^*$):**
   Set $MR = MC$:
   $$100 - 4Q = 20 + Q \implies 5Q = 80 \implies \mathbf{Q^* = 16}$$
3. **Find Maximum Profit ($\pi^*$):**
   - $TR(16) = 100(16) - 2(16)^2 = 1600 - 512 = 1088$
   - $TC(16) = 50 + 20(16) + 0.5(16)^2 = 50 + 320 + 128 = 498$
   - $\pi^* = TR - TC = 1088 - 498 = \mathbf{590}$

---

## 3. Elasticity Using Simple Derivatives

Calculus gives the exact **point elasticity** at any given price or income:

1. **Price Elasticity of Demand ($E_p$):**
   $$E_p = -\frac{dQ_d}{dP} \cdot \frac{P}{Q_d}$$
   *(Why the minus sign? Because price and quantity demanded move in opposite directions, $\frac{dQ_d}{dP}$ is negative; the minus sign keeps $E_p$ positive for easy interpretation.)*
2. **Price Elasticity of Supply ($PES$):**
   $$PES = \frac{dQ_s}{dP} \cdot \frac{P}{Q_s}$$
3. **Income Elasticity of Demand ($E_y$):**
   $$E_y = \frac{dQ_d}{dY} \cdot \frac{Y}{Q_d}$$

### Worked Example 2 (Price Elasticity of Demand)
Given the demand function $Q = 100 - 4P$, find the price elasticity of demand at $P = 5$.
- At $P = 5$: $Q = 100 - 4(5) = 80$.
- Derivative: $\frac{dQ}{dP} = -4$.
- Elasticity:
  $$E_p = -\frac{dQ}{dP} \cdot \frac{P}{Q} = -(-4) \cdot \frac{5}{80} = \frac{20}{80} = \mathbf{0.25}$$
Since $E_p = 0.25 < 1$, demand is **inelastic** at $P = 5$.

### Worked Example 3 (Income Elasticity of Demand)
Given $Q = 20 + 0.5Y$, find $E_y$ when $Y = 40$:
- At $Y = 40$: $Q = 20 + 0.5(40) = 40$.
- $\frac{dQ}{dY} = 0.5$.
- $E_y = \frac{dQ}{dY} \cdot \frac{Y}{Q} = 0.5 \cdot \frac{40}{40} = \mathbf{0.5}$ (a normal necessity good).
