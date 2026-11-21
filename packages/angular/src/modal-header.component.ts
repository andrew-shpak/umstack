import { Component } from '@angular/core'

@Component({
  selector: 'um-mdl-header',
  standalone: true,
  host: { class: 'modal-header' },
  template: '<ng-content />',
})
export class UmModalHeader {}
