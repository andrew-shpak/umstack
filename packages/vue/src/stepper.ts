export { default as Stepper } from './Stepper.vue'
export { default as StepperItem } from './StepperItem.vue'
import type StepperComponent from './Stepper.vue'
export type StepperProps = InstanceType<typeof StepperComponent>['$props']
import type StepperItemComponent from './StepperItem.vue'
export type StepperItemProps = InstanceType<
  typeof StepperItemComponent
>['$props']
