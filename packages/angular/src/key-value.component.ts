import '@umstack/core/css/key-value'
import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core'
import type { KeyValueItemOptions, KeyValueOptions, Orientation } from '@umstack/core'

export type { KeyValueItemOptions, KeyValueOptions }

@Component({
  selector: 'dl[um-key-value]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'key-value',
    '[attr.data-orientation]': 'orientation() ?? null',
    '[attr.data-divided]': "divided() ? '' : null",
  },
  template: `<ng-content />`,
})
export class UmKeyValue {
  readonly orientation = input<Orientation | undefined>(undefined)
  readonly divided = input(false)
}

@Component({
  selector: 'div[um-key-value-item]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'key-value-item',
  },
  template: `
    <dt class="key-value-label">{{ label() }}</dt>
    <dd class="key-value-value"><ng-content /></dd>
  `,
})
export class UmKeyValueItem {
  readonly label = input.required<string>()
}
