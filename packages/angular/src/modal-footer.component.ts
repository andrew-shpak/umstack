import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'

@Component({
  selector: 'um-mdl-footer',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-modal-footer>
      <ng-content />
    </um-modal-footer>
  `,
})
export class UmModalFooterComponent {}
