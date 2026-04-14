import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'

@Component({
  selector: 'um-mdl-body',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-modal-body>
      <ng-content />
    </um-modal-body>
  `,
})
export class UmModalBodyComponent {}
