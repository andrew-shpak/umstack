import '@umstack/core/css/snippet'
import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  input,
  signal,
  ElementRef,
  viewChild,
} from '@angular/core'
import type { SnippetVariant, SemanticColor, Size, Radius } from '@umstack/core'

@Component({
  selector: 'um-snippet',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="snippet"
      [attr.data-variant]="variant() || null"
      [attr.data-color]="color() || null"
      [attr.data-size]="size() || null"
      [attr.data-radius]="radius() || null"
    >
      @if (!hideSymbol() && symbol() !== '') {
        <span class="snippet-symbol" aria-hidden="true">{{ symbol() }}</span>
      }
      <pre class="snippet-pre"><span #content class="snippet-content"><ng-content /></span></pre>
      @if (!hideCopyButton()) {
        <button
          type="button"
          class="snippet-copy"
          aria-label="Copy to clipboard"
          [attr.data-copied]="copied() ? 'true' : null"
          (click)="handleCopy()"
        >
          <span class="snippet-copy-icon" aria-hidden="true">
            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </span>
          <span class="snippet-check-icon" aria-hidden="true">
            <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
        </button>
      }
    </div>
  `,
})
export class UmSnippet {
  readonly variant = input<SnippetVariant | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly symbol = input<string>('$')
  readonly hideCopyButton = input(false)
  readonly hideSymbol = input(false)

  protected readonly copied = signal(false)
  private readonly contentRef = viewChild<ElementRef<HTMLSpanElement>>('content')

  private resetTimer: ReturnType<typeof setTimeout> | undefined

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.resetTimer))
  }

  protected async handleCopy() {
    const text = this.contentRef()?.nativeElement?.textContent ?? ''
    if (!navigator.clipboard?.writeText) return
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard access can be denied by the browser. Keep the copy control usable.
      return
    }
    clearTimeout(this.resetTimer)
    this.copied.set(true)
    this.resetTimer = setTimeout(() => this.copied.set(false), 2000)
  }
}
