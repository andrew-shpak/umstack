import '@umstack/core/css/timeline'
import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core'
import type { SemanticColor, TimelineItemOptions } from '@umstack/core'

export type { TimelineItemOptions }

export interface TimelineOptions {
  label?: string
}

@Component({
  selector: 'ol[um-timeline]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'timeline',
    role: 'list',
    '[attr.aria-label]': "label() || 'Timeline'",
  },
  template: `<ng-content />`,
})
export class UmTimeline {
  readonly label = input<string | undefined>(undefined)
}

@Component({
  selector: 'li[um-timeline-item]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'timeline-item',
    '[attr.title]': 'null',
    '[attr.aria-current]': "current() ? 'step' : null",
    '[attr.data-color]': 'color() ?? null',
  },
  template: `
    <span class="timeline-marker" aria-hidden="true"></span>
    <div class="timeline-title">{{ title() }}</div>
    @if (time()) {
      <time class="timeline-time" [attr.datetime]="dateTime() ?? null">{{ time() }}</time>
    }
    <div class="timeline-content"><ng-content /></div>
  `,
})
export class UmTimelineItem {
  readonly title = input.required<string>()
  readonly time = input<string | undefined>(undefined)
  readonly dateTime = input<string | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly current = input(false)
}
