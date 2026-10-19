import { useState, useRef, useEffect } from 'react'
import './App.css'
import dancingGif from './assets/dancing.gif'
import { prepare, layout, prepareWithSegments, layoutWithLines } from '@chenglou/pretext'

const PRESETS = [375, 768, 1024, 1280, 1440, 1920]
const TARGET_LANGUAGES = ['de', 'pt-BR']
const LANG_LABELS = { en: 'EN', de: 'DE', 'pt-BR': 'PT-BR' }

function Eyebrow({ text }) {
  if (!text) return null
  return <div className="eyebrow">{text}</div>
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

function ActionMarqueeCard({ eyebrow, headline, body, cta, headingRef, headingFontSize }) {
  return (
    <div className="card marquee-card">
      <div className="marquee-card__text">
        <Eyebrow text={eyebrow} />
        <h2
          ref={headingRef}
          className="headline"
          style={{ '--bento-h-size': `${headingFontSize}px` }}
        >
          {headline || 'Headline goes here'}
        </h2>
        {body && <p className="body-copy">{body}</p>}
        <button className="btn btn--dark">{cta || 'Get Started'}</button>
      </div>
      <div className="marquee-card__media" aria-hidden="true" />
    </div>
  )
}

function FlexPlacement({ eyebrow, headline, cta1, cta2 }) {
  return (
    <div className="flex-placement">
      <div className="flex-placement__content">
        <Eyebrow text={eyebrow} />
        <h2 className="headline headline--flex">{headline || 'Headline goes here'}</h2>
        <div className="flex-placement__btns">
          <button className="btn btn--dark btn--small">{cta1 || 'Get Started'}</button>
          {cta2 && <button className="btn btn--outline btn--small">{cta2}</button>}
        </div>
      </div>
      <div className="flex-placement__icon" aria-hidden="true" />
    </div>
  )
}

function IconStar() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M10 2.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" />
    </svg>
  )
}

function IconShield() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M10 2.5l6.5 2.4v4.6c0 4.4-2.9 6.9-6.5 8-3.6-1.1-6.5-3.6-6.5-8V4.9z" />
      <path d="M7.2 10l2 2 3.6-4" strokeLinecap="round" />
    </svg>
  )
}

function IconHeart() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M10 17s-6.5-4-6.5-8.6C3.5 5.6 5.3 4 7.3 4c1.2 0 2.2.6 2.7 1.5C10.5 4.6 11.5 4 12.7 4c2 0 3.8 1.6 3.8 4.4C16.5 13 10 17 10 17z" />
    </svg>
  )
}

const RTB_ICONS = { star: IconStar, shield: IconShield, heart: IconHeart }

function TrustStar({ fill }) {
  return (
    <span className="mm-star">
      <span className="mm-star__bg"><IconStarFilled /></span>
      <span className="mm-star__fg" style={{ width: `${Math.round(fill * 100)}%` }}><IconStarFilled /></span>
    </span>
  )
}

function IconStarFilled() {
  return (
    <svg viewBox="0 0 20 20"><path d="M10 2.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" /></svg>
  )
}

function MegaMarqueeHeadline({ eyebrow, heading, description, compactOnMobile }) {
  return (
    <div className={`mm-headline${compactOnMobile ? ' mm-headline--compact' : ''}`}>
      {eyebrow && <div className="mm-eyebrow">{eyebrow}</div>}
      <h2 className="mm-heading">
        {heading || 'Headline goes here'}
      </h2>
      {description && <p className="mm-description">{description}</p>}
    </div>
  )
}

function MegaMarqueeTooltip({ open, text, layout, onClose }) {
  return (
    <div className={`mm-tooltip${open ? ' mm-tooltip--open' : ''}`} data-layout={layout}>
      <div className="mm-tooltip__inner">
        <button type="button" className="mm-tooltip__close" onClick={onClose} aria-label="Close">×</button>
        <div className="mm-tooltip__image" aria-hidden="true" />
        <p className="mm-tooltip__text">{text}</p>
      </div>
    </div>
  )
}

