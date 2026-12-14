---
subjectId: class-11
unitId: class11-u6-3
title: "2. Rules of Simple Differentiation"
summary: "Master all 9 rules of simple differentiation in 3 bite-sized stages—everyday rules, product/quotient, and chain/parametric/exp/log."
date: 2026-12-14
slidesEnabled: true
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

Instead of memorizing 9 rules at once, learn them in **3 easy stages**. Stage 1 alone solves most Economics problems!

---

## Stage 1: Everyday Rules (Constant, Power, Sum/Difference)

| Rule | Formula | Meaning in Plain Words |
| :--- | :--- | :--- |
| **1. Constant Rule** | $\frac{d}{dx}(c) = 0$ | A constant never changes, so its rate of change is $0$. |
| **2. Power Rule** | $\frac{d}{dx}(x^n) = n x^{n-1}$ | Bring the power $n$ to the front, then subtract $1$ from the power. |
| **3. Sum / Difference** | $\frac{d}{dx}(u \pm v) = \frac{du}{dx} \pm \frac{dv}{dx}$ | Differentiate each term one by one. |

> **Quick Exponent Refresher (for roots & fractions):**
> Before using the Power Rule, rewrite roots and fractions as powers:
> - $\sqrt{x} = x^{1/2} \implies \frac{d}{dx}(x^{1/2}) = \frac{1}{2}x^{-1/2} = \frac{1}{2\sqrt{x}}$
> - $\frac{1}{x} = x^{-1} \implies \frac{d}{dx}(x^{-1}) = -1 \cdot x^{-2} = -\frac{1}{x^2}$
> - $\frac{1}{\sqrt{x}} = x^{-1/2} \implies \frac{d}{dx}(x^{-1/2}) = -\frac{1}{2}x^{-3/2}$

### Worked Example 1 (Polynomial + Root)
Differentiate $y = 3x^4 - 5x^2 + 4\sqrt{x} - 7$:
$$\frac{dy}{dx} = 3(4x^3) - 5(2x^1) + 4\left(\frac{1}{2\sqrt{x}}\right) - 0 = \mathbf{12x^3 - 10x + \frac{2}{\sqrt{x}}}$$

---

## Stage 2: Two-Function Rules (Product & Quotient)

Use these when two expressions containing $x$ are **multiplied** or **divided**:

- **4. Product Rule:** $\frac{d}{dx}(u \cdot v) = u\frac{dv}{dx} + v\frac{du}{dx}$
  *(Memory trick: **"First × deriv of second + Second × deriv of first"**)*
- **5. Quotient Rule:** $\frac{d}{dx}\!\left(\frac{u}{v}\right) = \frac{v\frac{du}{dx} - u\frac{dv}{dx}}{v^2}$
  *(Memory trick: **"Bottom × deriv of top − Top × deriv of bottom, all over Bottom²"**)*

### Worked Example 2 (Product Rule)
Find $\frac{dy}{dx}$ for $y = (2x + 3)(x^2 - 5)$:
- Let $u = 2x + 3 \implies \frac{du}{dx} = 2$; and $v = x^2 - 5 \implies \frac{dv}{dx} = 2x$.
$$\frac{dy}{dx} = (2x + 3)(2x) + (x^2 - 5)(2) = 4x^2 + 6x + 2x^2 - 10 = \mathbf{6x^2 + 6x - 10}$$

### Worked Example 3 (Quotient Rule)
Find $\frac{dy}{dx}$ for $y = \frac{3x + 1}{2x - 5}$:
$$\frac{dy}{dx} = \frac{(2x - 5)(3) - (3x + 1)(2)}{(2x - 5)^2} = \frac{6x - 15 - 6x - 2}{(2x - 5)^2} = \mathbf{\frac{-17}{(2x - 5)^2}}$$

---

## Stage 3: Special Rules (Chain, Parametric, Exponential & Log)

- **6. Chain Rule (Function of a Function):** $\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}$
  *(Differentiate the outer layer, then multiply by the derivative of the inner layer.)*
- **7. Parametric Rule:** When both $y$ and $x$ depend on a third variable $t$:
  $$\frac{dy}{dx} = \frac{dy/dt}{dx/dt} \quad \left(\frac{dx}{dt} \neq 0\right)$$
- **8. Exponential Rule:** $\frac{d}{dx}(e^x) = e^x$, and $\frac{d}{dx}(e^{ax}) = a e^{ax}$
- **9. Logarithmic Rule:** $\frac{d}{dx}(\log x) = \frac{1}{x}$ *(where $\log x$ denotes natural log $\ln x$)*

### Worked Example 4 (Chain Rule)
Given $y = 2u^2 - 3u + 4$ and $u = 3x + 2$, find $\frac{dy}{dx}$:
- $\frac{dy}{du} = 4u - 3$ and $\frac{du}{dx} = 3$.
$$\frac{dy}{dx} = (4u - 3) \cdot 3 = 3[4(3x + 2) - 3] = 3(12x + 5) = \mathbf{36x + 15}$$

### Worked Example 5 (Parametric Function)
Find $\frac{dy}{dx}$ when $y = t^4 - 1$ and $x = t^2 - 1$:
- $\frac{dy}{dt} = 4t^3$ and $\frac{dx}{dt} = 2t$
$$\frac{dy}{dx} = \frac{4t^3}{2t} = \mathbf{2t^2}$$
