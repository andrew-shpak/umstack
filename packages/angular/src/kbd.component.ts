import '@umstack/core/css/kbd'
import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core'
import type { Size, KbdKey } from '@umstack/core'

const symbols: Record<KbdKey, string> = {
  command: '\u2318',
  shift: '\u21E7',
  ctrl: '\u2303',
  option: '\u2325',
  enter: '\u21B5',
  delete: '\u232B',
  escape: '\u238B',
  tab: '\u21E5',
  capslock: '\u21EA',
  up: '\u2191',
  right: '\u2192',
  down: '\u2193',
  left: '\u2190',
  pageup: '\u21DE',
  pagedown: '\u21DF',
  home: '\u2196',
  end: '\u2198',
  help: '?',
  space: '\u2423',
}

const labels: Record<KbdKey, string> = {
  command: 'Command',
  shift: 'Shift',
  ctrl: 'Control',
  option: 'Option',
  enter: 'Enter',
  delete: 'Delete',
  escape: 'Escape',
  tab: 'Tab',
  capslock: 'Caps Lock',
  up: 'Up',
  right: 'Right',
  down: 'Down',
  left: 'Left',
  pageup: 'Page Up',
  pagedown: 'Page Down',
  home: 'Home',
  end: 'End',
  help: 'Help',
  space: 'Space',
}

@Component({
  selector: 'um-kbd',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <kbd class="kbd" [attr.data-size]="size() || null">
      @for (key of keys(); track key) {
        <abbr class="kbd-abbr" [title]="getLabel(key)">{{ getSymbol(key) }}</abbr>
      }
      <ng-content />
    </kbd>
  `,
})
export class UmKbd {
  readonly size = input<Size | undefined>(undefined)
  readonly keys = input<KbdKey[]>([])

  getSymbol(key: KbdKey): string {
    return symbols[key]
  }

  getLabel(key: KbdKey): string {
    return labels[key]
  }
}
