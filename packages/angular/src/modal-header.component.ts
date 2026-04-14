import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'

@Component({
  selector: 'um-mdl-header',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-modal-header>
      <ng-content />
    </um-modal-header>
  `,
})
export class UmModalHeaderComponent {}
