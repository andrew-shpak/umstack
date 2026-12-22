import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FieldsetHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import { CheckboxGroupState, cls, mergeAriaIds } from '@umstack/core'
import type { CheckboxGroupConfiguration, CheckboxGroupSnapshot } from '@umstack/core'
import { CheckboxGroupContext } from './checkbox-group-context.js'
import { observeFormReset } from './form-reset.js'
import { mergeRefs } from './merge-refs.js'
import '@umstack/core/css/checkbox-group'

export interface CheckboxGroupProps
  extends CheckboxGroupConfiguration,
    Omit<
      FieldsetHTMLAttributes<HTMLFieldSetElement>,
      'name' | 'color' | 'disabled' | 'onChange' | 'defaultValue'
    > {
  onValueChange?: (value: string[]) => void
  children?: ReactNode
  ref?: Ref<HTMLFieldSetElement>
}

export function CheckboxGroup(props: CheckboxGroupProps) {
  const {
    value,
    defaultValue,
    required,
    disabled,
    readOnly,
    validationBehavior,
    validationState,
    errorMessage,
    validate,
    name,
    label,
    description,
    orientation,
    color,
    size,
    radius,
    lineThrough,
    disableAnimation,
    className,
    children,
    ref,
    onValueChange,
    'aria-describedby': ariaDescribedby,
    ...rest
  } = props

  const rawId = useId()
  const helperId = `um-cg-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}-helper`
  const [state] = useState(() => new CheckboxGroupState())
  const [, setVersion] = useState(0)
  const [noValidate, setNoValidate] = useState(false)
  const fieldsetRef = useRef<HTMLFieldSetElement | null>(null)
  const inputsRef = useRef(new Set<(snapshot?: CheckboxGroupSnapshot) => void>())
  const onValueChangeRef = useRef(onValueChange)

  const currentOptions: CheckboxGroupConfiguration = {
    value,
    defaultValue,
    required,
    disabled,
    readOnly,
    validationState,
    errorMessage,
    validate,
    validationBehavior: validationBehavior ?? (noValidate ? 'aria' : 'native'),
    name,
    label,
    description,
    orientation,
    color,
    size,
    radius,
    lineThrough,
    disableAnimation,
  }

  state.update(currentOptions)

  const buildSnapshot = (options: CheckboxGroupConfiguration): CheckboxGroupSnapshot => {
    const invalid = state.invalid
    const helper = invalid ? state.error : options.description
    return {
      value: state.value,
      defaultValue: state.defaultValue,
      invalid,
      nativeError: state.nativeError,
      helper,
      helperId: helper ? helperId : undefined,
      options,
    }
  }

  const snapshot = buildSnapshot(currentOptions)
  const optionsRef = useRef(currentOptions)
  const snapshotRef = useRef(snapshot)

  useEffect(() => {
    onValueChangeRef.current = onValueChange
    optionsRef.current = currentOptions
    snapshotRef.current = snapshot
  })

  const syncInputs = useCallback((nextSnapshot?: CheckboxGroupSnapshot) => {
    const target = nextSnapshot ?? snapshotRef.current
    for (const sync of inputsRef.current) sync(target)
  }, [])

  useEffect(() => {
    syncInputs(snapshot)
  })

  const select = useCallback(
    (itemValue: string, checked: boolean) => {
      state.update(optionsRef.current)
      const next = state.select(itemValue, checked)
      if (!next) return
      const nextSnapshot = buildSnapshot(optionsRef.current)
      snapshotRef.current = nextSnapshot
      // Synchronize native input validity/checked state before owner callbacks run.
      syncInputs(nextSnapshot)
      setVersion(v => v + 1)
      onValueChangeRef.current?.(next)
    },
    [state, helperId, syncInputs],
  )

  const reportInvalid = useCallback(() => {
    state.reportInvalid()
    const nextSnapshot = buildSnapshot(optionsRef.current)
    snapshotRef.current = nextSnapshot
    syncInputs(nextSnapshot)
    setVersion(v => v + 1)
  }, [state, helperId, syncInputs])

  const register = useCallback((sync: (nextSnapshot?: CheckboxGroupSnapshot) => void) => {
    inputsRef.current.add(sync)
    sync(snapshotRef.current)
    return () => {
      inputsRef.current.delete(sync)
    }
  }, [])

  useEffect(() => {
    const form = fieldsetRef.current?.form
    if (!form) return
    const updateForm = () => setNoValidate(form.noValidate)
    updateForm()
    const observer = new MutationObserver(updateForm)
    observer.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
    const disconnectReset = observeFormReset(form, () => {
      state.reset()
      const nextSnapshot = buildSnapshot(optionsRef.current)
      snapshotRef.current = nextSnapshot
      syncInputs(nextSnapshot)
      setVersion(v => v + 1)
    })
    return () => {
      disconnectReset()
      observer.disconnect()
    }
  }, [state, helperId, syncInputs])

  const contextValue = useMemo(
    () => ({ snapshot, select, reportInvalid, register }),
    [snapshot, select, reportInvalid, register],
  )

  return (
    <CheckboxGroupContext value={contextValue}>
      <fieldset
        {...rest}
        ref={mergeRefs(fieldsetRef, ref)}
        className={cls('checkbox-group', className)}
        disabled={disabled}
        aria-describedby={mergeAriaIds(ariaDescribedby, snapshot.helperId)}
        data-invalid={snapshot.invalid ? 'true' : undefined}
        data-required={required ? 'true' : undefined}
        data-orientation={orientation}
      >
        {label && <legend className="checkbox-group-label">{label}</legend>}
        <div className="checkbox-group-options">{children}</div>
        {snapshot.helper && (
          <div id={helperId} className="checkbox-group-helper">
            {snapshot.helper}
          </div>
        )}
      </fieldset>
    </CheckboxGroupContext>
  )
}
