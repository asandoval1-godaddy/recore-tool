import { prepare, layout } from '@chenglou/pretext'

const FONT_STACK = '"GD Sherpa", "Helvetica Neue", Arial, sans-serif'

function measure(text, fontSize, containerWidth, {
  lineHeight,
  fontWeight,
  letterSpacingEm,
}) {
  const lineHeightPx = fontSize * lineHeight
  const letterSpacing = letterSpacingEm ? fontSize * letterSpacingEm : undefined
  const font = `${fontWeight} ${fontSize}px ${FONT_STACK}`
  const prepared = prepare(text, font, letterSpacing ? { letterSpacing } : undefined)
  return layout(prepared, containerWidth, lineHeightPx)
}

/**
 * Largest font size where the overall wrapped headline height fits in maxHeight.
 * Grows or shrinks as needed — maxHeight is the only size budget.
 * Returns { fontSize, lineCount, height, maxHeight }.
 */
export function fitHeadline(text, containerWidth, {
  lineHeight = 1.2,
  minFontSize = 12,
  maxHeight = 77,
  fontWeight = 700,
  letterSpacingEm = 0,
} = {}) {
  const trimmed = (text || '').trim()
  // One-line font at maxHeight is the absolute ceiling
  const maxFontSize = Math.max(minFontSize, Math.floor(maxHeight / lineHeight))
  const empty = {
    fontSize: maxFontSize,
    lineCount: 0,
    height: 0,
    maxHeight,
  }

  if (!trimmed || containerWidth <= 0 || maxHeight <= 0) return empty

  let lo = minFontSize
  let hi = maxFontSize
  let best = null
  let bestLayout = null
  let iter = 0

  while (hi - lo > 0.5 && iter++ < 40) {
    const mid = (lo + hi) / 2
    try {
      const result = measure(trimmed, mid, containerWidth, {
        lineHeight, fontWeight, letterSpacingEm,
      })
      if (result.height <= maxHeight + 0.5) {
        best = mid
        bestLayout = result
        lo = mid
      } else {
        hi = mid
      }
    } catch {
      return empty
    }
  }

  const fontSize = Math.floor(best ?? minFontSize)
  if (!bestLayout || Math.floor(best ?? -1) !== fontSize) {
    try {
      bestLayout = measure(trimmed, fontSize, containerWidth, {
        lineHeight, fontWeight, letterSpacingEm,
      })
    } catch {
      return { ...empty, fontSize }
    }
  }

  return {
    fontSize,
    lineCount: bestLayout.lineCount,
    height: Math.round(bestLayout.height),
    maxHeight: Math.round(maxHeight),
  }
}
