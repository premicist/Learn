---
subjectId: class-11
unitId: class11-u2-2
title: "Elasticity Numerical Problems and Solutions"
summary: "Step-by-step solutions to elasticity problems covering price elasticity (percentage and total outlay methods, point elasticity), income elasticity, cross elasticity, and supply elasticity, with self-practice problems and answer keys."
date: 2026-10-01
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Formula Reference Sheet

| Elasticity Type | Formula | Sign |
|---|---|---|
| **Price Elasticity of Demand ($E_p$)** | $E_p = \frac{\Delta Q}{\Delta P} \times \frac{P}{Q}$ | Negative (use absolute value) |
| **Income Elasticity ($E_y$)** | $E_y = \frac{\Delta Q}{\Delta Y} \times \frac{Y}{Q}$ | Positive (normal), Negative (inferior) |
| **Cross Elasticity ($E_{xy}$)** | $E_{xy} = \frac{\Delta Q_x}{\Delta P_y} \times \frac{P_y}{Q_x}$ | Positive (substitutes), Negative (complements) |
| **Supply Elasticity ($E_s$)** | $E_s = \frac{\Delta Q_s}{\Delta P} \times \frac{P}{Q_s}$ | Always positive |
| **Point Elasticity (from demand function)** | $E_p = \frac{dQ}{dP} \times \frac{P}{Q}$ | Negative |

**5-Step Solving Guide:**

| Step | Action |
|---|---|
| **1** | Identify the type of elasticity needed |
| **2** | Extract $\Delta Q$ (or $\Delta Q_x$), $\Delta P$ (or $\Delta Y$, $\Delta P_y$), original $P$ (or $Y$), original $Q$ (or $Q_x$) |
| **3** | Apply the correct formula |
| **4** | Calculate numerical value |
| **5** | Classify the degree and interpret the result |

---

## 2. Problem 1: Price Elasticity — Percentage Method

**Problem:**
When the price of a good rises from Rs. 20 to Rs. 25, the quantity demanded falls from 100 to 75 units. Calculate price elasticity of demand and state the degree.

**Solution:**

**Given:** $P_1 = 20$, $P_2 = 25$, $Q_1 = 100$, $Q_2 = 75$

**Changes:**
$$\Delta P = 25 - 20 = 5, \quad \Delta Q = 75 - 100 = -25$$

**Apply formula:**
$$E_p = \frac{\Delta Q}{\Delta P} \times \frac{P_1}{Q_1} = \frac{-25}{5} \times \frac{20}{100} = -5 \times 0.2 = -1.0$$

$|E_p| = 1.0$

**Conclusion:** $|E_p| = 1$ → **Unitary elastic demand**

**Interpretation:** A 25% rise in price caused exactly a 25% fall in quantity demanded. Total revenue remains unchanged.

---

## 3. Problem 2: Price Elasticity — Total Outlay (Total Revenue) Method

**Problem:**
Classify the demand elasticity at each price level using the Total Outlay Method:

| Price (Rs.) | Quantity Demanded | Total Revenue (P×Q) | Elasticity |
|---|---|---|---|
| 10 | 100 | 1000 | — |
| 15 | 60 | 900 | Elastic ($E_p > 1$) |
| 20 | 50 | 1000 | Unitary ($E_p = 1$) |
| 25 | 50 | 1250 | Inelastic ($E_p < 1$) |

**Solution using Total Outlay Method:**

| Price Change | Total Revenue Change | Elasticity Classification |
|---|---|---|
| P rises (10→15), TR falls (1000→900) | TR decreases | **Elastic** ($E_p > 1$) |
| P rises (15→20), TR rises (900→1000) | TR increases | **Inelastic** ($E_p < 1$) |

> **Wait — verify at P=20 to P=25:** TR rises from 1000 to 1250 → still **inelastic**.

**Rule:**
- Price ↑ and TR ↓ → Elastic
- Price ↑ and TR ↑ → Inelastic
- Price ↑ and TR unchanged → Unitary

---

## 4. Problem 3: Point Elasticity from Demand Function

**Problem:**
The demand function is $Q_d = 200 - 4P$. Calculate price elasticity of demand when:
(a) $P = 10$
(b) $P = 25$

**Solution:**

**Step 1:** Find the derivative (slope of demand):
$$\frac{dQ}{dP} = -4$$

**(a) At P = 10:**

$$Q = 200 - 4(10) = 200 - 40 = 160$$

$$E_p = \frac{dQ}{dP} \times \frac{P}{Q} = -4 \times \frac{10}{160} = -4 \times 0.0625 = -0.25$$

$|E_p| = 0.25 < 1$ → **Relatively inelastic demand**

**(b) At P = 25:**

$$Q = 200 - 4(25) = 200 - 100 = 100$$

$$E_p = -4 \times \frac{25}{100} = -4 \times 0.25 = -1.0$$

$|E_p| = 1.0$ → **Unitary elastic demand**

