---
subjectId: class-11
unitId: class11-u6-2
title: "Standard Forms of Straight Line Equations"
summary: "Master all standard forms of straight-line equations—Slope-Intercept, Point-Slope, Two-Point, Double-Intercept, and General Form—with step-by-step worked examples."
date: 2026-12-09
slidesEnabled: true
googleSlidesUrl: "https://docs.google.com/presentation/d/e/2PACX-1vTMDF8NtbZWnMv9dy_i0Ry1lT9zKRf7gH0gGAMYsw0uTdv1ESo_UGVJDdKh4RqDrA/pubembed?start=true&loop=true&delayms=3000"
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. Overview of Straight Line Forms

Depending on what information is given in a problem, we use one of **five standard forms** to write the equation of a straight line:

| Form Name | Given Information | Equation |
|---|---|---|
| **1. Slope-Intercept Form** | Slope ($m$) and $y$-intercept ($c$) | $y = mx + c$ |
| **2. Point-Slope Form** | One point $(x_1, y_1)$ and slope ($m$) | $y - y_1 = m(x - x_1)$ |
| **3. Two-Point Form** | Two points $(x_1, y_1)$ and $(x_2, y_2)$ | $y - y_1 = \frac{y_2 - y_1}{x_2 - x_1}(x - x_1)$ |
| **4. Double-Intercept Form** | $x$-intercept ($a$) and $y$-intercept ($b$) | $\frac{x}{a} + \frac{y}{b} = 1$ |
| **5. General Linear Form** | Constants $A, B, C$ | $Ax + By + C = 0$ |

---

## 2. Detailed Study With Worked Examples

### 2.1 Slope-Intercept Form: $y = mx + c$
Used when the slope ($m$) and $y$-intercept ($c$) are known.

**Example:** *Find the equation of a line with slope $m = 4$ and $y$-intercept $c = -5$.*
- Substitute $m = 4$ and $c = -5$ into $y = mx + c$:
  $$y = 4x - 5$$

*(In Economics, this is often written as $Y = a + bX$, where $a$ is the intercept and $b$ is the slope.)*

---

### 2.2 Point-Slope Form: $y - y_1 = m(x - x_1)$
Used when you know the slope ($m$) and any single point $(x_1, y_1)$ on the line.

**Example:** *Find the equation of a line passing through $(3, 8)$ with slope $m = 2$.*
- Substitute $(x_1, y_1) = (3, 8)$ and $m = 2$:
  $$y - 8 = 2(x - 3)$$
  $$y - 8 = 2x - 6 \implies \mathbf{y = 2x + 2}$$

---

### 2.3 Two-Point Form: $y - y_1 = \frac{y_2 - y_1}{x_2 - x_1}(x - x_1)$
Used when two data points $(x_1, y_1)$ and $(x_2, y_2)$ are given. *(First find slope $m$, then apply Point-Slope Form!)*

**Example:** *Find the equation of the line passing through $(2, 5)$ and $(4, 11)$.*
1. **Find slope ($m$):** $m = \frac{11 - 5}{4 - 2} = \frac{6}{2} = 3$
2. **Apply Point-Slope Form using $(2, 5)$:**
   $$y - 5 = 3(x - 2)$$
   $$y - 5 = 3x - 6 \implies \mathbf{y = 3x - 1}$$

---

### 2.4 Double-Intercept Form: $\frac{x}{a} + \frac{y}{b} = 1$
Used when the line cuts the $X$-axis at $a$ and the $Y$-axis at $b$ (very common for **Budget Lines**).

**Example:** *Find the equation of a line making an $x$-intercept of $4$ and a $y$-intercept of $6$.*
- Substitute $a = 4$ and $b = 6$:
  $$\frac{x}{4} + \frac{y}{6} = 1$$
- Multiply both sides by $12$ (LCM of $4$ and $6$):
  $$\mathbf{3x + 2y = 12}$$

---

### 2.5 General Form: $Ax + By + C = 0$
Any straight-line equation can be rearranged into $y = mx + c$ to read its slope and intercept directly:

$$Ax + By + C = 0 \implies y = -\frac{A}{B}x - \frac{C}{B}$$

So:
- **Slope ($m$)** $= -\frac{A}{B}$
- **$Y$-intercept ($c$)** $= -\frac{C}{B}$

**Example:** *Find the slope and intercepts of $4x + 2y - 10 = 0$.*
- Rearrange for $y$: $2y = -4x + 10 \implies y = -2x + 5$
- **Slope ($m$)** $= \mathbf{-2}$
- **$Y$-intercept ($c$)** $= \mathbf{5}$
- **$X$-intercept:** Set $y = 0 \implies 4x - 10 = 0 \implies x = \mathbf{2.5}$

---

## 📌 Key Takeaways

- **$y = mx + c$** immediately reveals slope ($m$) and $y$-intercept ($c$).
- Whenever **two points** are given, calculate $m = \frac{y_2 - y_1}{x_2 - x_1}$ first, then plug into $y - y_1 = m(x - x_1)$.
- From $Ax + By + C = 0$, simply isolate $y$ to read off slope and $y$-intercept without memorizing extra formulas.
