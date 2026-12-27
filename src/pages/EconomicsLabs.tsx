import '../styles/labs.css'
import { useId, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import Seo from '../components/Seo'

type LabTab = 'elasticity' | 'costs' | 'monopoly' | 'numericals'
type ProblemKind = 'elasticity' | 'equilibrium' | 'multiplier' | 'breakeven'

type GeneratedProblem = {
  kind: ProblemKind
  label: string
  prompt: string
  unit: string
  answer: number
  tolerance: number
  steps: string
}

function makeProblem(kind: ProblemKind): GeneratedProblem {
  const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min

  if (kind === 'elasticity') {
    const p1 = rand(10, 40) * 5
    const deltaP = rand(1, 4) * 5
    const p2 = p1 + deltaP
    const q1 = rand(8, 20) * 10
    const q2 = Math.max(10, q1 - rand(1, 6) * 10)
    const ed = Math.abs(((q2 - q1) / q1) / ((p2 - p1) / p1))
    const rounded = Math.round(ed * 100) / 100
    return {
      kind,
      label: 'Price Elasticity of Demand',
      prompt: `When the price of a good rises from Rs. ${p1} to Rs. ${p2}, quantity demanded falls from ${q1} units to ${q2} units. Calculate the point price elasticity of demand |Ed| (round to 2 decimal places).`,
      unit: '|Ed|',
      answer: rounded,
      tolerance: 0.05,
      steps:
        `ΔQ = ${q2} − ${q1} = ${q2 - q1}\n` +
        `ΔP = ${p2} − ${p1} = ${p2 - p1}\n` +
        `Ed = (ΔQ / ΔP) × (P₁ / Q₁) = (${q2 - q1} / ${p2 - p1}) × (${p1} / ${q1})\n` +
        `|Ed| = ${rounded.toFixed(2)} (${rounded > 1 ? 'Elastic' : rounded < 1 ? 'Inelastic' : 'Unitary Elastic'})`,
    }
  }

  if (kind === 'equilibrium') {
    const b = rand(2, 5)
    const d = rand(2, 5)
    const pStar = rand(8, 25)
    const qStar = rand(20, 60)
    const a = qStar + b * pStar
    const c = qStar - d * pStar
    const formattedC = c >= 0 ? `${c}` : `−${Math.abs(c)}`
    return {
      kind,
      label: 'Market Equilibrium Price',
      prompt: `Given demand Qd = ${a} − ${b}P and supply Qs = ${formattedC} + ${d}P, find the equilibrium price P*.`,
      unit: 'Rs.',
      answer: pStar,
      tolerance: 0.05,
      steps:
        `At equilibrium, Qd = Qs:\n` +
        `${a} − ${b}P = ${c} + ${d}P\n` +
        `${a} − (${c}) = (${b} + ${d})P\n` +
        `${a - c} = ${b + d}P  ⇒  P* = ${pStar} (and Q* = ${qStar} units)`,
    }
  }

  if (kind === 'multiplier') {
    const mpcTenths = [0.5, 0.6, 0.75, 0.8, 0.9]
    const mpc = mpcTenths[rand(0, mpcTenths.length - 1)]
    const deltaI = rand(2, 10) * 10
    const k = Math.round((1 / (1 - mpc)) * 100) / 100
    const deltaY = Math.round(k * deltaI * 100) / 100
    return {
      kind,
      label: 'Keynesian Investment Multiplier',
      prompt: `If the marginal propensity to consume (MPC) is ${mpc} and autonomous investment increases by Rs. ${deltaI} crore, calculate the total change in national income (ΔY) in Rs. crore.`,
      unit: 'Rs. crore',
      answer: deltaY,
      tolerance: 0.5,
      steps:
        `Multiplier k = 1 / (1 − MPC) = 1 / (1 − ${mpc}) = ${k}\n` +
        `ΔY = k × ΔI = ${k} × ${deltaI} = Rs. ${deltaY} crore`,
    }
  }

  // breakeven
  const price = rand(5, 15) * 10
  const vc = price - rand(2, 5) * 10
  const qBe = rand(10, 40) * 5
  const fc = (price - vc) * qBe
  return {
    kind: 'breakeven',
    label: 'Break-Even Output',
    prompt: `A firm has total fixed cost (TFC) = Rs. ${fc}, selling price (P) = Rs. ${price} per unit, and average variable cost (AVC) = Rs. ${vc} per unit. Find the break-even quantity (Q).`,
    unit: 'units',
    answer: qBe,
    tolerance: 0.5,
    steps:
      `Contribution margin per unit = P − AVC = ${price} − ${vc} = Rs. ${price - vc}\n` +
      `Break-even Q = TFC / (P − AVC) = ${fc} / ${price - vc} = ${qBe} units`,
  }
}

function ElasticityLab() {
  const [price, setPrice] = useState(50)
  const gridId = useId()
  // Demand: P = 100 - Q  (Q = 100 - P)
  const maxP = 100
  const maxQ = 100
  const q = maxQ - price
  const tr = price * q
  const ed = q === 0 ? Infinity : price / q
  const zone = ed > 1.05 ? 'Elastic' : ed < 0.95 ? 'Inelastic' : 'Unitary Elastic'

  // SVG coords
  const px = (val: number) => 48 + (val / maxQ) * 320
  const py = (val: number) => 235 - (val / maxP) * 195

  return (
    <div className="lab-card">
      <div>
        <div className="lab-canvas-wrap">
          <svg viewBox="0 0 400 270" className="lab-svg" role="img" aria-label={`Elasticity graph at price ${price} and quantity ${q}`}>
            <defs>
              <pattern id={gridId} width="32" height="26" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 26" fill="none" stroke="var(--ink-faint)" strokeWidth="0.4" strokeOpacity="0.3" />
              </pattern>
            </defs>
            <rect x="48" y="40" width="320" height="195" fill={`url(#${gridId})`} />
            {/* Revenue Rectangle */}
            <rect
              x={px(0)}
              y={py(price)}
              width={Math.max(0, px(q) - px(0))}
              height={Math.max(0, py(0) - py(price))}
              fill="var(--teal)"
              fillOpacity="0.18"
              stroke="var(--teal)"
              strokeDasharray="4 3"
              strokeWidth="1.2"
            />
            {/* Axes */}
            <line x1="48" y1="30" x2="48" y2="235" stroke="var(--ink-faint)" strokeWidth="1.5" />
            <line x1="48" y1="235" x2="376" y2="235" stroke="var(--ink-faint)" strokeWidth="1.5" />
            {/* Demand line P = 100 - Q */}
            <line x1={px(0)} y1={py(100)} x2={px(100)} y2={py(0)} stroke="var(--teal)" strokeWidth="2.8" />
            {/* Midpoint dot */}
            <circle cx={px(50)} cy={py(50)} r="3.5" fill="var(--gold)" />
            <text x={px(50) + 10} y={py(50) - 10} className="lab-axis-label" fontWeight="600">|Ed|=1</text>
            {/* Active point */}
            <circle cx={px(q)} cy={py(price)} r="6" fill="var(--teal-deep)" stroke="#fff" strokeWidth="2" />
            <text
              x={q >= 22 && price >= 18 ? 48 + (px(q) - 48) / 2 : Math.min(296, px(q) + 10)}
              y={q >= 22 && price >= 18 ? py(price) + (235 - py(price)) / 2 + 4 : Math.max(54, py(price) - 12)}
              textAnchor={q >= 22 && price >= 18 ? 'middle' : 'start'}
              className="lab-axis-label"
              fontWeight="700"
            >
              TR = {tr}
            </text>
            <text x="12" y="42" className="lab-axis-label">100</text>
            <text x="12" y="238" className="lab-axis-label">0</text>
            <text x="352" y="253" className="lab-axis-label">100 Q</text>
            <text x="54" y="26" className="lab-axis-label" fontWeight="700">Price (P) · Demand: P = 100 − Q</text>
          </svg>
        </div>
        <div className="lab-legend">
          <span><span className="lab-legend__dot" style={{ background: 'var(--teal)' }} />Demand &amp; TR Rectangle</span>
          <span><span className="lab-legend__dot" style={{ background: 'var(--gold)' }} />Midpoint (|Ed| = 1)</span>
        </div>
      </div>

      <div className="lab-controls">
        <h2>Elasticity &amp; Total Revenue</h2>
        <p className="lab-desc">
          Move along a straight-line demand curve to see how point elasticity <code>|Ed|</code> and total revenue (<code>P × Q</code>) change together.
        </p>

        <div className="lab-slider-group">
          <div className="lab-slider-label">
            <span>Market Price (P)</span>
            <span>Rs. {price}</span>
          </div>
          <input
            type="range"
            min={5}
            max={95}
            step={1}
            value={price}
            aria-label="Adjust market price"
            onChange={(e) => setPrice(Number(e.target.value))}
          />
        </div>

        <div className="lab-kpi-grid">
          <div className="lab-kpi lab-kpi--teal">
            <span className="lab-kpi__label">Quantity (Q)</span>
            <strong>{q}</strong>
          </div>
          <div className="lab-kpi lab-kpi--gold">
            <span className="lab-kpi__label">|Ed| Point</span>
            <strong>{Number.isFinite(ed) ? ed.toFixed(2) : '∞'}</strong>
          </div>
          <div className="lab-kpi">
            <span className="lab-kpi__label">Total Revenue</span>
            <strong>Rs. {tr}</strong>
          </div>
          <div className="lab-kpi">
            <span className="lab-kpi__label">Zone</span>
            <strong>{zone}</strong>
          </div>
        </div>

        <div className="lab-insight">
          {ed > 1.05
            ? 'In the elastic region (|Ed| > 1): lowering price increases total revenue because quantity expands faster than price falls.'
            : ed < 0.95
              ? 'In the inelastic region (|Ed| < 1): raising price increases total revenue because buyers are less sensitive to price.'
              : 'At the midpoint (|Ed| = 1): total revenue reaches its maximum (Rs. 2,500) where MR = 0.'}
        </div>
      </div>
    </div>
  )
}

function CostCurveLab() {
  const [fixedCost, setFixedCost] = useState(40)
  const [qty, setQty] = useState(6)
  const gridId = useId()

  // TC(Q) = FC + 12Q - 1.5Q^2 + 0.12Q^3  (classic U-shaped AC, AVC, MC)
  const calc = (q: number) => {
    const tvc = 12 * q - 1.5 * q * q + 0.12 * q * q * q
    const tc = fixedCost + tvc
    const mc = 12 - 3 * q + 0.36 * q * q
    const avc = q > 0 ? tvc / q : 12
    const ac = q > 0 ? tc / q : fixedCost
    const afc = q > 0 ? fixedCost / q : fixedCost
    return { tc, tvc, mc, avc, ac, afc }
  }

  const maxQ = 14
  const maxC = 40
  const px = (q: number) => 46 + (q / maxQ) * 330
  const py = (c: number) => 235 - (Math.min(maxC, Math.max(0, c)) / maxC) * 195

  const buildPath = (fn: (q: number) => number, startQ = 1) => {
    const pts: string[] = []
    for (let q = startQ; q <= maxQ; q += 0.25) {
      const val = fn(q)
      if (val >= 0 && val <= maxC + 4) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${px(q).toFixed(1)},${py(val).toFixed(1)}`)
      }
    }
    return pts.join(' ')
  }

  const mcPath = useMemo(() => buildPath((q) => calc(q).mc, 0), [fixedCost])
  const avcPath = useMemo(() => buildPath((q) => calc(q).avc, 0.5), [fixedCost])
  const acPath = useMemo(() => buildPath((q) => calc(q).ac, 1.5), [fixedCost])
  const cur = calc(qty)

  return (
    <div className="lab-card">
      <div>
        <div className="lab-canvas-wrap">
          <svg viewBox="0 0 400 270" className="lab-svg" role="img" aria-label={`Short-run cost curves at output ${qty} and fixed cost ${fixedCost}`}>
            <defs>
              <pattern id={gridId} width="33" height="26" patternUnits="userSpaceOnUse">
                <path d="M 33 0 L 0 0 0 26" fill="none" stroke="var(--ink-faint)" strokeWidth="0.4" strokeOpacity="0.3" />
              </pattern>
            </defs>
            <rect x="46" y="40" width="330" height="195" fill={`url(#${gridId})`} />
            <line x1="46" y1="30" x2="46" y2="235" stroke="var(--ink-faint)" strokeWidth="1.5" />
            <line x1="46" y1="235" x2="380" y2="235" stroke="var(--ink-faint)" strokeWidth="1.5" />

            {/* Vertical guide line at selected Q */}
            <line x1={px(qty)} y1="40" x2={px(qty)} y2="235" stroke="var(--ink-faint)" strokeDasharray="4 3" strokeWidth="1" />

            <path d={acPath} fill="none" stroke="var(--ink)" strokeWidth="2.4" />
            <path d={avcPath} fill="none" stroke="var(--gold)" strokeWidth="2.3" />
            <path d={mcPath} fill="none" stroke="var(--teal)" strokeWidth="2.6" />

            <circle cx={px(qty)} cy={py(cur.mc)} r="4.5" fill="var(--teal)" stroke="#fff" strokeWidth="1.5" />
            <circle cx={px(qty)} cy={py(cur.avc)} r="4.5" fill="var(--gold)" stroke="#fff" strokeWidth="1.5" />
            {cur.ac <= maxC && (
              <circle cx={px(qty)} cy={py(cur.ac)} r="4.5" fill="var(--ink)" stroke="#fff" strokeWidth="1.5" />
            )}

            <text x="12" y="43" className="lab-axis-label">40</text>
            <text x="12" y="140" className="lab-axis-label">20</text>
            <text x="20" y="238" className="lab-axis-label">0</text>
            <text x="348" y="253" className="lab-axis-label">14 Q</text>
            <text x="52" y="26" className="lab-axis-label" fontWeight="700">Cost per unit (Rs.) · MC cuts AC &amp; AVC at minimum</text>
          </svg>
        </div>
        <div className="lab-legend">
          <span><span className="lab-legend__dot" style={{ background: 'var(--teal)' }} />MC (Marginal)</span>
          <span><span className="lab-legend__dot" style={{ background: 'var(--ink)' }} />AC (Average Total)</span>
          <span><span className="lab-legend__dot" style={{ background: 'var(--gold)' }} />AVC (Average Variable)</span>
        </div>
      </div>

      <div className="lab-controls">
        <h2>Short-Run Cost Curves</h2>
        <p className="lab-desc">
          Adjust fixed cost (TFC) and output (Q). Notice how changing TFC shifts <strong>AC</strong> up/down without moving <strong>MC</strong> or <strong>AVC</strong>.
        </p>

        <div className="lab-slider-group">
          <div className="lab-slider-label">
            <span>Output Quantity (Q)</span>
            <span>{qty} units</span>
          </div>
          <input type="range" min={1} max={14} step={0.5} value={qty} onChange={(e) => setQty(Number(e.target.value))} aria-label="Adjust output quantity" />
        </div>

        <div className="lab-slider-group">
          <div className="lab-slider-label">
            <span>Total Fixed Cost (TFC)</span>
            <span>Rs. {fixedCost}</span>
          </div>
          <input type="range" min={10} max={100} step={5} value={fixedCost} onChange={(e) => setFixedCost(Number(e.target.value))} aria-label="Adjust fixed cost" />
        </div>

        <div className="lab-kpi-grid">
          <div className="lab-kpi lab-kpi--teal">
            <span className="lab-kpi__label">MC</span>
            <strong>{cur.mc.toFixed(2)}</strong>
          </div>
          <div className="lab-kpi">
            <span className="lab-kpi__label">AC (ATC)</span>
            <strong>{cur.ac.toFixed(2)}</strong>
          </div>
          <div className="lab-kpi lab-kpi--gold">
            <span className="lab-kpi__label">AVC</span>
            <strong>{cur.avc.toFixed(2)}</strong>
          </div>
          <div className="lab-kpi">
            <span className="lab-kpi__label">AFC</span>
            <strong>{cur.afc.toFixed(2)}</strong>
          </div>
        </div>

        <div className="lab-insight">
          {cur.mc < cur.ac
            ? 'Because MC < AC, producing one more unit pulls Average Cost downward.'
            : cur.mc > cur.ac
              ? 'Because MC > AC, producing one more unit pulls Average Cost upward.'
              : 'MC = AC: Average Cost is at its exact minimum point!'}
        </div>
      </div>
    </div>
  )
}

function MonopolyLab() {
  const [mc, setMc] = useState(20)
  const [view, setView] = useState<'both' | 'monopoly' | 'competitive'>('both')
  const gridId = useId()

  // Demand: P = 100 - Q ; MR = 100 - 2Q
  const a = 100
  const qComp = a - mc
  const pComp = mc
  const qMono = (a - mc) / 2
  const pMono = a - qMono

  const csMono = 0.5 * (a - pMono) * qMono
  const psMono = (pMono - mc) * qMono
  const dwl = 0.5 * (pMono - mc) * (qComp - qMono)
  const csComp = 0.5 * (a - pComp) * qComp

  const px = (q: number) => 46 + (q / 100) * 330
  const py = (p: number) => 235 - (p / 100) * 195

  return (
    <div className="lab-card">
      <div>
        <div className="lab-canvas-wrap">
          <svg viewBox="0 0 400 270" className="lab-svg" role="img" aria-label={`Monopoly vs Perfect Competition at marginal cost ${mc}`}>
            <defs>
              <pattern id={gridId} width="33" height="26" patternUnits="userSpaceOnUse">
                <path d="M 33 0 L 0 0 0 26" fill="none" stroke="var(--ink-faint)" strokeWidth="0.4" strokeOpacity="0.3" />
              </pattern>
            </defs>
            <rect x="46" y="40" width="330" height="195" fill={`url(#${gridId})`} />

            {/* Shaded areas */}
            {view === 'competitive' ? (
              <polygon
                points={`${px(0)},${py(a)} ${px(qComp)},${py(pComp)} ${px(0)},${py(pComp)}`}
                fill="var(--teal)"
                fillOpacity="0.2"
              />
            ) : (
              <>
                <polygon
                  points={`${px(0)},${py(a)} ${px(qMono)},${py(pMono)} ${px(0)},${py(pMono)}`}
                  fill="var(--teal)"
                  fillOpacity="0.22"
                />
                <rect
                  x={px(0)}
                  y={py(pMono)}
                  width={Math.max(0, px(qMono) - px(0))}
                  height={Math.max(0, py(mc) - py(pMono))}
                  fill="var(--gold)"
                  fillOpacity="0.25"
                />
                <polygon
                  points={`${px(qMono)},${py(pMono)} ${px(qComp)},${py(mc)} ${px(qMono)},${py(mc)}`}
                  fill="var(--red)"
                  fillOpacity="0.3"
                />
              </>
            )}

            <line x1="46" y1="30" x2="46" y2="235" stroke="var(--ink-faint)" strokeWidth="1.5" />
            <line x1="46" y1="235" x2="380" y2="235" stroke="var(--ink-faint)" strokeWidth="1.5" />

            {/* Demand, MR, MC */}
            <line x1={px(0)} y1={py(a)} x2={px(100)} y2={py(0)} stroke="var(--ink)" strokeWidth="2.4" />
            {view !== 'competitive' && (
              <line x1={px(0)} y1={py(a)} x2={px(50)} y2={py(0)} stroke="var(--gold)" strokeWidth="2" strokeDasharray="5 4" />
            )}
            <line x1={px(0)} y1={py(mc)} x2={px(100)} y2={py(mc)} stroke="var(--teal)" strokeWidth="2.5" />

            {/* Dots */}
            {view !== 'monopoly' && (
              <circle cx={px(qComp)} cy={py(pComp)} r="5" fill="var(--teal-deep)" stroke="#fff" strokeWidth="1.5" />
            )}
            {view !== 'competitive' && (
              <>
                <line x1={px(qMono)} y1={py(pMono)} x2={px(qMono)} y2={py(0)} stroke="var(--ink-faint)" strokeDasharray="3 3" strokeWidth="1" />
                <circle cx={px(qMono)} cy={py(pMono)} r="5.5" fill="var(--red)" stroke="#fff" strokeWidth="1.5" />
              </>
            )}

            <text x="12" y="43" className="lab-axis-label">100</text>
            <text x="18" y="238" className="lab-axis-label">0</text>
            <text x="348" y="253" className="lab-axis-label">100 Q</text>
            <text x="52" y="26" className="lab-axis-label" fontWeight="700">Demand: P = 100 − Q · MR = 100 − 2Q</text>
          </svg>
        </div>
        <div className="lab-legend">
          <span><span className="lab-legend__dot" style={{ background: 'var(--teal)' }} />Consumer Surplus</span>
          <span><span className="lab-legend__dot" style={{ background: 'var(--gold)' }} />Monopoly Profit</span>
          <span><span className="lab-legend__dot" style={{ background: 'var(--red)' }} />Deadweight Loss</span>
        </div>
      </div>

      <div className="lab-controls">
        <h2>Monopoly vs. Perfect Competition</h2>
        <div className="lab-toggle-row" role="group" aria-label="View mode">
          {(['both', 'monopoly', 'competitive'] as const).map((m) => (
            <button
              key={m}
              type="button"
              className={`lab-pill-btn ${view === m ? 'is-active' : ''}`}
              onClick={() => setView(m)}
            >
              {m === 'both' ? 'Compare' : m === 'monopoly' ? 'Monopoly' : 'Competitive'}
            </button>
          ))}
        </div>

        <div className="lab-slider-group">
          <div className="lab-slider-label">
            <span>Constant Marginal Cost (MC)</span>
            <span>Rs. {mc}</span>
          </div>
          <input type="range" min={10} max={70} step={5} value={mc} onChange={(e) => setMc(Number(e.target.value))} aria-label="Adjust marginal cost" />
        </div>

        <div className="lab-kpi-grid">
          <div className="lab-kpi lab-kpi--teal">
            <span className="lab-kpi__label">Competitive (P*, Q*)</span>
            <strong>{pComp}, {qComp}</strong>
          </div>
          <div className="lab-kpi lab-kpi--red">
            <span className="lab-kpi__label">Monopoly (P*, Q*)</span>
            <strong>{pMono}, {qMono}</strong>
          </div>
          <div className="lab-kpi lab-kpi--gold">
            <span className="lab-kpi__label">Monopoly Profit</span>
            <strong>{Math.round(psMono)}</strong>
          </div>
          <div className="lab-kpi lab-kpi--red">
            <span className="lab-kpi__label">Deadweight Loss</span>
            <strong>{Math.round(dwl)}</strong>
          </div>
        </div>

        <div className="lab-insight">
          Monopoly restricts output from <strong>{qComp}</strong> to <strong>{qMono}</strong> and raises price from <strong>Rs. {pComp}</strong> to <strong>Rs. {pMono}</strong>.
          Consumer surplus falls from <strong>{Math.round(csComp)}</strong> to <strong>{Math.round(csMono)}</strong>, creating <strong>{Math.round(dwl)}</strong> in deadweight loss.
        </div>
      </div>
    </div>
  )
}

function NumericalGeneratorLab() {
  const [kind, setKind] = useState<ProblemKind>('elasticity')
  const [problem, setProblem] = useState<GeneratedProblem>(() => makeProblem('elasticity'))
  const [input, setInput] = useState('')
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [showSteps, setShowSteps] = useState(false)

  const newProblem = (nextKind = kind) => {
    setKind(nextKind)
    setProblem(makeProblem(nextKind))
    setInput('')
    setStatus('idle')
    setShowSteps(false)
  }

  const handleCheck = (e: FormEvent) => {
    e.preventDefault()
    const val = Number.parseFloat(input)
    if (!Number.isFinite(val)) return
    setStatus(Math.abs(val - problem.answer) <= problem.tolerance ? 'correct' : 'wrong')
  }

  return (
    <div className="lab-card lab-card--single">
      <div className="lab-controls">
        <h2>Step-by-Step Numerical Generator</h2>
        <p className="lab-desc">
          Practice unlimited NEB Class 11/12 and Bachelor’s numerical problems offline with instant checking and full worked solutions.
        </p>

        <div className="lab-toggle-row" role="group" aria-label="Choose problem type">
          {([
            ['elasticity', 'Price Elasticity'],
            ['equilibrium', 'Equilibrium'],
            ['multiplier', 'Multiplier'],
            ['breakeven', 'Break-Even'],
          ] as Array<[ProblemKind, string]>).map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={`lab-pill-btn ${kind === k ? 'is-active' : ''}`}
              onClick={() => newProblem(k)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="lab-problem-box">
          <span className="eyebrow">{problem.label}</span>
          <p className="lab-problem-prompt">{problem.prompt}</p>

          <form onSubmit={handleCheck} className="lab-problem-form">
            <input
              type="number"
              step="any"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Answer (${problem.unit})`}
              aria-label={`Your answer in ${problem.unit}`}
              required
            />
            <button type="submit" className="lab-btn-primary">Check Answer</button>
            <button type="button" className="lab-btn-secondary" onClick={() => setShowSteps((s) => !s)}>
              {showSteps ? 'Hide Steps' : 'Show Steps'}
            </button>
            <button type="button" className="lab-btn-secondary" onClick={() => newProblem(kind)}>
              New Problem ↻
            </button>
          </form>

          {status === 'correct' && (
            <div className="lab-feedback lab-feedback--ok" role="status">
              Correct! Exact answer: {problem.answer} {problem.unit}.
            </div>
          )}
          {status === 'wrong' && (
            <div className="lab-feedback lab-feedback--err" role="alert">
              Not quite. Check your formula or click &ldquo;Show Steps&rdquo; to see the full derivation.
            </div>
          )}

          {showSteps && (
            <div className="lab-solution">{problem.steps}</div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function EconomicsLabs() {
  const [tab, setTab] = useState<LabTab>('elasticity')

  return (
    <div className="labs-page">
      <Seo
        title="Interactive Economics Labs & Numericals — Prem Pokhrel ECON"
        description="Explore interactive elasticity, cost curves, monopoly deadweight loss graphs, and unlimited step-by-step economics numerical problems."
      />

      <header className="labs-header">
        <span className="eyebrow">Interactive Learning Studio</span>
        <h1>Economics Graph Labs &amp; Numericals</h1>
        <p>
          Move sliders, inspect shaded welfare triangles, and generate unlimited worked numericals — all running 100% offline in your browser.
        </p>
      </header>

      <div className="labs-tabs" role="tablist" aria-label="Interactive economics labs">
        {([
          ['elasticity', 'Elasticity Explorer'],
          ['costs', 'Cost Curves (MC/AC)'],
          ['monopoly', 'Monopoly vs. Competition'],
          ['numericals', 'Numerical Generator'],
        ] as Array<[LabTab, string]>).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={`labs-tab ${tab === key ? 'is-active' : ''}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'elasticity' && <ElasticityLab />}
      {tab === 'costs' && <CostCurveLab />}
      {tab === 'monopoly' && <MonopolyLab />}
      {tab === 'numericals' && <NumericalGeneratorLab />}

      <p style={{ fontSize: '0.88rem', color: 'var(--ink-soft)' }}>
        Looking for a printable formula summary? Open the{' '}
        <Link to="/formulas" style={{ color: 'var(--teal-deep)', fontWeight: 700, textDecoration: 'underline' }}>
          Formula Cheat-Sheet Builder →
        </Link>
      </p>
    </div>
  )
}
