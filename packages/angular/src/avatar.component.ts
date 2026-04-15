import '@umstack/core/css/avatar'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
  signal,
} from '@angular/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'

@Component({
  selector: 'um-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <span
      class="avatar"
      [attr.data-color]="color() || null"
      [attr.data-size]="size() || null"
      [attr.data-radius]="radius() || null"
      [attr.data-bordered]="bordered() ? '' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
    >
      @if (src() && !imgError()) {
        <img
          class="avatar-img"
          [src]="src()"
          [alt]="alt() || name() || ''"
          [attr.data-loaded]="imgLoaded() ? 'true' : null"
          (load)="imgLoaded.set(true)"
          (error)="imgError.set(true)"
        />
      }
      @if (showFallback() && name()) {
        <span class="avatar-name">{{ initials() }}</span>
      }
      @if (showFallback() && !name()) {
        <span class="avatar-icon"><ng-content select="[icon]" /></span>
      }
    </span>
  `,
})
export class UmAvatar {
  readonly src = input<string | undefined>(undefined)
  readonly alt = input<string | undefined>(undefined)
  readonly name = input<string | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly bordered = input(false)
  readonly disabled = input(false)

  protected readonly imgLoaded = signal(false)
  protected readonly imgError = signal(false)

  protected readonly showFallback = computed(() => !this.src() || this.imgError())
  protected readonly initials = computed(() => {
    const n = this.name()
    if (!n) return ''
    return n
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase()
  })
}

@Component({
  selector: 'um-avatar-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div class="avatar-group">
      <ng-content />
    </div>
  `,
})
export class UmAvatarGroup {
  readonly max = input<number | undefined>(undefined)
}