**Observation:** As price increases along the same linear demand curve, elasticity increases. The upper portion of a linear demand curve is elastic; the lower portion is inelastic; the midpoint is unitary.

---

## 5. Problem 4: Income Elasticity

**Problem:**
A household's income increases from Rs. 30,000 to Rs. 40,000 per month. Their monthly ghee purchase increases from 10 kg to 15 kg. Calculate income elasticity and classify the good.

**Solution:**

**Given:** $Y_1 = 30,000$, $Y_2 = 40,000$, $Q_1 = 10$, $Q_2 = 15$

**Changes:** $\Delta Y = 10,000$, $\Delta Q = 5$

$$E_y = \frac{\Delta Q}{\Delta Y} \times \frac{Y_1}{Q_1} = \frac{5}{10,000} \times \frac{30,000}{10} = 0.0005 \times 3,000 = 1.5$$

**Conclusion:** $E_y = 1.5 > 1$ → **Ghee is a luxury good (high income elastic)**

**Interpretation:** A 33.3% rise in income caused a 50% increase in ghee consumption.

---

## 6. Problem 5: Cross Elasticity

**Problem:**
When the price of tea increases from Rs. 20 to Rs. 25 per cup, coffee demand increases from 50 to 70 cups per day. Calculate cross elasticity and state the relationship.

**Solution:**

**Given:** $P_{y1} = 20$ (tea), $P_{y2} = 25$, $Q_{x1} = 50$ (coffee), $Q_{x2} = 70$

**Changes:** $\Delta P_y = 5$, $\Delta Q_x = 20$

$$E_{xy} = \frac{\Delta Q_x}{\Delta P_y} \times \frac{P_y}{Q_x} = \frac{20}{5} \times \frac{20}{50} = 4 \times 0.4 = 1.6$$

**Conclusion:** $E_{xy} = +1.6 > 0$ → **Tea and coffee are substitutes**

**Interpretation:** A 25% rise in tea price caused a 40% increase in coffee demand — when tea becomes expensive, consumers switch to coffee.

---

## 7. Problem 6: Supply Elasticity

**Problem:**
When the price of onions rises from Rs. 10 to Rs. 15 per kg, the quantity supplied increases from 40 to 80 kg. Calculate price elasticity of supply and classify its degree.

**Solution:**

**Given:** $P_1 = 10$, $P_2 = 15$, $Q_{s1} = 40$, $Q_{s2} = 80$

**Changes:** $\Delta P = 5$, $\Delta Q_s = 40$

$$E_s = \frac{\Delta Q_s}{\Delta P} \times \frac{P_1}{Q_{s1}} = \frac{40}{5} \times \frac{10}{40} = 8 \times 0.25 = 2.0$$

**Conclusion:** $E_s = 2.0 > 1$ → **Relatively elastic supply**

**Interpretation:** A 50% rise in price caused a 100% increase in quantity supplied → supply responded proportionately more than price.

---

## 8. Self-Practice Problems

**Q1 (Price Elasticity):** Price falls from Rs. 50 to Rs. 40; quantity demanded rises from 200 to 300 units. Find $|E_p|$ and classify.
> **Answer:** $E_p = \frac{100}{-10} \times \frac{50}{200} = -2.5$; $|E_p| = 2.5$ → **Relatively elastic**

**Q2 (Income Elasticity):** Income rises from Rs. 20,000 to Rs. 24,000; demand for branded shirts rises from 2 to 3 per month. Find $E_y$ and classify the good.
> **Answer:** $E_y = \frac{1}{4,000} \times \frac{20,000}{2} = 2.5$ → **Luxury good** ($E_y > 1$)

**Q3 (Cross Elasticity):** Price of petrol rises from Rs. 100 to Rs. 110; demand for motorcycles falls from 400 to 360 units. Find $E_{xy}$ and classify.
> **Answer:** $E_{xy} = \frac{-40}{10} \times \frac{100}{400} = -1.0$ → **Complements** ($E_{xy} < 0$)

**Q4 (Supply Elasticity):** Price rises from Rs. 20 to Rs. 25; quantity supplied rises from 100 to 110. Find $E_s$ and classify.
> **Answer:** $E_s = \frac{10}{5} \times \frac{20}{100} = 0.4$ → **Relatively inelastic** ($E_s < 1$)

---

## 📌 Key Takeaways

- Use **percentage method** when given two price-quantity points.
- Use **total outlay method** to quickly classify without calculating: TR ↑ with price ↑ → inelastic; TR ↓ with price ↑ → elastic.
- Use **point elasticity** when given a demand function: $E_p = \frac{dQ}{dP} \times \frac{P}{Q}$.
- Upper part of a linear demand curve → elastic; lower part → inelastic; midpoint → unitary.
- Income elasticity: positive = normal; negative = inferior; $E_y > 1$ = luxury; $0 < E_y < 1$ = necessity.
- Cross elasticity: positive = substitutes; negative = complements.
- Supply elasticity: always positive; $E_s > 1$ = elastic; $E_s < 1$ = inelastic.
