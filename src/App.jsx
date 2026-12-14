import { useState, useRef, useEffect } from 'react'
import './App.css'
import dancingGif from './assets/dancing.gif'
import { fitHeadline } from './fitHeadline.js'

const PRESETS = [375, 768, 1024, 1280, 1440, 1920]

/** Largest preset ≤ width (mobile-first). */
function resolveBreakpoint(width, presets = PRESETS) {
  let match = presets[0]
  for (const bp of presets) {
    if (width >= bp) match = bp
  }
  return match
}

function makeBpHeights(defaults) {
  if (typeof defaults === 'number') {
    return Object.fromEntries(PRESETS.map(bp => [bp, defaults]))
  }
  return Object.fromEntries(PRESETS.map(bp => [bp, defaults[bp] ?? defaults[PRESETS[0]]]))
}

function Eyebrow({ text }) {
  if (!text) return null
  return <div className="eyebrow">{text}</div>
}

function FittedHeadline({
  text,
  className,
  maxHeight,
  lineHeight = 1.2,
  letterSpacingEm = -0.02,
  fallback = 'Headline goes here',
  onFit,
}) {
  const ref = useRef(null)
  const [fontSize, setFontSize] = useState(Math.floor(maxHeight / lineHeight))
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const obs = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width)
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false
    async function run() {
      await document.fonts.ready
      if (cancelled || width <= 0) return
      const result = fitHeadline(text || fallback, width, {
        lineHeight,
        maxHeight,
        letterSpacingEm,
      })
      if (cancelled) return
      setFontSize(result.fontSize)
      onFit?.(result)
    }
    run()
    return () => { cancelled = true }
  }, [text, width, maxHeight, lineHeight, letterSpacingEm, fallback, onFit])

  return (
    <h2
      ref={ref}
      className={className}
      style={{
        fontSize,
        lineHeight,
        letterSpacing: `${letterSpacingEm}em`,
        maxHeight,
      }}
    >
      {text || fallback}
    </h2>
  )
}