function MegaMarqueeRtbList({ items, activeIndex, setActiveIndex, layout, vpW }) {
  const isDesktop = vpW >= 1200
  return (
    <ul className="mm-rtb-list">
      {items.map((item, i) => {
        const Icon = RTB_ICONS[item.icon] || IconStar
        const isOpen = activeIndex === i
        const handlers = isDesktop
          ? { onMouseEnter: () => setActiveIndex(i), onMouseLeave: () => setActiveIndex(null) }
          : { onClick: () => setActiveIndex(isOpen ? null : i) }
        return (
          <li key={i} className="mm-rtb-item" {...handlers}>
            <span className="mm-rtb-item__icon"><Icon /></span>
            <span className="mm-rtb-item__text">{item.text || 'Reason to believe'}</span>
            {!isDesktop && item.tooltipText && <span className="mm-rtb-item__plus">+</span>}
            {item.tooltipText && (
              <MegaMarqueeTooltip open={isOpen} text={item.tooltipText} layout={layout} onClose={() => setActiveIndex(null)} />
            )}
          </li>
        )
      })}
    </ul>
  )
}

function MegaMarqueeDisclaimer({ text }) {
  return <p className="mm-disclaimer">{text}</p>
}

function MegaMarqueeTrustpilot({ rating, text, showLogo }) {
  const r = parseFloat(rating) || 0
  return (
    <div className="mm-trustpilot">
      <div className="mm-trustpilot__stars" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <TrustStar key={i} fill={Math.max(0, Math.min(1, r - i))} />
        ))}
      </div>
      <span className="mm-trustpilot__text">{text}</span>
      {showLogo && <span className="mm-trustpilot__logo">★ Trustpilot</span>}
    </div>
  )
}

function MegaMarquee({
  eyebrow, heading, description, compactOnMobile,
  rtbItems, activeTooltip, setActiveTooltip, layout, vpW,
  cta1, cta2, disclaimerText,
  trustpilotRating, trustpilotText, trustpilotShowLogo,
  verticalPadding
}) {
  return (
    <div className={`mega-marquee mm-vp-${verticalPadding}`} data-layout={layout}>
      <div className="mm-media" aria-hidden="true" />
      <div className="mm-content">
        <MegaMarqueeHeadline eyebrow={eyebrow} heading={heading} description={description} compactOnMobile={compactOnMobile} />
        <MegaMarqueeRtbList items={rtbItems} activeIndex={activeTooltip} setActiveIndex={setActiveTooltip} layout={layout} vpW={vpW} />
        {(cta1 || cta2) && (
          <div className="mm-cta">
            <button className="btn btn--dark">{cta1 || 'Get Started'}</button>
            {cta2 && <button className="btn btn--outline">{cta2}</button>}
          </div>
        )}
        {disclaimerText && <MegaMarqueeDisclaimer text={disclaimerText} />}
        <MegaMarqueeTrustpilot rating={trustpilotRating} text={trustpilotText} showLogo={trustpilotShowLogo} />
      </div>
    </div>
  )
}

