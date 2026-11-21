import { Component } from '@angular/core'

@Component({
  selector: 'um-mdl-body',
  standalone: true,
  host: { class: 'modal-body' },
  template: '<ng-content />',
})
export class UmModalBody {}
