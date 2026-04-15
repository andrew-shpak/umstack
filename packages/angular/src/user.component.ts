import '@umstack/core/css/user'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
} from '@angular/core'
import { UmAvatar } from './avatar.component.js'
import type { SemanticColor, Size, Radius } from '@umstack/core'

@Component({
  selector: 'um-user',
  standalone: true,
  imports: [UmAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div class="user">
      <um-avatar
        [name]="avatarName() || name()"
        [src]="avatarSrc()"
        [color]="avatarColor()"
        [size]="resolvedAvatarSize()"
        [radius]="avatarRadius()"
      />
      <div class="user-body">
        <span class="user-name">{{ name() }}</span>
        @if (description()) {
          <span class="user-description">{{ description() }}</span>
        }
      </div>
      <ng-content />
    </div>
  `,
})
export class UmUser {
  readonly name = input.required<string>()
  readonly description = input<string | undefined>(undefined)
  readonly avatarSrc = input<string | undefined>(undefined)
  readonly avatarName = input<string | undefined>(undefined)
  readonly avatarColor = input<SemanticColor | undefined>(undefined)
  readonly avatarSize = input<Size | undefined>(undefined)
  readonly avatarRadius = input<Radius | undefined>(undefined)

  protected readonly resolvedAvatarSize = computed(() => this.avatarSize() || 'sm' as Size)
}
