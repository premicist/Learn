---
subjectId: class-11-nepali
unitId: class11-np-u6-3
title: "४. आंशिक अवकलज र आर्थिक प्रयोगहरू (Partial Derivatives)"
summary: "प्रथम-क्रम आंशिक अवकलज (MU₁, MU₂, MP_L, MP_K) र कब-डगलस उत्पादन फलनको प्रमाण।"
date: 2026-12-14
slidesEnabled: true
slideControls:
  mode: auto
  maxPoints: 4
  includeQuickCheck: true
toc: []
---

## १. आंशिक अवकलज (Partial Derivative) के हो?

अर्थशास्त्रमा धेरैजसो फलनहरू **एकभन्दा बढी स्वतन्त्र चर** मा निर्भर हुन्छन्—जस्तै उत्पादन श्रम ($L$) र पुँजी ($K$) मा निर्भर हुन्छ: $Q = f(L, K)$, वा उपयोगिता दुई वस्तुमा निर्भर हुन्छ: $U = f(x, y)$।

> अन्य सबै स्वतन्त्र चरहरूलाई **स्थिर सङ्ख्या (Constant)** मानेर कुनै **एउटा स्वतन्त्र चर** को सापेक्षमा निकालिने अवकलजलाई **आंशिक अवकलज** भनिन्छ।

- $\frac{\partial Q}{\partial L}$: $K$ लाई साधारण सङ्ख्या मानेर $L$ को सापेक्षमा अवकलन।
- $\frac{\partial Q}{\partial K}$: $L$ लाई साधारण सङ्ख्या मानेर $K$ को सापेक्षमा अवकलन।

> **सुनौलो नियम (सबैभन्दा सामान्य गल्तीबाट बच्नुहोस्!):**
> $x$ को सापेक्षमा आंशिक अवकलन गर्दा:
> - यदि $y$ **छुट्टै जोड/घटाउमा** छ (जस्तै $+ 3y^2$ वा $- 7y$) भने त्यसको अवकलज **$0$** हुन्छ।
> - यदि $y$ **$x$ सँग गुणनमा** छ (जस्तै $4xy$) भने $y$ लाई साधारण सङ्ख्या जस्तै मान्नुहोस्: जसरी $\frac{d}{dx}(4 \cdot 5 \cdot x) = 20$ हुन्छ, त्यसैगरी $\frac{\partial}{\partial x}(4yx) = \mathbf{4y}$ हुन्छ (यो $0$ **हुँदैन**!)।

### उदाहरण १: $U = 3x^2 + 3y^2 - 5x - 7y + 10$
- $y$ लाई स्थिर राख्दा:
  $$\frac{\partial U}{\partial x} = 6x + 0 - 5 - 0 + 0 = \mathbf{6x - 5}$$
- $x$ लाई स्थिर राख्दा:
  $$\frac{\partial U}{\partial y} = 0 + 6y - 0 - 7 + 0 = \mathbf{6y - 7}$$

---

## २. सीमान्त उपयोगिता ($MU_1, MU_2$) र सीमान्त उत्पादन ($MP_L, MP_K$)

1. दुई वस्तुको उपयोगिता फलन $U = f(x_1, x_2)$ का लागि:
   $$MU_1 = \frac{\partial U}{\partial x_1}, \qquad MU_2 = \frac{\partial U}{\partial x_2}$$
2. दुई साधनको उत्पादन फलन $Q = f(L, K)$ का लागि:
   $$MP_L = \frac{\partial Q}{\partial L}, \qquad MP_K = \frac{\partial Q}{\partial K}$$

### उदाहरण २ ($MP_L$ र $MP_K$ को मान निकाल्ने)
यदि $Q = 10L + 5K + 2LK - L^2 - K^2$ छ भने $L = 3$ र $K = 4$ हुँदा $MP_L$ र $MP_K$ निकाल्नुहोस्:
- $MP_L = \frac{\partial Q}{\partial L} = 10 + 0 + 2K - 2L - 0 = 10 + 2K - 2L = 10 + 2(4) - 2(3) = \mathbf{12}$
- $MP_K = \frac{\partial Q}{\partial K} = 0 + 5 + 2L - 0 - 2K = 5 + 2L - 2K = 5 + 2(3) - 2(4) = \mathbf{3}$

---

## ३. कब-डगलस (Cobb–Douglas) उत्पादन फलन र प्रमाण

कब-डगलस उत्पादन फलन $Q = A L^\alpha K^\beta$ मा:
$$\frac{\partial Q}{\partial L} = A \alpha L^{\alpha - 1} K^\beta = \alpha \frac{Q}{L}, \qquad \frac{\partial Q}{\partial K} = A \beta L^\alpha K^{\beta - 1} = \beta \frac{Q}{K}$$

दुवैलाई $L$ र $K$ ले गुणन गरी जोड्दा:
$$L \frac{\partial Q}{\partial L} + K \frac{\partial Q}{\partial K} = \alpha Q + \beta Q = (\alpha + \beta) Q$$
यदि $\alpha + \beta = 1$ (स्थिर प्रतिफल) छ भने:
$$L \frac{\partial Q}{\partial L} + K \frac{\partial Q}{\partial K} = Q$$

### उदाहरण ३ (पाठ्यपुस्तक प्रमाण)
यदि $Q = 10LK - L^2 - K^2$ छ भने $L\frac{\partial Q}{\partial L} + K\frac{\partial Q}{\partial K} = 2Q$ प्रमाणित गर्नुहोस्:
1. आंशिक अवकलज निकालौं:
   $$\frac{\partial Q}{\partial L} = 10K - 2L, \qquad \frac{\partial Q}{\partial K} = 10L - 2K$$
2. बायाँ पक्ष (LHS):
   $$L(10K - 2L) + K(10L - 2K) = 10LK - 2L^2 + 10LK - 2K^2 = 2(10LK - L^2 - K^2) = \mathbf{2Q}$$
प्रमाणित भयो।
