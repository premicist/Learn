"""Generate publication-ready Black & White SVG diagrams for NEB Class 12 Economics
Unit 3.3: International Trade.

Outputs 5 SVGs into public/flowcharts/class-12/:
  1. class12-bop-structure-diagram-1.svg
  2. class12-trade-deficit-remedies-diagram-1.svg
  3. class12-exchange-rate-diagram-1.svg
  4. class12-tariff-effect-diagram-1.svg
  5. class12-comparative-advantage-diagram-1.svg
"""
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "public" / "flowcharts" / "class-12"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def generate_bop_structure_svg() -> str:
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 430" width="100%" height="auto" role="img" aria-label="Balance of Payments Structure and Reserve Flow">
  <style>
    .bg { fill: #ffffff; stroke: #111111; stroke-width: 1.5; }
    .box-dark { fill: #111111; stroke: #111111; stroke-width: 1.5; }
    .box { fill: #ffffff; stroke: #111111; stroke-width: 1.5; }
    .box-soft { fill: #f4f4f5; stroke: #111111; stroke-width: 1.2; }
    .line { fill: none; stroke: #111111; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    .title { font-family: 'Manrope', system-ui, sans-serif; font-size: 16px; font-weight: 800; fill: #111111; }
    .head-w { font-family: 'Manrope', system-ui, sans-serif; font-size: 13px; font-weight: 800; fill: #ffffff; }
    .head { font-family: 'Manrope', system-ui, sans-serif; font-size: 12.5px; font-weight: 800; fill: #111111; }
    .sub { font-family: 'Manrope', system-ui, sans-serif; font-size: 10px; font-weight: 600; fill: #222222; }
    .sub-w { font-family: 'Manrope', system-ui, sans-serif; font-size: 10.5px; font-weight: 600; fill: #e4e4e7; }
    .note { font-family: 'Manrope', system-ui, sans-serif; font-size: 10.5px; font-weight: 600; fill: #444444; }
  </style>

  <defs>
    <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#111111"/>
    </marker>
  </defs>

  <rect class="bg" x="1" y="1" width="918" height="428" rx="10"/>
  <text class="title" x="460" y="30" text-anchor="middle">Structure of Balance of Payments (BOP — BPM6 Framework)</text>

  <!-- Root -->
  <rect class="box-dark" x="295" y="48" width="330" height="46" rx="8"/>
  <text class="head-w" x="460" y="68" text-anchor="middle">BALANCE OF PAYMENTS (BOP)</text>
  <text class="sub-w" x="460" y="84" text-anchor="middle">Inflows = Credit (+)   |   Outflows = Debit (−)</text>

  <!-- Connectors root -> 3 accounts -->
  <line class="line" x1="460" y1="94" x2="460" y2="114"/>
  <line class="line" x1="175" y1="114" x2="745" y2="114"/>
  <line class="line" x1="175" y1="114" x2="175" y2="132" marker-end="url(#arr)"/>
  <line class="line" x1="460" y1="114" x2="460" y2="132" marker-end="url(#arr)"/>
  <line class="line" x1="745" y1="114" x2="745" y2="132" marker-end="url(#arr)"/>

  <!-- 1. Current Account (x=25..325, w=300) -->
  <rect class="box" x="25" y="134" width="300" height="168" rx="8"/>
  <rect class="box-dark" x="25" y="134" width="300" height="32" rx="8"/>
  <rect fill="#111111" x="25" y="154" width="300" height="12"/>
  <text class="head-w" x="175" y="154" text-anchor="middle">1. Current Account</text>

  <rect class="box-soft" x="39" y="176" width="272" height="25" rx="4"/>
  <text class="sub" x="175" y="192" text-anchor="middle">a. Goods (Merchandise = BOT)</text>
  <rect class="box-soft" x="39" y="207" width="272" height="25" rx="4"/>
  <text class="sub" x="175" y="223" text-anchor="middle">b. Services (Tourism, Transport, IT)</text>
  <rect class="box-soft" x="39" y="238" width="272" height="25" rx="4"/>
  <text class="sub" x="175" y="254" text-anchor="middle">c. Primary Income (Wages, Interest, Profit)</text>
  <rect class="box-soft" x="39" y="269" width="272" height="25" rx="4"/>
  <text class="sub" x="175" y="285" text-anchor="middle">d. Secondary Income (Remittances, Grants)</text>

  <!-- 2. Capital Account (x=345..575, w=230) -->
  <rect class="box" x="345" y="134" width="230" height="130" rx="8"/>
  <rect class="box-dark" x="345" y="134" width="230" height="32" rx="8"/>
  <rect fill="#111111" x="345" y="154" width="230" height="12"/>
  <text class="head-w" x="460" y="154" text-anchor="middle">2. Capital Account</text>

  <rect class="box-soft" x="359" y="178" width="202" height="31" rx="4"/>
  <text class="sub" x="460" y="197" text-anchor="middle">Capital Transfers (Project Grants)</text>
  <rect class="box-soft" x="359" y="216" width="202" height="36" rx="4"/>
  <text class="sub" x="460" y="231" text-anchor="middle">Non-Produced, Non-Financial</text>
  <text class="sub" x="460" y="244" text-anchor="middle">Assets (Patents, Rights)</text>

  <!-- Errors & Omissions -->
  <rect class="box-soft" x="345" y="272" width="230" height="30" rx="6" stroke-dasharray="4 3"/>
  <text class="sub" x="460" y="291" text-anchor="middle">+ Net Errors &amp; Omissions (Statistical)</text>

  <!-- 3. Financial Account (x=595..895, w=300) -->
  <rect class="box" x="595" y="134" width="300" height="168" rx="8"/>
  <rect class="box-dark" x="595" y="134" width="300" height="32" rx="8"/>
  <rect fill="#111111" x="595" y="154" width="300" height="12"/>
  <text class="head-w" x="745" y="154" text-anchor="middle">3. Financial Account</text>

  <rect class="box-soft" x="609" y="176" width="272" height="25" rx="4"/>
  <text class="sub" x="745" y="192" text-anchor="middle">a. Foreign Direct Investment (FDI)</text>
  <rect class="box-soft" x="609" y="207" width="272" height="25" rx="4"/>
  <text class="sub" x="745" y="223" text-anchor="middle">b. Portfolio Investment (Bonds, Shares)</text>
  <rect class="box-soft" x="609" y="238" width="272" height="25" rx="4"/>
  <text class="sub" x="745" y="254" text-anchor="middle">c. Other Investment (Loans, Trade Credit)</text>
  <rect class="box-soft" x="609" y="269" width="272" height="25" rx="4"/>
  <text class="sub" x="745" y="285" text-anchor="middle">d. Official Reserve Assets (Central Bank)</text>

  <!-- Merge arrows into Overall Balance -->
  <line class="line" x1="175" y1="302" x2="175" y2="322"/>
  <line class="line" x1="460" y1="302" x2="460" y2="322"/>
  <line class="line" x1="745" y1="302" x2="745" y2="322"/>
  <line class="line" x1="175" y1="322" x2="745" y2="322"/>
  <line class="line" x1="460" y1="322" x2="460" y2="338" marker-end="url(#arr)"/>

  <!-- Overall BOP & Reserves -->
  <rect class="box" x="110" y="340" width="700" height="48" rx="8"/>
  <text class="head" x="460" y="360" text-anchor="middle">Overall BOP Balance → Change in Foreign Exchange Reserves (ΔFX)</text>
  <text class="sub" x="460" y="377" text-anchor="middle">Surplus (&gt; 0): Reserves Rise   •   Deficit (&lt; 0): Reserves Fall   •   Accounting Total Always Balances = 0</text>

  <text class="note" x="460" y="410" text-anchor="middle">Note: In Nepal, Secondary Income (workers' remittances) frequently turns a large goods trade deficit (BOT) into a BOP surplus.</text>
</svg>
"""


def generate_trade_deficit_remedies_svg() -> str:
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 270" width="100%" height="auto" role="img" aria-label="Strategic Framework to Reduce Nepal's Trade Deficit">
  <style>
    .bg { fill: #ffffff; stroke: #111111; stroke-width: 1.5; }
    .box-dark { fill: #111111; stroke: #111111; stroke-width: 1.5; }
    .box { fill: #ffffff; stroke: #111111; stroke-width: 1.5; }
    .box-soft { fill: #f4f4f5; stroke: #111111; stroke-width: 1.2; }
    .line { fill: none; stroke: #111111; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    .title { font-family: 'Manrope', system-ui, sans-serif; font-size: 15px; font-weight: 800; fill: #111111; }
    .head-w { font-family: 'Manrope', system-ui, sans-serif; font-size: 12.5px; font-weight: 800; fill: #ffffff; }
    .head { font-family: 'Manrope', system-ui, sans-serif; font-size: 12px; font-weight: 800; fill: #111111; }
    .sub { font-family: 'Manrope', system-ui, sans-serif; font-size: 10.2px; font-weight: 600; fill: #333333; }
  </style>

  <defs>
    <marker id="arr-d" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#111111"/>
    </marker>
  </defs>

  <rect class="bg" x="1" y="1" width="838" height="268" rx="10"/>
  <text class="title" x="420" y="29" text-anchor="middle">Strategic Framework for Reducing Nepal's Trade Deficit</text>

  <!-- Root -->
  <rect class="box-dark" x="255" y="46" width="330" height="38" rx="8"/>
  <text class="head-w" x="420" y="70" text-anchor="middle">Persistent Merchandise Trade Deficit</text>

  <!-- Branch connectors -->
  <line class="line" x1="420" y1="84" x2="420" y2="104"/>
  <line class="line" x1="150" y1="104" x2="690" y2="104"/>
  <line class="line" x1="150" y1="104" x2="150" y2="122" marker-end="url(#arr-d)"/>
  <line class="line" x1="420" y1="104" x2="420" y2="122" marker-end="url(#arr-d)"/>
  <line class="line" x1="690" y1="104" x2="690" y2="122" marker-end="url(#arr-d)"/>

  <!-- Pillar 1 -->
  <rect class="box" x="30" y="124" width="240" height="38" rx="6"/>
  <text class="head" x="150" y="147" text-anchor="middle">1. Increase Export Earnings</text>
  <line class="line" x1="150" y1="162" x2="150" y2="180" marker-end="url(#arr-d)"/>
  <rect class="box-soft" x="30" y="182" width="240" height="62" rx="6"/>
  <text class="sub" x="150" y="202" text-anchor="middle">Diversify niche goods (tea, cardamom,</text>
  <text class="sub" x="150" y="218" text-anchor="middle">pashmina, herbs), expand IT services,</text>
  <text class="sub" x="150" y="234" text-anchor="middle">and promote high-value tourism</text>

  <!-- Pillar 2 -->
  <rect class="box" x="300" y="124" width="240" height="38" rx="6"/>
  <text class="head" x="420" y="147" text-anchor="middle">2. Reduce Avoidable Imports</text>
  <line class="line" x1="420" y1="162" x2="420" y2="180" marker-end="url(#arr-d)"/>
  <rect class="box-soft" x="300" y="182" width="240" height="62" rx="6"/>
  <text class="sub" x="420" y="202" text-anchor="middle">Modernize agriculture, strengthen local</text>
  <text class="sub" x="420" y="218" text-anchor="middle">industry (cement, dairy, garments), and</text>
  <text class="sub" x="420" y="234" text-anchor="middle">replace fossil fuel with hydropower</text>

  <!-- Pillar 3 -->
  <rect class="box" x="570" y="124" width="240" height="38" rx="6"/>
  <text class="head" x="690" y="147" text-anchor="middle">3. Lower Trade Costs &amp; Risks</text>
  <line class="line" x1="690" y1="162" x2="690" y2="180" marker-end="url(#arr-d)"/>
  <rect class="box-soft" x="570" y="182" width="240" height="62" rx="6"/>
  <text class="sub" x="690" y="202" text-anchor="middle">Build accredited quality labs, upgrade</text>
  <text class="sub" x="690" y="218" text-anchor="middle">dry ports &amp; transit, rationalize tariffs,</text>
  <text class="sub" x="690" y="234" text-anchor="middle">and channel remittances to investment</text>
</svg>
"""


def generate_exchange_rate_svg() -> str:
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420" width="100%" height="auto" role="img" aria-label="Flexible Exchange Rate Determination and Currency Depreciation">
  <style>
    .bg { fill: #ffffff; stroke: #111111; stroke-width: 1.5; }
    .card { fill: #ffffff; stroke: #111111; stroke-width: 1.2; }
    .axis { fill: none; stroke: #111111; stroke-width: 2; stroke-linecap: round; }
    .curve { fill: none; stroke: #111111; stroke-width: 2.6; stroke-linecap: round; }
    .curve-dash { fill: none; stroke: #111111; stroke-width: 2.4; stroke-dasharray: 7 4; stroke-linecap: round; }
    .guide { fill: none; stroke: #555555; stroke-width: 1.3; stroke-dasharray: 4 3; }
    .pill { fill: #ffffff; stroke: none; }
    .dot { fill: #111111; stroke: #ffffff; stroke-width: 1.8; }
    .dot-w { fill: #ffffff; stroke: #111111; stroke-width: 2; }
    .title { font-family: 'Manrope', system-ui, sans-serif; font-size: 14px; font-weight: 800; fill: #111111; }
    .label { font-family: 'Manrope', system-ui, sans-serif; font-size: 11.5px; font-weight: 700; fill: #111111; }
    .sub { font-family: 'Manrope', system-ui, sans-serif; font-size: 10px; font-weight: 600; fill: #333333; }
  </style>

  <defs>
    <marker id="arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#111111"/>
    </marker>
  </defs>

  <rect class="bg" x="1" y="1" width="798" height="418" rx="10"/>

  <!-- Panel (a): Market Equilibrium -->
  <g transform="translate(26, 22)">
    <rect class="card" x="0" y="0" width="362" height="376" rx="8"/>
    <text class="title" x="181" y="26" text-anchor="middle">Panel (a): Market Equilibrium Rate</text>

    <!-- Axes -->
    <line class="axis" x1="60" y1="312" x2="60" y2="54" marker-end="url(#arr-b)"/>
    <line class="axis" x1="60" y1="312" x2="334" y2="312" marker-end="url(#arr-b)"/>
    <text class="label" x="16" y="185" text-anchor="middle" transform="rotate(-90 16 185)">Exchange Rate (NPR per USD)</text>
    <text class="label" x="197" y="340" text-anchor="middle">Quantity of Foreign Exchange (USD)</text>
    <text class="label" x="49" y="324">O</text>

    <!-- Demand and Supply curves: intersect at (191, 185) -->
    <line class="curve" x1="90" y1="84" x2="292" y2="286"/>
    <text class="label" x="298" y="288">D</text>
    <line class="curve" x1="90" y1="286" x2="292" y2="84"/>
    <text class="label" x="298" y="88">S</text>

    <!-- Excess Supply guide at y=114: D is at x=120, S is at x=262 -->
    <line class="guide" x1="60" y1="114" x2="262" y2="114"/>
    <text class="sub" x="52" y="118" text-anchor="end">R₁</text>
    <line x1="126" y1="114" x2="256" y2="114" stroke="#111111" stroke-width="1.4"/>
    <rect class="pill" x="130" y="76" width="122" height="16" rx="3"/>
    <text class="sub" x="191" y="88" text-anchor="middle">Excess Supply (Rate ↓)</text>
    <line x1="191" y1="94" x2="191" y2="111" stroke="#111111" stroke-width="1.1" marker-end="url(#arr-b)"/>

    <!-- Excess Demand guide at y=256: S is at x=120, D is at x=262 -->
    <line class="guide" x1="60" y1="256" x2="262" y2="256"/>
    <text class="sub" x="52" y="260" text-anchor="end">R₂</text>
    <line x1="126" y1="256" x2="256" y2="256" stroke="#111111" stroke-width="1.4"/>
    <rect class="pill" x="129" y="274" width="124" height="16" rx="3"/>
    <text class="sub" x="191" y="286" text-anchor="middle">Excess Demand (Rate ↑)</text>
    <line x1="191" y1="272" x2="191" y2="259" stroke="#111111" stroke-width="1.1" marker-end="url(#arr-b)"/>

    <!-- Equilibrium point E -->
    <line class="guide" x1="60" y1="185" x2="191" y2="185"/>
    <line class="guide" x1="191" y1="185" x2="191" y2="312"/>
    <circle class="dot" cx="191" cy="185" r="5"/>
    <text class="label" x="204" y="189">E</text>
    <text class="label" x="52" y="189" text-anchor="end">R₀</text>
    <text class="label" x="191" y="325" text-anchor="middle">Q₀</text>

    <text class="sub" x="181" y="361" text-anchor="middle">At E, Demand for USD = Supply of USD</text>
  </g>

  <!-- Panel (b): Higher Import Demand -> NPR Depreciation -->
  <g transform="translate(412, 22)">
    <rect class="card" x="0" y="0" width="362" height="376" rx="8"/>
    <text class="title" x="181" y="26" text-anchor="middle">Panel (b): Shift in Demand (Depreciation)</text>

    <!-- Axes -->
    <line class="axis" x1="60" y1="312" x2="60" y2="54" marker-end="url(#arr-b)"/>
    <line class="axis" x1="60" y1="312" x2="334" y2="312" marker-end="url(#arr-b)"/>
    <text class="label" x="16" y="185" text-anchor="middle" transform="rotate(-90 16 185)">Exchange Rate (NPR per USD)</text>
    <text class="label" x="197" y="340" text-anchor="middle">Quantity of Foreign Exchange (USD)</text>
    <text class="label" x="49" y="324">O</text>

    <!-- Supply & Demand D -> D1 -->
    <line class="curve" x1="90" y1="286" x2="292" y2="84"/>
    <text class="label" x="298" y="88">S</text>

    <line class="curve" x1="84" y1="112" x2="252" y2="280"/>
    <text class="label" x="257" y="282">D₀</text>

    <line class="curve-dash" x1="142" y1="84" x2="310" y2="252"/>
    <text class="label" x="315" y="254">D₁</text>

    <!-- Shift arrow -->
    <line x1="120" y1="144" x2="174" y2="144" stroke="#111111" stroke-width="1.6" marker-end="url(#arr-b)"/>
    <text class="sub" x="147" y="137" text-anchor="middle">Imports ↑</text>

    <!-- Initial equilibrium E0 -->
    <line class="guide" x1="60" y1="201" x2="174" y2="201"/>
    <line class="guide" x1="174" y1="201" x2="174" y2="312"/>
    <circle class="dot-w" cx="174" cy="201" r="5"/>
    <text class="label" x="158" y="196" text-anchor="end">E₀</text>
    <text class="label" x="52" y="205" text-anchor="end">R₀</text>
    <text class="label" x="174" y="325" text-anchor="middle">Q₀</text>

    <!-- New equilibrium E1 -->
    <line class="guide" x1="60" y1="158" x2="217" y2="158"/>
    <line class="guide" x1="217" y1="158" x2="217" y2="312"/>
    <circle class="dot" cx="217" cy="158" r="5"/>
    <text class="label" x="229" y="163">E₁</text>
    <text class="label" x="52" y="162" text-anchor="end">R₁</text>
    <text class="label" x="217" y="325" text-anchor="middle">Q₁</text>

    <!-- Arrow showing R0 -> R1 -->
    <line x1="70" y1="197" x2="70" y2="164" stroke="#111111" stroke-width="1.4" marker-end="url(#arr-b)"/>

    <text class="sub" x="181" y="361" text-anchor="middle">R₀ → R₁: USD Appreciates, NPR Depreciates</text>
  </g>
</svg>
"""


def generate_tariff_effect_svg() -> str:
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 420" width="100%" height="auto" role="img" aria-label="Partial Equilibrium Welfare Effects of an Import Tariff">
  <style>
    .bg { fill: #ffffff; stroke: #111111; stroke-width: 1.5; }
    .axis { fill: none; stroke: #111111; stroke-width: 2; stroke-linecap: round; }
    .curve { fill: none; stroke: #111111; stroke-width: 2.8; stroke-linecap: round; }
    .world { fill: none; stroke: #111111; stroke-width: 2; stroke-linecap: round; }
    .world-t { fill: none; stroke: #111111; stroke-width: 2; stroke-dasharray: 7 4; stroke-linecap: round; }
    .guide { fill: none; stroke: #555555; stroke-width: 1.2; stroke-dasharray: 4 3; }
    .area-a { fill: #e4e4e7; stroke: #111111; stroke-width: 0.9; }
    .area-c { fill: #d4d4d8; stroke: #111111; stroke-width: 0.9; }
    .area-dwl { fill: url(#hatch); stroke: #111111; stroke-width: 0.9; }
    .title { font-family: 'Manrope', system-ui, sans-serif; font-size: 15px; font-weight: 800; fill: #111111; }
    .label { font-family: 'Manrope', system-ui, sans-serif; font-size: 11.8px; font-weight: 700; fill: #111111; }
    .sub { font-family: 'Manrope', system-ui, sans-serif; font-size: 10.4px; font-weight: 600; fill: #333333; }
    .legend-box { fill: #f9fafb; stroke: #111111; stroke-width: 1.2; }
  </style>

  <defs>
    <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="7" stroke="#111111" stroke-width="1.3"/>
    </pattern>
    <marker id="arr-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#111111"/>
    </marker>
  </defs>

  <rect class="bg" x="1" y="1" width="878" height="418" rx="10"/>
  <text class="title" x="440" y="28" text-anchor="middle">Partial-Equilibrium Effect of an Import Tariff (Small Open Economy)</text>

  <!-- Shaded welfare areas -->
  <polygon class="area-a" points="82,260 82,200 227,200 149,260"/>
  <polygon class="area-dwl" points="149,260 227,200 227,260"/>
  <rect class="area-c" x="227" y="200" width="100" height="60"/>
  <polygon class="area-dwl" points="327,200 327,260 412,260"/>

  <!-- Area labels -->
  <text class="label" x="142" y="234" text-anchor="middle">a</text>
  <text class="label" x="203" y="247" text-anchor="middle">b</text>
  <text class="label" x="277" y="235" text-anchor="middle">c</text>
  <text class="label" x="351" y="247" text-anchor="middle">d</text>

  <!-- World price lines -->
  <line class="world" x1="82" y1="260" x2="496" y2="260"/>
  <text class="label" x="74" y="264" text-anchor="end">P<tspan dy="3" font-size="9">w</tspan></text>
  <text class="sub" x="504" y="264">World Price</text>

  <line class="world-t" x1="82" y1="200" x2="496" y2="200"/>
  <text class="label" x="74" y="204" text-anchor="end">P<tspan dy="3" font-size="9">w</tspan><tspan dy="-3"> + t</tspan></text>
  <text class="sub" x="504" y="204">Price with Tariff</text>

  <!-- Tariff bracket t -->
  <line x1="458" y1="258" x2="458" y2="202" stroke="#111111" stroke-width="1.3" marker-start="url(#arr-t)" marker-end="url(#arr-t)"/>
  <text class="label" x="466" y="234">t</text>

  <!-- Supply & Demand curves -->
  <line class="curve" x1="90" y1="305" x2="390" y2="75"/>
  <text class="label" x="398" y="79">S (Domestic)</text>

  <line class="curve" x1="150" y1="75" x2="490" y2="315"/>
  <text class="label" x="498" y="317">D (Domestic)</text>

  <!-- Vertical drop guides -->
  <line class="guide" x1="149" y1="260" x2="149" y2="325"/>
  <line class="guide" x1="227" y1="260" x2="227" y2="325"/>
  <line class="guide" x1="327" y1="260" x2="327" y2="325"/>
  <line class="guide" x1="412" y1="260" x2="412" y2="325"/>

  <!-- Axes -->
  <line class="axis" x1="82" y1="325" x2="82" y2="55" marker-end="url(#arr-t)"/>
  <line class="axis" x1="82" y1="325" x2="528" y2="325" marker-end="url(#arr-t)"/>
  <text class="label" x="22" y="190" text-anchor="middle" transform="rotate(-90 22 190)">Price (P)</text>
  <text class="label" x="72" y="338">O</text>

  <!-- Quantity tick labels -->
  <text class="label" x="149" y="341" text-anchor="middle">Q₁</text>
  <text class="label" x="227" y="341" text-anchor="middle">Q₂</text>
  <text class="label" x="327" y="341" text-anchor="middle">Q₃</text>
  <text class="label" x="412" y="341" text-anchor="middle">Q₄</text>
  <text class="label" x="290" y="400" text-anchor="middle">Quantity (Q)</text>

  <!-- Brackets showing imports after vs before tariff -->
  <line x1="227" y1="352" x2="327" y2="352" stroke="#111111" stroke-width="1.5"/>
  <line x1="227" y1="348" x2="227" y2="356" stroke="#111111" stroke-width="1.5"/>
  <line x1="327" y1="348" x2="327" y2="356" stroke="#111111" stroke-width="1.5"/>
  <text class="sub" x="277" y="365" text-anchor="middle">Imports after tariff</text>

  <line x1="149" y1="373" x2="412" y2="373" stroke="#555555" stroke-width="1.2" stroke-dasharray="4 3"/>
  <line x1="149" y1="369" x2="149" y2="377" stroke="#555555" stroke-width="1.2"/>
  <line x1="412" y1="369" x2="412" y2="377" stroke="#555555" stroke-width="1.2"/>
  <text class="sub" x="280" y="385" text-anchor="middle">Imports before tariff (Q₄ − Q₁)</text>

  <!-- Right-side Legend Box (clear of all curve/price labels at x <= 592) -->
  <rect class="legend-box" x="626" y="72" width="226" height="252" rx="8"/>
  <text class="label" x="739" y="96" text-anchor="middle">Welfare Impact Summary</text>
  <line x1="642" y1="106" x2="836" y2="106" stroke="#111111" stroke-width="1"/>

  <text class="sub" x="642" y="128">Consumer Surplus Loss:</text>
  <text class="label" x="642" y="144">− (a + b + c + d)</text>

  <rect class="area-a" x="642" y="160" width="16" height="12"/>
  <text class="sub" x="664" y="170">a = Producer Gain (+a)</text>

  <rect class="area-c" x="642" y="186" width="16" height="12"/>
  <text class="sub" x="664" y="196">c = Tariff Revenue (+c)</text>

  <rect class="area-dwl" x="642" y="212" width="16" height="12"/>
  <text class="sub" x="664" y="222">b = Production Loss (−b)</text>

  <rect class="area-dwl" x="642" y="236" width="16" height="12"/>
  <text class="sub" x="664" y="246">d = Consumption Loss (−d)</text>

  <line x1="642" y1="264" x2="836" y2="264" stroke="#111111" stroke-width="1"/>
  <text class="label" x="739" y="284" text-anchor="middle">Net National Welfare Loss</text>
  <text class="label" x="739" y="304" text-anchor="middle">= − (b + d)  (DWL)</text>
</svg>
"""


def generate_comparative_advantage_svg() -> str:
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 410" width="100%" height="auto" role="img" aria-label="Comparative Advantage Linear Production Possibility Curves and Gains from Trade">
  <style>
    .bg { fill: #ffffff; stroke: #111111; stroke-width: 1.5; }
    .card { fill: #ffffff; stroke: #111111; stroke-width: 1.2; }
    .axis { fill: none; stroke: #111111; stroke-width: 2; stroke-linecap: round; }
    .ppc { fill: none; stroke: #111111; stroke-width: 2.8; stroke-linecap: round; }
    .guide { fill: none; stroke: #555555; stroke-width: 1.2; stroke-dasharray: 4 3; }
    .trade-line { fill: none; stroke: #111111; stroke-width: 1.7; stroke-dasharray: 6 3; }
    .dot-fill { fill: #111111; stroke: #ffffff; stroke-width: 1.8; }
    .dot-open { fill: #ffffff; stroke: #111111; stroke-width: 2; }
    .title { font-family: 'Manrope', system-ui, sans-serif; font-size: 13.5px; font-weight: 800; fill: #111111; }
    .label { font-family: 'Manrope', system-ui, sans-serif; font-size: 11px; font-weight: 700; fill: #111111; }
    .sub { font-family: 'Manrope', system-ui, sans-serif; font-size: 10px; font-weight: 600; fill: #333333; }
  </style>

  <defs>
    <marker id="arr-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#111111"/>
    </marker>
  </defs>

  <rect class="bg" x="1" y="1" width="798" height="408" rx="10"/>

  <!-- Panel (a): Country A -->
  <g transform="translate(26, 22)">
    <rect class="card" x="0" y="0" width="362" height="366" rx="8"/>
    <text class="title" x="181" y="25" text-anchor="middle">Country A — Comp. Advantage in Cloth</text>
    <text class="sub" x="181" y="40" text-anchor="middle">120 hrs: 2 hrs/Cloth, 4 hrs/Tea  (OC: 1C = 0.5T)</text>

    <line class="axis" x1="60" y1="298" x2="60" y2="58" marker-end="url(#arr-c)"/>
    <line class="axis" x1="60" y1="298" x2="334" y2="298" marker-end="url(#arr-c)"/>
    <text class="label" x="18" y="182" text-anchor="middle" transform="rotate(-90 18 182)">Tea (units)</text>
    <text class="label" x="196" y="330" text-anchor="middle">Cloth (units)</text>

    <!-- PPC -->
    <line class="ppc" x1="60" y1="88" x2="300" y2="298"/>
    <text class="sub" x="52" y="92" text-anchor="end">30</text>
    <text class="sub" x="300" y="313" text-anchor="middle">60</text>
    <text class="sub" x="50" y="312">O</text>

    <!-- Trade line from PA (40,10) to CA (32,18) -->
    <line class="trade-line" x1="220" y1="228" x2="188" y2="172"/>

    <!-- Autarky A0 (30, 15) -->
    <line class="guide" x1="60" y1="193" x2="180" y2="193"/>
    <line class="guide" x1="180" y1="193" x2="180" y2="298"/>
    <circle class="dot-open" cx="180" cy="193" r="4.8"/>
    <text class="label" x="166" y="205" text-anchor="end">A₀</text>
    <text class="sub" x="52" y="197" text-anchor="end">15</text>
    <text class="sub" x="180" y="313" text-anchor="middle">30</text>

    <!-- Produce PA (40, 10) -->
    <line class="guide" x1="60" y1="228" x2="220" y2="228"/>
    <line class="guide" x1="220" y1="228" x2="220" y2="298"/>
    <circle class="dot-open" cx="220" cy="228" r="4.8"/>
    <text class="label" x="230" y="226">P<tspan dy="3" font-size="8.5">A</tspan><tspan dy="-3"> (40, 10)</tspan></text>
    <text class="sub" x="52" y="232" text-anchor="end">10</text>
    <text class="sub" x="220" y="313" text-anchor="middle">40</text>

    <!-- Consume CA (32, 18) OUTSIDE PPC -->
    <line class="guide" x1="60" y1="172" x2="188" y2="172"/>
    <line class="guide" x1="188" y1="172" x2="188" y2="298"/>
    <circle class="dot-fill" cx="188" cy="172" r="5"/>
    <text class="label" x="197" y="168">C<tspan dy="3" font-size="8.5">A</tspan><tspan dy="-3"> (32, 18)</tspan></text>
    <text class="sub" x="52" y="175" text-anchor="end">18</text>

    <text class="sub" x="181" y="352" text-anchor="middle">Exports 8 Cloth, Imports 8 Tea → Gain: +2C, +3T</text>
  </g>

  <!-- Panel (b): Country B -->
  <g transform="translate(412, 22)">
    <rect class="card" x="0" y="0" width="362" height="366" rx="8"/>
    <text class="title" x="181" y="25" text-anchor="middle">Country B — Comp. Advantage in Tea</text>
    <text class="sub" x="181" y="40" text-anchor="middle">120 hrs: 10 hrs/Cloth, 5 hrs/Tea  (OC: 1T = 0.5C)</text>

    <line class="axis" x1="60" y1="298" x2="60" y2="58" marker-end="url(#arr-c)"/>
    <line class="axis" x1="60" y1="298" x2="334" y2="298" marker-end="url(#arr-c)"/>
    <text class="label" x="18" y="182" text-anchor="middle" transform="rotate(-90 18 182)">Tea (units)</text>
    <text class="label" x="196" y="330" text-anchor="middle">Cloth (units)</text>

    <!-- PPC -->
    <line class="ppc" x1="60" y1="106" x2="276" y2="298"/>
    <text class="sub" x="52" y="110" text-anchor="end">24</text>
    <text class="sub" x="276" y="313" text-anchor="middle">12</text>
    <text class="sub" x="50" y="312">O</text>

    <!-- Trade line from PB (0,24) to CB (8,16) -->
    <line class="trade-line" x1="60" y1="106" x2="204" y2="170"/>

    <!-- Autarky B0 (6, 12) -->
    <line class="guide" x1="60" y1="202" x2="168" y2="202"/>
    <line class="guide" x1="168" y1="202" x2="168" y2="298"/>
    <circle class="dot-open" cx="168" cy="202" r="4.8"/>
    <text class="label" x="155" y="216" text-anchor="end">B₀ (6, 12)</text>
    <text class="sub" x="52" y="206" text-anchor="end">12</text>
    <text class="sub" x="168" y="313" text-anchor="middle">6</text>

    <!-- Produce PB (0, 24) -->
    <circle class="dot-open" cx="60" cy="106" r="4.8"/>
    <text class="label" x="72" y="102">P<tspan dy="3" font-size="8.5">B</tspan><tspan dy="-3"> (0, 24)</tspan></text>

    <!-- Consume CB (8, 16) OUTSIDE PPC -->
    <line class="guide" x1="60" y1="170" x2="204" y2="170"/>
    <line class="guide" x1="204" y1="170" x2="204" y2="298"/>
    <circle class="dot-fill" cx="204" cy="170" r="5"/>
    <text class="label" x="214" y="167">C<tspan dy="3" font-size="8.5">B</tspan><tspan dy="-3"> (8, 16)</tspan></text>
    <text class="sub" x="52" y="174" text-anchor="end">16</text>
    <text class="sub" x="204" y="313" text-anchor="middle">8</text>

    <text class="sub" x="181" y="352" text-anchor="middle">Exports 8 Tea, Imports 8 Cloth → Gain: +2C, +4T</text>
  </g>
</svg>
"""


def main() -> None:
    files = {
        "class12-bop-structure-diagram-1.svg": generate_bop_structure_svg(),
        "class12-trade-deficit-remedies-diagram-1.svg": generate_trade_deficit_remedies_svg(),
        "class12-exchange-rate-diagram-1.svg": generate_exchange_rate_svg(),
        "class12-tariff-effect-diagram-1.svg": generate_tariff_effect_svg(),
        "class12-comparative-advantage-diagram-1.svg": generate_comparative_advantage_svg(),
    }
    for name, content in files.items():
        ET.fromstring(content)  # validate XML before writing
        out = OUTPUT_DIR / name
        out.write_text(content, encoding="utf-8")
        print(f"Generated & verified: {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