function Field({ id, label, value, onChange, multiline, rows = 3, limits = {}, onLimitChange, onShorten, onGloss, onApplyTranslation, translations, language = 'en', showTranslations = false, onMeasure }) {
  const [suggestions, setSuggestions] = useState({})
  const [shorteningLang, setShorteningLang] = useState(null)
  const chars = value.length
  const words = value.trim() === '' ? 0 : value.trim().split(/\s+/).length

  const isTranslatedView = id && language !== 'en'
  const displayValue = isTranslatedView ? (translations?.[language]?.[id] ?? value) : value
  const handleDisplayChange = text => {
    if (isTranslatedView) onApplyTranslation(language, text)
    else onChange(text)
  }

  async function handleShortenFor(lang, text, limit) {
    setShorteningLang(lang)
    try {
      const result = await onShorten(text, limit)
      setSuggestions(prev => ({ ...prev, [lang]: result }))
      if (lang !== 'en') {
        onGloss(result.text).then(gloss => {
          setSuggestions(prev => (prev[lang] ? { ...prev, [lang]: { ...prev[lang], gloss } } : prev))
        })
      }
    } finally {
      setShorteningLang(null)
    }
  }

  function applySuggestion(lang) {
    const result = suggestions[lang]
    if (!result) return
    if (lang === 'en') onChange(result.text)
    else onApplyTranslation(lang, result.text)
    setSuggestions(prev => ({ ...prev, [lang]: null }))
  }

  const regions = id
    ? [{ lang: 'en', text: value }, ...TARGET_LANGUAGES.map(lang => ({ lang, text: translations?.[lang]?.[id] ?? null }))]
    : []

  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {multiline
        ? (
          <div className="field__textarea-wrap">
            <textarea
              className="field__ctrl"
              value={displayValue}
              onChange={e => handleDisplayChange(e.target.value)}
              onKeyDown={e => {
                if (onMeasure && (e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault()
                  onMeasure()
                }
              }}
              rows={rows}
            />
            {onMeasure && (
              <button
                type="button"
                className="field__measure-btn"
                onClick={onMeasure}
                title="Measure with Pretext (⌘↩)"
              >↵</button>
            )}
          </div>
        )
        : <input className="field__ctrl" value={displayValue} onChange={e => handleDisplayChange(e.target.value)} />
      }
      {!id && (
        <div className="field__counts">
          <span className="field__word-count">{words}w</span>
          <span className="field__char-count">{chars} chars</span>
        </div>
      )}
      {id && showTranslations && (
        <div className="field__regions">
          {regions.map(({ lang, text }) => {
            const count = text != null ? text.length : null
            const limit = limits[lang] ?? null
            const over = limit != null && count != null && count > limit
            const suggestion = suggestions[lang]
            return (
              <div key={lang} className="field__region">
                <div className="field__region-row">
                  <span className="field__region-label">{LANG_LABELS[lang]}</span>
                  {lang === 'en' && <span className="field__word-count">{words}w</span>}
                  <span className={`field__char-count${over ? ' field__char-count--over' : ''}`}>
                    {count != null ? count : '…'} chars
                  </span>
                  <input
                    type="number"
                    className="field__maxchars-input"
                    placeholder="limit"
                    value={limit ?? ''}
                    onChange={e => onLimitChange(lang, e.target.value === '' ? null : Number(e.target.value))}
                  />
                  {limit != null && text != null && (
                    <button
                      type="button"
                      className="field__shorten-btn"
                      onClick={() => handleShortenFor(lang, text, limit)}
                      disabled={shorteningLang === lang}
                    >
                      {shorteningLang === lang ? 'Shortening…' : 'Suggest shorter'}
                    </button>
                  )}
                </div>
                {suggestion && (
                  <div className="field__suggestion">
                    <div className="field__suggestion-main">
                      <span>{suggestion.text} ({suggestion.charCount} chars)</span>
                      <button type="button" className="bp-btn bp-btn--active" onClick={() => applySuggestion(lang)}>Use this</button>
                      <button type="button" className="bp-btn" onClick={() => setSuggestions(prev => ({ ...prev, [lang]: null }))}>Dismiss</button>
                    </div>
                    {lang !== 'en' && (
                      <span className="field__suggestion-gloss">
                        EN: {suggestion.gloss ?? 'translating…'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </label>
  )
}

function SelectField({ label, value, onChange, options, numeric = true }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <select className="field__ctrl field__ctrl--select" value={value} onChange={e => onChange(numeric ? Number(e.target.value) : e.target.value)}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  )
}

function CheckboxField({ label, checked, onChange }) {
  return (
    <label className="field field--checkbox">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span className="field__label">{label}</span>
    </label>
  )
}

function ToggleGroup({ label, value, onChange, options }) {
  return (
    <div className="field">
      <span className="field__label">{label}</span>
      <div className="toggle-group">
        {options.map(o => (
          <button
            key={o.value}
            type="button"
            className={`bp-btn${value === o.value ? ' bp-btn--active' : ''}`}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [tool, setTool] = useState('bento')

  const [barHeadline, setBarHeadline] = useState('Hey Michael, pick up where you left off')
  const [tileCount, setTileCount] = useState(4)
  const [tileLabels, setTileLabels] = useState(['Venture Name', 'Domain', 'Hosting', 'Email'])

  const [eyebrow, setEyebrow] = useState('EMAIL AND MICROSOFT® 365')
  const [mainHl, setMainHl] = useState('Boost credibility with branded email')
  const [mainBody, setMainBody] = useState('Get a professional, branded email with shared calendars and up to 400 aliases, then add Microsoft 365 apps like Word, Excel, and Teams as you grow.')
  const [mainCta, setMainCta] = useState('Get Started')

  const [flexEyebrow, setFlexEyebrow] = useState('NEW AIRO AI BUILDER')
  const [flexHl, setFlexHl] = useState('Create production ready apps in minutes')
  const [flexCta1, setFlexCta1] = useState('Get Started')
  const [flexCta2, setFlexCta2] = useState('Learn More')

  const [mmLayout, setMmLayout] = useState('default')
  const [mmVerticalPadding, setMmVerticalPadding] = useState('small')
  const [mmCompactOnMobile, setMmCompactOnMobile] = useState(false)
  const [mmEyebrow, setMmEyebrow] = useState('Professional Business Email')
  const [mmHeading, setMmHeading] = useState('Grow your business with email that matches your domain')
  const [mmDescription, setMmDescription] = useState('Domain-based email works for all your business communication and marketing needs. Plus, advanced security tools help protect your data.')
  const [mmRtbCount, setMmRtbCount] = useState(3)
  const [mmRtbItems, setMmRtbItems] = useState([
    { icon: 'star', text: 'Build trust with every message you send', tooltipText: 'Domain-based email, like you@yourdomain, creates a sense of legitimacy for your business.' },
    { icon: 'shield', text: 'Quick, easy setup saves you time', tooltipText: 'Your domain-based email uses best-in-class security to help safeguard against spam, malware and phishing attacks.' },
    { icon: 'heart', text: 'Accomplish more every day with Microsoft 365', tooltipText: 'Add Microsoft 365 apps like Word, Excel, and Teams as you grow.' },
    { icon: 'star', text: '', tooltipText: '' },
    { icon: 'star', text: '', tooltipText: '' }
  ])
  const [mmActiveTooltip, setMmActiveTooltip] = useState(null)
  const [mmCta1, setMmCta1] = useState('See Plans and Pricing')
  const [mmCta2, setMmCta2] = useState('')
  const [mmDisclaimer, setMmDisclaimer] = useState('Call to transfer your existing email address: (480) 463-8835')
  const [mmTrustpilotRating, setMmTrustpilotRating] = useState('4.4')
  const [mmTrustpilotText, setMmTrustpilotText] = useState('4.4 out of 5 stars based on 141,145 reviews')
  const [mmTrustpilotShowLogo, setMmTrustpilotShowLogo] = useState(true)

  const [language, setLanguage] = useState('en')
  const [translations, setTranslations] = useState({})
  const [translating, setTranslating] = useState(false)
  const [charLimits, setCharLimits] = useState({})
  const [showTranslations, setShowTranslations] = useState(false)

  const [vpW, setVpW] = useState(1440)
  const [vpInput, setVpInput] = useState('1440')
  const [canvasW, setCanvasW] = useState(0)
  const [vpH, setVpH] = useState(0)
  const [exporting, setExporting] = useState(false)
  const [exportKey, setExportKey] = useState(0)

  const canvasRef = useRef(null)
  const vpRef = useRef(null)
  const vpInputRef = useRef(null)
  const bentoHeadlineRef = useRef(null)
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

  const mmIsDesktop = vpW >= 1200
  useEffect(() => {
    setMmActiveTooltip(null)
  }, [mmIsDesktop])

  // ── Pretext: height-constrained font sizing.
  //    Binary-search for the largest font (up to maxFontSize) where
  //    layout().height fits within maxHlHeight. This uses Pretext's height
  //    return value directly — the right way to use it.
  const MAX_FONT_SIZE = 60
  const MIN_FONT_SIZE = 12
  const [maxHlHeight, setMaxHlHeight] = useState(144)
  const [noOrphan, setNoOrphan] = useState(false)
  const [bentoHlStats, setBentoHlStats] = useState({
    fittingSize: MAX_FONT_SIZE, heightUsed: 0, isCapped: false, displayText: '',
  })

  function measureBentoHeadline(heightOverride) {
    const maxH = heightOverride ?? maxHlHeight
    // Use the active language's translation if one exists, otherwise fall back to English
    const effectiveText = language === 'en' ? mainHl : (translations[language]?.mainHl ?? mainHl)
    const text = effectiveText || 'Headline goes here'
    const fontFamily = '"GD Sherpa", "Helvetica Neue", Arial, sans-serif'

    const domW = bentoHeadlineRef.current?.offsetWidth
    const contentW = domW && domW > 10 ? domW : Math.max(80, Math.round(vpW * 0.3))

    function heightAt(size) {
      const font  = `700 ${size}px ${fontFamily}`
      const lineH = Math.round(size * 1.2)
      return layout(prepare(text, font), contentW, lineH).height
    }

    // Binary-search: largest font where layout().height ≤ maxH
    let lo = MIN_FONT_SIZE, hi = MAX_FONT_SIZE, fittingSize = MIN_FONT_SIZE
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2)
      if (heightAt(mid) <= maxH) { fittingSize = mid; lo = mid + 1 }
      else hi = mid - 1
    }

    // No-orphan: use layoutWithLines to read the actual last line.
    // If it has a single word, replace the preceding space with
    // so the browser keeps those two words together.
    let displayText = text
    if (noOrphan && text.includes(' ')) {
      const font  = `700 ${fittingSize}px ${fontFamily}`
      const lineH = Math.round(fittingSize * 1.2)
      const { lines } = layoutWithLines(prepareWithSegments(text, font), contentW, lineH)
      if (lines.length >= 2) {
        const lastLine = lines[lines.length - 1].text.trim()
        if (!lastLine.includes(' ')) {
          const lastSpace = text.lastIndexOf(' ')
          if (lastSpace !== -1)
            displayText = text.slice(0, lastSpace) + ' ' + text.slice(lastSpace + 1)
        }
      }
    }

    setBentoHlStats({
      fittingSize,
      heightUsed: Math.round(heightAt(fittingSize)),
      isCapped: fittingSize < MAX_FONT_SIZE,
      displayText,
    })
  }

  useEffect(() => {
    if (tool === 'bento') measureBentoHeadline()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mainHl, vpW, maxHlHeight, noOrphan, language, translations])

  function getTranslatableFields() {
    if (tool === 'bento') {
      const f = { barHeadline, eyebrow, mainHl, mainBody, mainCta, flexEyebrow, flexHl, flexCta1, flexCta2 }
      tileLabels.slice(0, tileCount).forEach((v, i) => { f[`tileLabel_${i}`] = v })
      return f
    }
    const f = { mmEyebrow, mmHeading, mmDescription, mmCta1, mmCta2, mmDisclaimer, mmTrustpilotText }
    mmRtbItems.slice(0, mmRtbCount).forEach((item, i) => {
      f[`rtbText_${i}`] = item.text
      f[`rtbTooltip_${i}`] = item.tooltipText
    })
    return f
  }

  const translatableFields = getTranslatableFields()
  const translatableSignature = JSON.stringify(translatableFields)

  useEffect(() => {
    setTranslating(true)
    const timer = setTimeout(() => {
      Promise.all(TARGET_LANGUAGES.map(lang =>
        fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language: lang, fields: translatableFields })
        })
          .then(r => r.json())
          .then(({ translations: t }) => setTranslations(prev => ({ ...prev, [lang]: t })))
      )).finally(() => setTranslating(false))
    }, 600)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool, translatableSignature])

  const t = (id, englishValue) => language === 'en' ? englishValue : (translations[language]?.[id] ?? englishValue)

  async function handleShorten(text, limit) {
    const res = await fetch('/api/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, maxChars: limit })
    })
    return res.json()
  }

  async function handleGloss(text) {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: 'en', fields: { gloss: text } })
    })
    const { translations: t } = await res.json()
    return t.gloss
  }

  function fieldProps(id) {
    return {
      limits: charLimits[id] || {},
      onLimitChange: (lang, v) => setCharLimits(m => ({ ...m, [id]: { ...m[id], [lang]: v } })),
      onShorten: handleShorten,
      onGloss: handleGloss,
      onApplyTranslation: (lang, text) => setTranslations(prev => ({ ...prev, [lang]: { ...prev[lang], [id]: text } })),
      translations,
      language,
      showTranslations,
    }
  }

  const availW = canvasW > 0 ? canvasW - 80 - 18 : vpW
  const scale = Math.min(1, availW / vpW)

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
          <div className="tool-switcher">
            <button
              className={`bp-btn${tool === 'bento' ? ' bp-btn--active' : ''}`}
              onClick={() => setTool('bento')}
            >
              ReCore Bento
            </button>
            <button
              className={`bp-btn${tool === 'megamarquee' ? ' bp-btn--active' : ''}`}
              onClick={() => setTool('megamarquee')}
            >
              Mega Marquee
            </button>
          </div>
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
          <select
            className={`field__ctrl field__ctrl--select lang-select${translating ? ' lang-select--loading' : ''}`}
            value={language}
            onChange={e => setLanguage(e.target.value)}
          >
            <option value="en">English</option>
            <option value="de">German (Germany)</option>
            <option value="pt-BR">Brazilian Portuguese (Brazil)</option>
          </select>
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
          <div className="panel__toggle-row">
            <button
              type="button"
              className={`bp-btn${showTranslations ? ' bp-btn--active' : ''}`}
              onClick={() => setShowTranslations(v => !v)}
            >
              Translations {showTranslations ? '▾' : '▸'}
            </button>
          </div>

          {tool === 'bento' && (
            <>
              <div className="panel__group">
                <div className="panel__group-label">AccountActionsBar</div>
                <Field id="barHeadline" label="Headline" value={barHeadline} onChange={setBarHeadline} {...fieldProps('barHeadline')} />
                <SelectField label="Number of tiles" value={tileCount} onChange={setTileCount} options={[1, 2, 3, 4]} />
                {tileLabels.slice(0, tileCount).map((label, i) => (
                  <Field
                    key={i}
                    id={`tileLabel_${i}`}
                    label={i === 0 ? 'Venture Name' : `Tile ${i + 1}`}
                    value={label}
                    onChange={v => setTileLabels(prev => prev.map((l, idx) => idx === i ? v : l))}
                    {...fieldProps(`tileLabel_${i}`)}
                  />
                ))}
              </div>

              <div className="panel__sep" />

              <div className="panel__group">
                <div className="panel__group-label">ActionMarqueeCard</div>
                <Field id="eyebrow" label="Eyebrow" value={eyebrow} onChange={setEyebrow} {...fieldProps('eyebrow')} />
                <div className="field">
                  <span className="field__label">Max headline height · <strong>{maxHlHeight}px</strong></span>
                  <input
                    type="range"
                    className="field__range"
                    min={40}
                    max={320}
                    step={4}
                    value={maxHlHeight}
                    onChange={e => {
                      const v = Number(e.target.value)
                      setMaxHlHeight(v)
                      measureBentoHeadline(v)
                    }}
                  />
                </div>
                <CheckboxField label="No orphan" checked={noOrphan} onChange={setNoOrphan} />
                <Field id="mainHl" label="Headline" value={mainHl} onChange={setMainHl} multiline rows={3} {...fieldProps('mainHl')} />
                {language !== 'en' && mainHl && (
                  <div className="field__en-ref">
                    <span className="field__en-ref-label">EN</span>
                    <span className="field__en-ref-text">{mainHl}</span>
                  </div>
                )}
                <div className="hl-stats">
                  <div className={`hl-stats__row${bentoHlStats.isCapped ? ' hl-stats__row--warn' : ''}`}>
                    <span className="hl-stats__label">Font size</span>
                    <span className="hl-stats__val">{bentoHlStats.fittingSize}px</span>
                  </div>
                  <div className="hl-stats__row">
                    <span className="hl-stats__label">Text height</span>
                    <span className="hl-stats__val">{bentoHlStats.heightUsed}px of {maxHlHeight}px</span>
                  </div>
                </div>
                <Field id="mainBody" label="Body Copy" value={mainBody} onChange={setMainBody} multiline rows={4} {...fieldProps('mainBody')} />
                <Field id="mainCta" label="CTA Label" value={mainCta} onChange={setMainCta} {...fieldProps('mainCta')} />
              </div>

              <div className="panel__sep" />

              <div className="panel__group">
                <div className="panel__group-label">FlexPlacement</div>
                <Field id="flexEyebrow" label="Eyebrow" value={flexEyebrow} onChange={setFlexEyebrow} {...fieldProps('flexEyebrow')} />
                <Field id="flexHl" label="Headline" value={flexHl} onChange={setFlexHl} multiline rows={3} {...fieldProps('flexHl')} />
                <Field id="flexCta1" label="Primary CTA" value={flexCta1} onChange={setFlexCta1} {...fieldProps('flexCta1')} />
                <Field id="flexCta2" label="Secondary CTA" value={flexCta2} onChange={setFlexCta2} {...fieldProps('flexCta2')} />
              </div>
            </>
          )}

          {tool === 'megamarquee' && (
            <>
              <div className="panel__group">
                <div className="panel__group-label">Layout</div>
                <ToggleGroup
                  label="Image position"
                  value={mmLayout}
                  onChange={setMmLayout}
                  options={[{ value: 'default', label: 'Image Left' }, { value: 'image-right', label: 'Image Right' }]}
                />
                <ToggleGroup
                  label="Vertical padding"
                  value={mmVerticalPadding}
                  onChange={setMmVerticalPadding}
                  options={[{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }]}
                />
                <CheckboxField label="Compact on mobile" checked={mmCompactOnMobile} onChange={setMmCompactOnMobile} />
              </div>

              <div className="panel__sep" />

              <div className="panel__group">
                <div className="panel__group-label">Headline</div>
                <Field id="mmEyebrow" label="Eyebrow" value={mmEyebrow} onChange={setMmEyebrow} {...fieldProps('mmEyebrow')} />
                <Field id="mmHeading" label="Heading" value={mmHeading} onChange={setMmHeading} multiline rows={3} {...fieldProps('mmHeading')} />
                <Field id="mmDescription" label="Description" value={mmDescription} onChange={setMmDescription} multiline rows={3} {...fieldProps('mmDescription')} />
              </div>

              <div className="panel__sep" />

              <div className="panel__group">
                <div className="panel__group-label">Reasons To Believe</div>
                <SelectField label="Number of items" value={mmRtbCount} onChange={setMmRtbCount} options={[1, 2, 3, 4, 5]} />
                {mmRtbItems.slice(0, mmRtbCount).map((item, i) => (
                  <div className="rtb-item-fields" key={i}>
                    <SelectField
                      label={`Item ${i + 1} icon`}
                      value={item.icon}
                      numeric={false}
                      onChange={v => setMmRtbItems(prev => prev.map((it, idx) => idx === i ? { ...it, icon: v } : it))}
                      options={['star', 'shield', 'heart']}
                    />
                    <Field
                      id={`rtbText_${i}`}
                      label={`Item ${i + 1} text`}
                      value={item.text}
                      onChange={v => setMmRtbItems(prev => prev.map((it, idx) => idx === i ? { ...it, text: v } : it))}
                      {...fieldProps(`rtbText_${i}`)}
                    />
                    <Field
                      id={`rtbTooltip_${i}`}
                      label={`Item ${i + 1} tooltip`}
                      value={item.tooltipText}
                      onChange={v => setMmRtbItems(prev => prev.map((it, idx) => idx === i ? { ...it, tooltipText: v } : it))}
                      multiline
                      rows={2}
                      {...fieldProps(`rtbTooltip_${i}`)}
                    />
                  </div>
                ))}
              </div>

              <div className="panel__sep" />

              <div className="panel__group">
                <div className="panel__group-label">Call To Action</div>
                <Field id="mmCta1" label="Primary CTA" value={mmCta1} onChange={setMmCta1} {...fieldProps('mmCta1')} />
                <Field id="mmCta2" label="Secondary CTA" value={mmCta2} onChange={setMmCta2} {...fieldProps('mmCta2')} />
              </div>

              <div className="panel__sep" />

              <div className="panel__group">
                <div className="panel__group-label">Disclaimer</div>
                <Field id="mmDisclaimer" label="Disclaimer text" value={mmDisclaimer} onChange={setMmDisclaimer} multiline rows={2} {...fieldProps('mmDisclaimer')} />
              </div>

              <div className="panel__sep" />

              <div className="panel__group">
                <div className="panel__group-label">Trustpilot Bar</div>
                <Field label="Rating (0–5)" value={mmTrustpilotRating} onChange={setMmTrustpilotRating} />
                <Field id="mmTrustpilotText" label="Rating text" value={mmTrustpilotText} onChange={setMmTrustpilotText} {...fieldProps('mmTrustpilotText')} />
                <CheckboxField label="Show Trustpilot logo" checked={mmTrustpilotShowLogo} onChange={setMmTrustpilotShowLogo} />
              </div>
            </>
          )}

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
                {tool === 'bento' && (
                  <div className="recore-bento">
                    <AccountActionsBar
                      headline={t('barHeadline', barHeadline)}
                      tileLabels={tileLabels.map((v, i) => t(`tileLabel_${i}`, v))}
                      tileCount={tileCount}
                    />
                    <div className="cards-row">
                      <ActionMarqueeCard
                        eyebrow={t('eyebrow', eyebrow)}
                        headline={bentoHlStats.displayText || t('mainHl', mainHl)}
                        body={t('mainBody', mainBody)}
                        cta={t('mainCta', mainCta)}
                        headingRef={bentoHeadlineRef}
                        headingFontSize={bentoHlStats.fittingSize}
                      />
                      <FlexPlacement
                        eyebrow={t('flexEyebrow', flexEyebrow)}
                        headline={t('flexHl', flexHl)}
                        cta1={t('flexCta1', flexCta1)}
                        cta2={t('flexCta2', flexCta2)}
                      />
                    </div>
                  </div>
                )}

                {tool === 'megamarquee' && (
                  <MegaMarquee
                    eyebrow={t('mmEyebrow', mmEyebrow)}
                    heading={t('mmHeading', mmHeading)}
                    description={t('mmDescription', mmDescription)}
                    compactOnMobile={mmCompactOnMobile}
                    rtbItems={mmRtbItems.slice(0, mmRtbCount).map((item, i) => ({
                      ...item,
                      text: t(`rtbText_${i}`, item.text),
                      tooltipText: t(`rtbTooltip_${i}`, item.tooltipText),
                    }))}
                    activeTooltip={mmActiveTooltip}
                    setActiveTooltip={setMmActiveTooltip}
                    layout={mmLayout}
                    vpW={vpW}
                    cta1={t('mmCta1', mmCta1)}
                    cta2={t('mmCta2', mmCta2)}
                    disclaimerText={t('mmDisclaimer', mmDisclaimer)}
                    trustpilotRating={mmTrustpilotRating}
                    trustpilotText={t('mmTrustpilotText', mmTrustpilotText)}
                    trustpilotShowLogo={mmTrustpilotShowLogo}
                    verticalPadding={mmVerticalPadding}
                  />
                )}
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
