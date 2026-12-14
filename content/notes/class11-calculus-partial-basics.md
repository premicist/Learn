---
subjectId: class-11
unitId: class11-u6-3
title: "4. Partial Derivatives & Economic Applications"
summary: "Compute first-order partial derivatives (MU₁, MU₂, MP_L, MP_K) and prove Cobb–Douglas / homogeneous production identities."
date: 2026-12-14
slidesEnabled: true
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. What is a Partial Derivative?

Most economic variables depend on **more than one factor**—for example, production depends on both Labor ($L$) and Capital ($K$): $Q = f(L, K)$, or utility depends on two goods: $U = f(x, y)$.

> A **partial derivative** measures the rate of change of a function with respect to **one variable**, while **pretending all other variables are fixed numbers (constants)**.

- $\frac{\partial Q}{\partial L}$: differentiate with respect to $L$ (treat $K$ like a number).
- $\frac{\partial Q}{\partial K}$: differentiate with respect to $K$ (treat $L$ like a number).

> **Golden Rule of Partial Derivatives (Avoid the #1 Mistake!):**
> When differentiating with respect to $x$:
> - If $y$ stands **alone** (added/subtracted, like $+ 3y^2$ or $- 7y$), its derivative is **$0$**.
> - If $y$ is **multiplied** by $x$ (like $4xy$), treat $y$ like an ordinary number: just as $\frac{d}{dx}(4 \cdot 5 \cdot x) = 20$, $\frac{\partial}{\partial x}(4yx) = \mathbf{4y}$ (it does **not** become $0$!).

### Worked Example 1 (Polynomial Partial Derivatives)
Given $U = 3x^2 + 3y^2 - 5x - 7y + 10$, find $\frac{\partial U}{\partial x}$ and $\frac{\partial U}{\partial y}$:
- Treating $y$ as a constant:
  $$\frac{\partial U}{\partial x} = 6x + 0 - 5 - 0 + 0 = \mathbf{6x - 5}$$
- Treating $x$ as a constant:
  $$\frac{\partial U}{\partial y} = 0 + 6y - 0 - 7 + 0 = \mathbf{6y - 7}$$

---

## 2. Marginal Utility ($MU_1, MU_2$) and Marginal Product ($MP_L, MP_K$)

1. For a two-good utility function $U = f(x_1, x_2)$:
   $$MU_1 = \frac{\partial U}{\partial x_1}, \qquad MU_2 = \frac{\partial U}{\partial x_2}$$
2. For a two-input production function $Q = f(L, K)$:
   $$MP_L = \frac{\partial Q}{\partial L}, \qquad MP_K = \frac{\partial Q}{\partial K}$$

### Worked Example 2 (Evaluating $MP_L$ and $MP_K$ at a Point)
Given $Q = 10L + 5K + 2LK - L^2 - K^2$, find $MP_L$ and $MP_K$ when $L = 3$ and $K = 4$:
- $MP_L = \frac{\partial Q}{\partial L} = 10 + 0 + 2K - 2L - 0 = 10 + 2K - 2L$
  At $L = 3, K = 4$: $MP_L = 10 + 2(4) - 2(3) = 10 + 8 - 6 = \mathbf{12}$
- $MP_K = \frac{\partial Q}{\partial K} = 0 + 5 + 2L - 0 - 2K = 5 + 2L - 2K$
  At $L = 3, K = 4$: $MP_K = 5 + 2(3) - 2(4) = 5 + 6 - 8 = \mathbf{3}$

---

## 3. Cobb–Douglas Production Function & Euler-Type Identity

For the **Cobb–Douglas production function** $Q = A L^\alpha K^\beta$:
$$\frac{\partial Q}{\partial L} = A \alpha L^{\alpha - 1} K^\beta = \alpha \frac{Q}{L}, \qquad \frac{\partial Q}{\partial K} = A \beta L^\alpha K^{\beta - 1} = \beta \frac{Q}{K}$$

Multiplying by $L$ and $K$ and adding:
$$L \frac{\partial Q}{\partial L} + K \frac{\partial Q}{\partial K} = \alpha Q + \beta Q = (\alpha + \beta) Q$$
When $\alpha + \beta = 1$ (Constant Returns to Scale), this proves **Euler's Product Exhaustion Identity**:
$$L \frac{\partial Q}{\partial L} + K \frac{\partial Q}{\partial K} = Q$$

### Worked Example 3 (Textbook Proof)
If $Q = 10LK - L^2 - K^2$, prove that $L\frac{\partial Q}{\partial L} + K\frac{\partial Q}{\partial K} = 2Q$:
1. Find the first-order partials:
   $$\frac{\partial Q}{\partial L} = 10K - 2L, \qquad \frac{\partial Q}{\partial K} = 10L - 2K$$
2. Substitute into the left-hand side:
   $$L\frac{\partial Q}{\partial L} + K\frac{\partial Q}{\partial K} = L(10K - 2L) + K(10L - 2K) = 10LK - 2L^2 + 10LK - 2K^2$$
   $$= 20LK - 2L^2 - 2K^2 = 2(10LK - L^2 - K^2) = \mathbf{2Q}$$
Hence proved.
