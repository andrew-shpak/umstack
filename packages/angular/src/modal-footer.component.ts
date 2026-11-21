import { Component } from '@angular/core'

@Component({
  selector: 'um-mdl-footer',
  standalone: true,
  host: { class: 'modal-footer' },
  template: '<ng-content />',
})
export class UmModalFooter {}
