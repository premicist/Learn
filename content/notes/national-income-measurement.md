---
subjectId: class-11
unitId: class11-u3-2
title: "Measurement of National Income"
summary: "Master the three measurement approaches: Product (Value-Added) Method, Income Method, and Expenditure Method, including items included, items excluded, the circular flow proof of equivalence, and inventory mechanics."
date: 2026-10-01
slidesEnabled: false
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## 1. The Triple-Identity of National Income

National income can be measured using **three distinct approaches**:
1. **Product / Value-Added Method** (Output produced)
2. **Income Method** (Factor rewards distributed)
3. **Expenditure Method** (Final spending received)

### 1.1 The Circular Flow Model (Points A, B, C)
In a simple two-sector economy with Households and Firms:
- Households supply factor services (labour, land, capital) to firms and receive **Factor Payments** ($W + P + In + R$).
- Firms produce goods and services and sell them to households.
- Households spend their entire factor incomes buying these goods and services as **Consumption Expenditure**.

```
       ┌──────────────── Spending (Point A: Expenditure Method) ──────────────┐
       │                                                                      ▼
┌──────────────┐                                                      ┌──────────────┐
│    FIRMS     │ ◄──────── Goods & Services (Point B: Product Method) ──────── │  HOUSEHOLDS  │
│              │                                                      │              │
│              │ ───────── Factor Payments (Point C: Income Method) ────────► │              │
└──────────────┘                                                      └──────────────┘
       ▲                                                                      │
       └──────────────────────── Factor Services Rendered ────────────────────┘
```

Because the same flow of economic value moves in a circle:
- **Point A:** Summing spending on final goods $\to$ **Expenditure Method**
- **Point B:** Summing value of goods produced $\to$ **Product (Value-Added) Method**
- **Point C:** Summing factor incomes received $\to$ **Income Method**

$$\sum \text{Value Added} \equiv \text{Aggregate Expenditure} \equiv \text{Aggregate Factor Incomes}$$

In theory, all three methods yield the exact same numerical result.

---

## 2. The Product or Value-Added Method

This method measures the net contribution of every producing enterprise across all sectors of the economy (agriculture, industry, services).

### 2.1 The Problem of Double-Counting
If a farmer sells cotton to a spinning mill for Rs. 50, the spinning mill sells yarn to a textile mill for Rs. 110, and the textile mill sells cloth to consumers for Rs. 200:
- Simply adding outputs ($50 + 110 + 200 = 360$) severely exaggerates economic output because the value of raw cotton is counted three times!

### 2.2 The Solution: Value Added
To eliminate double-counting, we sum only the **Value Added** at each stage:

$$\text{Gross Value Added (GVA)} = \text{Value of Output} - \text{Value of Intermediate Consumption}$$

### 2.3 Inventory Mechanics: Planned vs. Unplanned Accumulation
Firms do not always sell 100% of their production within the year. The unsold output is added to **inventories**:

$$\text{Change in Inventory } (\Delta \text{Stock}) \equiv \text{Production of Year} - \text{Sales of Year}$$

$$\text{Value of Output} \equiv \text{Sales} + \Delta \text{Inventory}$$

* **The Shirt Factory Example:**
  - A shirt maker starts the year with 100 shirts in stock and plans to sell 1,000 shirts.
  - **Unplanned Accumulation:** If sales drop unexpectedly to 600 shirts, the firm ends the year with $100 + (1,000 - 600) = 500$ shirts. The unexpected $+400$ unsold shirts represent **unplanned inventory investment** and are counted in this year's GDP.
  - **Unplanned Decumulation:** If demand surges to 1,050 shirts, the firm sells all 1,000 new shirts plus 50 from previous inventory. Change in inventory is $-50$.

---

## 3. The Income Method

This method sums all factor incomes earned by resident owners of production factors for providing productive services during the year.

### 3.1 Components of Factor Income:
1. **Compensation of Employees (COE):** Wages, salaries, allowances, bonuses, and employer social security contributions ($W$).
2. **Operating Surplus:**
   - **Rent ($R$):** Payment for use of land and buildings.
   - **Interest ($In$):** Net interest received on capital loaned for production.
   - **Profits ($P$):** Corporate taxes, dividends, and undistributed corporate profits.
