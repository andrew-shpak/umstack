import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  signal,
  viewChild,
  ElementRef,
  effect,
  inject,
  DestroyRef,
  TemplateRef,
} from '@angular/core'
import { NgTemplateOutlet } from '@angular/common'
import {
  cls,
  CopyController,
  SearchInputController,
  bindStepper,
  statDirectionLabels,
  statDirectionSymbols,
} from '@umstack/core'
import type {
  Size,
  Radius,
  Shadow,
  SemanticColor,
  Orientation,
  LabelPlacement,
  InputVariant,
  ButtonVariant,
  StatDirection,
  StatTone,
  CopyState,
} from '@umstack/core'
import '@umstack/core/css/stat'

let nextId = 0
@Component({
  selector: 'um-stat',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      role="group"
      [class]="cls('stat', p.class)"
      [attr.data-tone]="p.tone ?? 'default'"
      [attr.data-variant]="p.variant ?? 'card'"
      [attr.data-accent-value]="p.accentValue ? '' : undefined"
      [attr.data-disable-animation]="p.disableAnimation ? '' : undefined"
      [attr.aria-labelledby]="id + '-label'"
      [attr.aria-describedby]="describedBy"
    >
      @if (!!p.icon) {
        <span class="stat-icon" aria-hidden="true"
          ><ng-container [ngTemplateOutlet]="p.icon"
        /></span>
      }
      <div class="stat-body">
        <dl class="stat-metric">
          <dt class="stat-label" [id]="id + '-label'">{{ p.label }}</dt>
          <dd class="stat-value">{{ p.value }}</dd>
        </dl>
        @if (p.description != null) {
          <p class="stat-description" [id]="id + '-description'">
            {{ p.description }}
          </p>
        }
        @if (p.trend != null) {
          <p
            class="stat-trend"
            [id]="id + '-trend'"
            [attr.data-direction]="p.direction"
          >
            @if (p.direction) {
              <span class="stat-trend-symbol" aria-hidden="true">{{
                statDirectionSymbols[p.direction!]
              }}</span><span class="stat-trend-direction">{{
                statDirectionLabels[p.direction!]
              }}</span>
            }
            {{ p.trend }}
          </p>
        }
        @if (true) {
          <div class="stat-extra"><ng-content /></div>
        }
      </div>
    </div>
  `,
})
export class UmStat {
  readonly label = input.required<string>()
  readonly value = input.required<string | number>()
  readonly description = input<string | undefined>(undefined)
  readonly trend = input<string | undefined>(undefined)
  readonly direction = input<StatDirection | undefined>(undefined)
  readonly tone = input<StatTone | undefined>(undefined)
  readonly variant = input<'card' | 'metric' | 'panel' | undefined>(undefined)
  readonly accentValue = input<boolean | undefined>(false)
  readonly disableAnimation = input<boolean | undefined>(false)
  readonly icon = input<TemplateRef<unknown> | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)
  readonly id = `um-stat-${++nextId}`
  get describedBy() {
    return (
      [
        this.description() != null ? this.id + '-description' : '',
        this.trend() != null ? this.id + '-trend' : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined
    )
  }
  readonly cls = cls
  readonly statDirectionLabels = statDirectionLabels
  readonly statDirectionSymbols = statDirectionSymbols
  get p() {
    return {
      label: this.label(),
      value: this.value(),
      description: this.description(),
      trend: this.trend(),
      direction: this.direction(),
      tone: this.tone(),
      variant: this.variant(),
      accentValue: this.accentValue(),
      disableAnimation: this.disableAnimation(),
      icon: this.icon(),
      class: this.class(),
    }
  }
}
