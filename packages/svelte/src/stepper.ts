export { default as Stepper } from './Stepper.svelte'
export { default as StepperItem } from './StepperItem.svelte'
import type { ComponentProps } from 'svelte'
import type StepperComponent from './Stepper.svelte'
export type StepperProps = ComponentProps<typeof StepperComponent>
import type StepperItemComponent from './StepperItem.svelte'
export type StepperItemProps = ComponentProps<typeof StepperItemComponent>