3. **Mixed Income:** Earnings of self-employed professionals, farmers, and shopkeepers whose labour and capital earnings cannot be separated.

$$NDP_{FC} = COE + \text{Operating Surplus} + \text{Mixed Income} = W + P + In + R$$

$$NNP_{FC}\ (National\ Income) = NDP_{FC} + NFIA$$

---

## 4. The Expenditure Method

This method sums all spending on **final** goods and services in the economy:

$$GDP_{MP} = C + I + G + (X - M)$$

Where:
- **$C$ (Private Final Consumption Expenditure):** Household purchases of consumer goods and services.
- **$I$ (Gross Investment):** Business fixed investment + residential construction + change in inventories.
- **$G$ (Government Final Consumption Expenditure):** Public administrative, defence, healthcare, and educational services.
- **$X - M$ (Net Exports):** Exports ($X$) minus Imports ($M$).

$$NNP_{FC} = GDP_{MP} - \text{Depreciation} + NFIA - \text{Net Indirect Taxes}$$

---

## 5. Complete Numerical Proof of the Three-Method Equivalence

Consider a simplified closed economy with only **two firms: Firm A (Cotton Farmer) and Firm B (Cloth Manufacturer)**.
- **Firm A** uses zero intermediate inputs, produces cotton worth Rs. 50, and sells all cotton to Firm B. Firm A pays Rs. 20 to workers as wages and keeps Rs. 30 as profit.
- **Firm B** buys cotton for Rs. 50 from Firm A, produces cloth, and sells it directly to consumers for Rs. 200. Firm B pays Rs. 60 as wages and keeps Rs. 90 as profit.

### 1. Product (Value-Added) Method:
- $\text{GVA}_A = \text{Output} - \text{Intermediate} = 50 - 0 = \text{Rs. 50}$
- $\text{GVA}_B = \text{Output} - \text{Intermediate} = 200 - 50 = \text{Rs. 150}$
$$\mathbf{GDP} = \text{GVA}_A + \text{GVA}_B = 50 + 150 = \mathbf{Rs.\ 200}$$

### 2. Expenditure Method:
- Final consumer expenditure is only spent on cloth (final good):
$$\mathbf{GDP} = \text{Consumer Spending on Cloth} = \mathbf{Rs.\ 200}$$
*(The Rs. 50 wheat/cotton transaction is intermediate and excluded).*

### 3. Income Method:
- Total Wages ($W$) = Rs. 20 (Firm A) + Rs. 60 (Firm B) = Rs. 80
- Total Profits ($P$) = Rs. 30 (Firm A) + Rs. 90 (Firm B) = Rs. 120
$$\mathbf{GDP} = W + P = 80 + 120 = \mathbf{Rs.\ 200}$$

$$\mathbf{Product\ Method\ (200) \equiv Expenditure\ Method\ (200) \equiv Income\ Method\ (200)}$$

---

## 6. What to Include and Exclude: Exam Rules

| Item | Product Method | Income Method | Expenditure Method | Reason |
|---|---|---|---|---|
| **Intermediate Goods** | **Exclude** | N/A | **Exclude** | Prevents double-counting |
| **Second-hand Goods** | **Exclude** | **Exclude** | **Exclude** | Already counted in original production year |
| **Transfer Payments** | N/A | **Exclude** | **Exclude** | No productive service provided in exchange |
| **Illegal / Black Money** | **Exclude** | **Exclude** | **Exclude** | No verified statistical paper trail |
| **Self-Consumed Farming** | **Include** (Imputed) | **Include** (Imputed) | N/A | Contributes to physical output flow |
| **Change in Inventories** | **Include** | N/A | **Include** (Investment) | Current year production, even if unsold |

---

## 📌 Key Takeaways

- **Three perspectives, one total:** Production $\equiv$ Income $\equiv$ Expenditure.
- **Value Added:** $\text{Output Value} - \text{Intermediate Consumption}$.
- **Unsold goods:** Treated as inventory investment and counted in GDP.
- **Always exclude:** Transfer payments, second-hand sales, and intermediate purchases.
