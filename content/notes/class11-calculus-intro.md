---
subjectId: class-11
unitId: class11-u6-3
title: "1. Concept of Derivative & First Principles"
summary: "Understand continuous variables, intuitive limits, geometric slope of a tangent, simple vs. partial derivatives, and step-by-step differentiation from first principles."
date: 2026-12-14
slidesEnabled: true
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Why Differential Calculus in Economics?

Economics uses **marginal concepts** such as Marginal Revenue ($MR$), Marginal Cost ($MC$), Marginal Utility ($MU$), and Marginal Product ($MP$). Every marginal concept measures **how fast a total value changes when we change one input or output by a tiny amount**.

- **Discrete vs. Continuous Variables:** A discrete variable jumps in whole steps (e.g., $1, 2, 3$ workers), whereas a continuous variable can take any value in between (e.g., $1.5$ kg, $2.75$ hours). Calculus works on smooth, continuous curves.
- **Straight Lines vs. Curves:** A straight line has the same slope ($\frac{\Delta y}{\Delta x}$) everywhere, but curved economic functions (like cubic cost or quadratic revenue) bend—their slope changes at every point. Differential calculus finds the **exact slope at any single point**.

---

## 2. Intuitive Idea of a Limit

*(Note: Formal limit theory is not part of the Grade 11 Economics exam, so we only need the basic idea to understand derivatives.)*

> A **limit** $\lim_{x \to a} f(x) = L$ simply asks: *"As $x$ gets closer and closer to $a$, what number does $f(x)$ approach?"*

For example:
$$\lim_{x \to 0} (2x^2 + 5) = 2(0)^2 + 5 = 5$$

---

## 3. What is a Derivative? (Simple vs. Partial)

Let $y = f(x)$. When $x$ changes by a tiny step $\Delta x$, $y$ changes by $\Delta y = f(x + \Delta x) - f(x)$.

1. **Average Rate of Change (between two points):** $\frac{\Delta y}{\Delta x} = \frac{f(x + \Delta x) - f(x)}{\Delta x}$
2. **Instantaneous Rate of Change (Derivative at one point):** Shrink the step $\Delta x$ closer and closer to $0$ ($\Delta x \to 0$):
   $$\frac{dy}{dx} = f'(x) = \lim_{\Delta x \to 0} \frac{f(x + \Delta x) - f(x)}{\Delta x}$$

- **Geometric Meaning:** $\frac{dy}{dx}$ is the **slope of the tangent line** touching the curve $y = f(x)$ at one point.
- **Simple vs. Partial Derivative:**
  - If $Q_d = f(P)$ (only **one** cause, $P$), $\frac{dQ_d}{dP}$ is a **simple derivative**.
  - If $Q_d = f(P, I)$ (**two or more** causes, $P$ and $I$), $\frac{\partial Q_d}{\partial P}$ and $\frac{\partial Q_d}{\partial I}$ are **partial derivatives**.

---

## 4. Differentiation from First Principles (Ab Initio Method)

To find $\frac{dy}{dx}$ from first principles, follow these **4 steps**:
1. Write $y = f(x)$.
2. Replace $x$ with $(x + \Delta x)$ and $y$ with $(y + \Delta y)$: $y + \Delta y = f(x + \Delta x)$.
3. Subtract step 1 from step 2 to isolate $\Delta y$: $\Delta y = f(x + \Delta x) - f(x)$.
4. Divide by $\Delta x$ and let $\Delta x \to 0$.

> **Why do we simplify before setting $\Delta x = 0$?**
> If we plug $\Delta x = 0$ in too early, we get $\frac{0}{0}$ (undefined). So we always **factor or simplify until the $\Delta x$ in the denominator cancels out**, and *only then* set $\Delta x = 0$.

### Worked Example 1 (Warm-Up — Linear): $y = 5x + 4$
1. $y + \Delta y = 5(x + \Delta x) + 4 = 5x + 5\Delta x + 4$
2. $\Delta y = (5x + 5\Delta x + 4) - (5x + 4) = 5\Delta x$
3. Divide by $\Delta x$: $\frac{\Delta y}{\Delta x} = \frac{5\Delta x}{\Delta x} = 5$
4. Let $\Delta x \to 0$: $\frac{dy}{dx} = \mathbf{5}$

### Worked Example 2 (Core — Quadratic): $y = x^2 + 4x + 5$
1. $y + \Delta y = (x + \Delta x)^2 + 4(x + \Delta x) + 5 = x^2 + 2x\Delta x + (\Delta x)^2 + 4x + 4\Delta x + 5$
2. $\Delta y = [x^2 + 2x\Delta x + (\Delta x)^2 + 4x + 4\Delta x + 5] - [x^2 + 4x + 5] = 2x\Delta x + (\Delta x)^2 + 4\Delta x$
3. Factor out $\Delta x$ and divide: $\frac{\Delta y}{\Delta x} = \frac{\Delta x(2x + \Delta x + 4)}{\Delta x} = 2x + \Delta x + 4$
4. Let $\Delta x \to 0$: $\frac{dy}{dx} = 2x + 0 + 4 = \mathbf{2x + 4}$

### Worked Example 3 (Exam-Level — Square Root): $y = \sqrt{x}$
1. $\Delta y = \sqrt{x + \Delta x} - \sqrt{x}$
2. To remove the square roots from the numerator, multiply top and bottom by the **conjugate** $(\sqrt{x + \Delta x} + \sqrt{x})$ using $(a-b)(a+b) = a^2 - b^2$:
   $$\Delta y = \frac{(\sqrt{x + \Delta x} - \sqrt{x})(\sqrt{x + \Delta x} + \sqrt{x})}{\sqrt{x + \Delta x} + \sqrt{x}} = \frac{(x + \Delta x) - x}{\sqrt{x + \Delta x} + \sqrt{x}} = \frac{\Delta x}{\sqrt{x + \Delta x} + \sqrt{x}}$$
3. Divide by $\Delta x$ (it cancels!) and set $\Delta x \to 0$:
   $$\frac{dy}{dx} = \lim_{\Delta x \to 0} \frac{1}{\sqrt{x + \Delta x} + \sqrt{x}} = \frac{1}{\sqrt{x} + \sqrt{x}} = \mathbf{\frac{1}{2\sqrt{x}}}$$

### Worked Example 4 (Exam-Level — Fraction): $y = \frac{1}{2x + 3}$
1. Take a common denominator:
   $$\Delta y = \frac{1}{2(x + \Delta x) + 3} - \frac{1}{2x + 3} = \frac{(2x + 3) - (2x + 2\Delta x + 3)}{(2x + 2\Delta x + 3)(2x + 3)} = \frac{-2\Delta x}{(2x + 2\Delta x + 3)(2x + 3)}$$
2. Divide by $\Delta x$ (it cancels!) and set $\Delta x \to 0$:
   $$\frac{dy}{dx} = \lim_{\Delta x \to 0} \frac{-2}{(2x + 2\Delta x + 3)(2x + 3)} = \mathbf{\frac{-2}{(2x + 3)^2}}$$
