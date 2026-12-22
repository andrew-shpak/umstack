import '@umstack/core/css/snippet'
import { cls } from '@umstack/core'
import type { SnippetVariant, SemanticColor, Size, Radius } from '@umstack/core'
import { useRef, useCallback, useEffect, useState, type ReactNode, type Ref } from 'react'

export interface SnippetProps {
  variant?: SnippetVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  symbol?: string
  hideCopyButton?: boolean
  hideSymbol?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Snippet({
  variant,
  color,
  size,
  radius,
  symbol = '$',
  hideCopyButton,
  hideSymbol,
  className,
  children,
  ref,
}: SnippetProps) {
  const contentRef = useRef<HTMLSpanElement>(null)
  const [copied, setCopied] = useState(false)

  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const handleCopy = useCallback(async () => {
    const text = contentRef.current?.textContent ?? ''
    if (!navigator.clipboard?.writeText) return
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard access can be denied by the browser. Keep the copy control usable.
      return
    }
    clearTimeout(resetTimer.current)
    setCopied(true)
    resetTimer.current = setTimeout(() => setCopied(false), 2000)
  }, [])

  return (
    <div
      ref={ref}
      className={cls('snippet', className)}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-radius={radius}
    >
      {!hideSymbol && symbol !== '' && (
        <span className="snippet-symbol" aria-hidden="true">{symbol}</span>
      )}
      <pre className="snippet-pre">
        <span ref={contentRef} className="snippet-content">{children}</span>
      </pre>
      {!hideCopyButton && (
        <button
          type="button"
          className="snippet-copy"
          aria-label="Copy to clipboard"
          data-copied={copied ? 'true' : undefined}
          onClick={handleCopy}
        >
          <span className="snippet-copy-icon" aria-hidden="true">
            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </span>
          <span className="snippet-check-icon" aria-hidden="true">
            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
        </button>
      )}
    </div>
  )
}