function AccountActionsBar({ headline, tileLabels, tileCount }) {
  const ventureName = tileLabels[0] || 'Venture Name'
  const initial = ventureName[0].toUpperCase()
  return (
    <div className="actions-bar">
      <div className="actions-bar__lockup">
        {headline && <span className="actions-bar__heading">{headline}</span>}
      </div>
      <div className="actions-bar__tiles-wrap">
        <div className="actions-bar__tiles">
          <div className="action-tile action-tile--venture">
            <div className="action-tile__avatar">{initial}</div>
            <span className="action-tile__label">{ventureName}</span>
            <span className="action-tile__chev">›</span>
          </div>
          {tileLabels.slice(1, tileCount).map((label, i) => (
            <div key={i} className="action-tile">
              <div className="action-tile__icon" />
              <span className="action-tile__label">{label}</span>
              <span className="action-tile__chev">›</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ActionMarqueeCard({ eyebrow, headline, body, cta, maxHeight, onFit }) {
  return (
    <div className="card marquee-card">
      <div className="marquee-card__text">
        <Eyebrow text={eyebrow} />
        <FittedHeadline
          className="headline"
          text={headline}
          maxHeight={maxHeight}
          lineHeight={1.2}
          letterSpacingEm={-0.02}
          onFit={onFit}
        />
        {body && <p className="body-copy">{body}</p>}
        <button className="btn btn--dark">{cta || 'Get Started'}</button>
      </div>
      <div className="marquee-card__media" aria-hidden="true" />
    </div>
  )
}

function FlexPlacement({ eyebrow, headline, cta1, cta2, maxHeight, onFit }) {
  return (
    <div className="flex-placement">
      <div className="flex-placement__content">
        <Eyebrow text={eyebrow} />
        <FittedHeadline
          className="headline headline--flex"
          text={headline}
          maxHeight={maxHeight}
          lineHeight={1.3}
          letterSpacingEm={-0.01}
          onFit={onFit}
        />
        <div className="flex-placement__btns">
          <button className="btn btn--dark btn--small">{cta1 || 'Get Started'}</button>
          {cta2 && <button className="btn btn--outline btn--small">{cta2}</button>}
        </div>
      </div>
      <div className="flex-placement__icon" aria-hidden="true" />
    </div>
  )
}

function Field({ label, value, onChange, multiline, rows = 3 }) {
  const chars = value.length
  const words = value.trim() === '' ? 0 : value.trim().split(/\s+/).length
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {multiline
        ? <textarea className="field__ctrl" value={value} onChange={e => onChange(e.target.value)} rows={rows} />
        : <input className="field__ctrl" value={value} onChange={e => onChange(e.target.value)} />
      }
      <div className="field__counts">
        <span className="field__word-count">{words}w</span>
        <span className="field__char-count">{chars} chars</span>
      </div>
    </label>
  )
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <select className="field__ctrl field__ctrl--select" value={value} onChange={e => onChange(Number(e.target.value))}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  )
}

function BreakpointHeightField({ label, values, onChange, activeBp, min, max, hint }) {
  const activeValue = values[activeBp]
  return (
    <div className="field">
      <span className="field__label field__label--row">
        {label}
        <span className="field__value">{activeValue}px · {activeBp}</span>
      </span>
      <div className="bp-heights">
        {PRESETS.map(bp => (
          <label
            key={bp}
            className={`bp-height${bp === activeBp ? ' bp-height--active' : ''}`}
            title={`${bp}px viewport`}
          >
            <span className="bp-height__bp">{bp}</span>
            <input
              className="bp-height__input"
              type="number"
              min={min}
              max={max}
              value={values[bp]}
              onChange={e => {
                const n = parseInt(e.target.value, 10)
                onChange(bp, Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : values[bp])
              }}
            />
          </label>
        ))}
      </div>
      <input
        className="field__slider"
        type="range"
        min={min}
        max={max}
        step={1}
        value={activeValue}
        onChange={e => onChange(activeBp, Number(e.target.value))}
        aria-label={`${label} at ${activeBp}px`}
      />
      {hint ? <span className="field__hint">{hint}</span> : null}
    </div>
  )
}

function fitHint(fit) {
  if (!fit) return 'Measuring wrap height with pretext…'
  return `${fit.lineCount} line${fit.lineCount === 1 ? '' : 's'} · ${fit.height}px tall · ${fit.fontSize}px`
}

function formatBpMap(values) {
  return PRESETS.map(bp => `  ${bp}: ${values[bp]},`).join('\n')
}

function buildDevSnippet({ mainHl, mainHlMaxH, flexHl, flexHlMaxH, mainHlFit, flexHlFit, activeBp }) {
  const mainFitNote = mainHlFit
    ? `${mainHlFit.lineCount} lines · ${mainHlFit.height}px · ${mainHlFit.fontSize}px @ ${activeBp}`
    : 'n/a'
  const flexFitNote = flexHlFit
    ? `${flexHlFit.lineCount} lines · ${flexHlFit.height}px · ${flexHlFit.fontSize}px @ ${activeBp}`
    : 'n/a'

  return `/**
 * ReCore headline max-height tokens + @chenglou/pretext fit helper
 * Generated from the ReCore Emulation Tool
 *
 * ActionMarqueeCard sample: "${mainHl.replace(/"/g, '\\"')}"
 *   live @ ${activeBp}px → ${mainFitNote}
 * FlexPlacement sample: "${flexHl.replace(/"/g, '\\"')}"
 *   live @ ${activeBp}px → ${flexFitNote}
 *
 * Max height is the overall wrapped headline block (2–3 lines, etc.).
 * Font size grows/shrinks so layout height stays within the budget.
 */

import { prepare, layout } from '@chenglou/pretext'

export const HEADLINE_MAX_HEIGHT = {
  ActionMarqueeCard: {
${formatBpMap(mainHlMaxH)}
  },
  FlexPlacement: {
${formatBpMap(flexHlMaxH)}
  },
}

/** Largest preset ≤ width (mobile-first). */
export function resolveBreakpoint(width, presets = [375, 768, 1024, 1280, 1440, 1920]) {
  let match = presets[0]
  for (const bp of presets) {
    if (width >= bp) match = bp
  }
  return match
}

export function headlineMaxHeight(component, width) {
  const table = HEADLINE_MAX_HEIGHT[component]
  return table[resolveBreakpoint(width)]
}

/**
 * Largest font size where overall wrapped height fits maxHeight.
 */
export function fitHeadlineFontSize(text, containerWidth, maxHeight, {
  lineHeight = 1.2,
  minFontSize = 12,
  letterSpacingEm = -0.02,
} = {}) {
  const trimmed = (text || '').trim()
  if (!trimmed || containerWidth <= 0 || maxHeight <= 0) return minFontSize

  const maxFontSize = Math.max(minFontSize, Math.floor(maxHeight / lineHeight))
  let lo = minFontSize
  let hi = maxFontSize
  let best = minFontSize

  while (hi - lo > 0.5) {
    const mid = (lo + hi) / 2
    const font = \`700 \${mid}px "GD Sherpa", "Helvetica Neue", Arial, sans-serif\`
    const letterSpacing = letterSpacingEm ? mid * letterSpacingEm : undefined
    const prepared = prepare(trimmed, font, letterSpacing ? { letterSpacing } : undefined)
    const { height } = layout(prepared, containerWidth, mid * lineHeight)
    if (height <= maxHeight + 0.5) {
      best = mid
      lo = mid
    } else {
      hi = mid
    }
  }

  return Math.floor(best)
}

// Example — ActionMarqueeCard (line-height 1.2)
// const maxH = headlineMaxHeight('ActionMarqueeCard', window.innerWidth)
// const px = fitHeadlineFontSize(headlineText, el.clientWidth, maxH, { lineHeight: 1.2, letterSpacingEm: -0.02 })
// el.style.fontSize = px + 'px'
// el.style.maxHeight = maxH + 'px'
//
// FlexPlacement uses lineHeight: 1.3, letterSpacingEm: -0.01
`
}

function DevSharePanel({ snippet }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Fallback for blocked clipboard
      const ta = document.createElement('textarea')
      ta.value = snippet
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }
  }

  return (
    <div className="panel__group panel__group--share">
      <div className="panel__group-label">Share with devs</div>
      <p className="share__blurb">
        Per-breakpoint max heights + pretext fit helper. Paste into a PR or ticket.
      </p>
      <pre className="share__preview">{snippet}</pre>
      <button type="button" className="share__copy" onClick={copy}>
        {copied ? 'Copied!' : 'Copy code'}
      </button>
    </div>
  )
}

export default function App() {
  const [barHeadline, setBarHeadline] = useState('Hey Michael, pick up where you left off')
  const [tileCount, setTileCount] = useState(4)
  const [tileLabels, setTileLabels] = useState(['Venture Name', 'Domain', 'Hosting', 'Email'])

  const [eyebrow, setEyebrow] = useState('EMAIL AND MICROSOFT® 365')
  const [mainHl, setMainHl] = useState('Boost credibility with branded email')
  const [mainHlMaxH, setMainHlMaxH] = useState(() => makeBpHeights({
    375: 48,
    768: 60,
    1024: 77,
    1280: 77,
    1440: 77,
    1920: 77,
  }))
  const [mainHlFit, setMainHlFit] = useState(null)
  const [mainBody, setMainBody] = useState('Get a professional, branded email with shared calendars and up to 400 aliases, then add Microsoft 365 apps like Word, Excel, and Teams as you grow.')
  const [mainCta, setMainCta] = useState('Get Started')

  const [flexEyebrow, setFlexEyebrow] = useState('NEW AIRO AI BUILDER')
  const [flexHl, setFlexHl] = useState('Create production ready apps in minutes')
  const [flexHlMaxH, setFlexHlMaxH] = useState(() => makeBpHeights({
    375: 40,
    768: 46,
    1024: 52,
    1280: 52,
    1440: 52,
    1920: 52,
  }))
  const [flexHlFit, setFlexHlFit] = useState(null)
  const [flexCta1, setFlexCta1] = useState('Get Started')
  const [flexCta2, setFlexCta2] = useState('Learn More')

  const [vpW, setVpW] = useState(1440)
  const [vpInput, setVpInput] = useState('1440')
  const [canvasW, setCanvasW] = useState(0)
  const [vpH, setVpH] = useState(0)
  const [exporting, setExporting] = useState(false)
  const [exportKey, setExportKey] = useState(0)

  const canvasRef = useRef(null)
  const vpRef = useRef(null)
  const vpInputRef = useRef(null)
  const dragging = useRef(false)
  const startX = useRef(0)
  const startW = useRef(0)

  useEffect(() => {
    if (document.activeElement !== vpInputRef.current) {
      setVpInput(String(Math.round(vpW)))
    }
  }, [vpW])

  useEffect(() => {
    const obs = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.target === canvasRef.current) setCanvasW(entry.contentRect.width)
        if (entry.target === vpRef.current) setVpH(entry.contentRect.height)
      }
    })
    if (canvasRef.current) obs.observe(canvasRef.current)
    if (vpRef.current) obs.observe(vpRef.current)
    return () => obs.disconnect()
  }, [])

  const availW = canvasW > 0 ? canvasW - 80 - 18 : vpW
  const scale = Math.min(1, availW / vpW)
  const activeBp = resolveBreakpoint(vpW)
  const mainMaxHeight = mainHlMaxH[activeBp]
  const flexMaxHeight = flexHlMaxH[activeBp]

  const setMainBpHeight = (bp, value) => {
    setMainHlMaxH(prev => ({ ...prev, [bp]: value }))
  }
  const setFlexBpHeight = (bp, value) => {
    setFlexHlMaxH(prev => ({ ...prev, [bp]: value }))
  }

  const commitWidth = () => {
    const v = parseInt(vpInput, 10)
    if (!isNaN(v)) setVpW(Math.max(320, Math.min(1920, v)))
    else setVpInput(String(Math.round(vpW)))
  }

  const onHandleDown = (e) => {
    dragging.current = true
    startX.current = e.clientX
    startW.current = vpW
    e.preventDefault()
  }

  useEffect(() => {
    const onMove = (e) => {
      if (!dragging.current) return
      setVpW(Math.max(320, Math.min(1920, startW.current + (e.clientX - startX.current))))
    }
    const onUp = () => { dragging.current = false }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [])

  const exportScreenshots = async () => {
    setExportKey(k => k + 1)
    setExporting(true)
    const [{ default: html2canvas }, { default: JSZip }] = await Promise.all([
      import('html2canvas'),
      import('jszip')
    ])
    const zip = new JSZip()
    const folder = zip.folder('recore-screens')
    const originalVpW = vpW

    for (const bp of PRESETS) {
      setVpW(bp)
      setVpInput(String(bp))
      await new Promise(resolve => setTimeout(resolve, 350))

      const el = vpRef.current
      if (!el) continue

      const prevTransform = el.style.transform
      const prevOrigin = el.style.transformOrigin
      el.style.transform = 'none'
      el.style.transformOrigin = ''

      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        width: bp,
        height: el.scrollHeight,
        windowWidth: bp,
      })

      el.style.transform = prevTransform
      el.style.transformOrigin = prevOrigin

      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      folder.file(`recore-${bp}px.png`, blob)
    }

    setVpW(originalVpW)
    setVpInput(String(originalVpW))

    const zipBlob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(zipBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'recore-screens.zip'
    a.click()
    URL.revokeObjectURL(url)
    setExporting(false)
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__left">
          <div className="topbar__logo">GD</div>
          <span className="topbar__title">ReCore Emulation Tool</span>
        </div>
        <div className="topbar__right">
          {PRESETS.map(bp => (
            <button
              key={bp}
              className={`bp-btn${Math.round(vpW) === bp ? ' bp-btn--active' : ''}`}
              onClick={() => setVpW(bp)}
            >
              {bp}
            </button>
          ))}
          <input
            ref={vpInputRef}
            className="topbar__badge"
            type="text"
            inputMode="numeric"
            value={vpInput}
            onChange={e => setVpInput(e.target.value)}
            onFocus={e => e.target.select()}
            onBlur={commitWidth}
            onKeyDown={e => {
              if (e.key === 'Enter') { commitWidth(); e.target.blur() }
              if (e.key === 'Escape') { setVpInput(String(Math.round(vpW))); e.target.blur() }
            }}
          />
          <button
            className={`export-btn${exporting ? ' export-btn--loading' : ''}`}
            onClick={exportScreenshots}
            disabled={exporting}
          >
            {exporting ? 'Exporting…' : 'Export PNGs'}
          </button>
        </div>
      </header>

      <div className="layout">
        <aside className="panel">

          <div className="panel__group">
            <div className="panel__group-label">AccountActionsBar</div>
            <Field label="Headline" value={barHeadline} onChange={setBarHeadline} />
            <SelectField label="Number of tiles" value={tileCount} onChange={setTileCount} options={[1, 2, 3, 4]} />
            {tileLabels.slice(0, tileCount).map((label, i) => (
              <Field
                key={i}
                label={i === 0 ? 'Venture Name' : `Tile ${i + 1}`}
                value={label}
                onChange={v => setTileLabels(prev => prev.map((l, idx) => idx === i ? v : l))}
              />
            ))}
          </div>

          <div className="panel__sep" />

          <div className="panel__group">
            <div className="panel__group-label">ActionMarqueeCard</div>
            <Field label="Eyebrow" value={eyebrow} onChange={setEyebrow} />
            <Field label="Headline" value={mainHl} onChange={setMainHl} multiline rows={3} />
            <BreakpointHeightField
              label="Headline max height"
              values={mainHlMaxH}
              onChange={setMainBpHeight}
              activeBp={activeBp}
              min={24}
              max={200}
              hint={fitHint(mainHlFit)}
            />
            <Field label="Body Copy" value={mainBody} onChange={setMainBody} multiline rows={4} />
            <Field label="CTA Label" value={mainCta} onChange={setMainCta} />
          </div>

          <div className="panel__sep" />

          <div className="panel__group">
            <div className="panel__group-label">FlexPlacement</div>
            <Field label="Eyebrow" value={flexEyebrow} onChange={setFlexEyebrow} />
            <Field label="Headline" value={flexHl} onChange={setFlexHl} multiline rows={3} />
            <BreakpointHeightField
              label="Headline max height"
              values={flexHlMaxH}
              onChange={setFlexBpHeight}
              activeBp={activeBp}
              min={20}
              max={160}
              hint={fitHint(flexHlFit)}
            />
            <Field label="Primary CTA" value={flexCta1} onChange={setFlexCta1} />
            <Field label="Secondary CTA" value={flexCta2} onChange={setFlexCta2} />
          </div>

          <div className="panel__sep" />

          <DevSharePanel
            snippet={buildDevSnippet({
              mainHl,
              mainHlMaxH,
              flexHl,
              flexHlMaxH,
              mainHlFit,
              flexHlFit,
              activeBp,
            })}
          />

        </aside>

        <main className="canvas" ref={canvasRef}>
          <div className="vp-wrap">
            <div
              className="vp-scaler"
              style={{
                width: vpW * scale,
                height: vpH > 0 ? vpH * scale : undefined,
              }}
            >
              <div
                ref={vpRef}
                className="vp"
                style={{
                  width: vpW,
                  ...(scale < 1 && {
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                  }),
                }}
              >
                <div className="recore-bento">
                  <AccountActionsBar headline={barHeadline} tileLabels={tileLabels} tileCount={tileCount} />
                  <div className="cards-row">
                    <ActionMarqueeCard
                      eyebrow={eyebrow}
                      headline={mainHl}
                      body={mainBody}
                      cta={mainCta}
                      maxHeight={mainMaxHeight}
                      onFit={setMainHlFit}
                    />
                    <FlexPlacement
                      eyebrow={flexEyebrow}
                      headline={flexHl}
                      cta1={flexCta1}
                      cta2={flexCta2}
                      maxHeight={flexMaxHeight}
                      onFit={setFlexHlFit}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="drag-handle" onMouseDown={onHandleDown} title="Drag to resize viewport">
              <div className="grip">
                <div className="grip__dot" />
                <div className="grip__dot" />
                <div className="grip__dot" />
              </div>
            </div>
          </div>
          <div className="vp-label">
            {Math.round(vpW)}px wide
            {scale < 1 && <span className="vp-zoom"> · {Math.round(scale * 100)}%</span>}
          </div>
        </main>
      </div>

      <div className={`export-overlay${exporting ? '' : ' export-overlay--hidden'}`}>
        <img key={exportKey} src={dancingGif} alt="" className="export-overlay__gif" />
        <span className="export-overlay__label">Processing</span>
      </div>
    </div>
  )
}
