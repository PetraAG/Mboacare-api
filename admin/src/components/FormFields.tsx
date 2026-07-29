import type { ChangeEventHandler, ReactNode } from 'react'

const fieldClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600'

export function FieldLabel(props: {
  label: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="text-slate-600">
        {props.label}
        {props.required ? <span className="text-red-500"> *</span> : null}
      </span>
      {props.children}
    </label>
  )
}

export function FieldInput(props: {
  value?: string
  defaultValue?: string
  type?: string
  required?: boolean
  placeholder?: string
  accept?: string
  onChange?: ChangeEventHandler<HTMLInputElement>
}) {
  return <input className={fieldClass} {...props} />
}

export function FieldArea(props: {
  value?: string
  required?: boolean
  rows?: number
  placeholder?: string
  onChange?: ChangeEventHandler<HTMLTextAreaElement>
}) {
  return <textarea className={fieldClass} {...props} />
}

export function FormActions(props: {
  onCancel: () => void
  loading?: boolean
  submitLabel?: string
}) {
  const submitLabel = props.submitLabel ?? 'Save'
  return (
    <div className="sticky bottom-0 -mx-4 mt-4 flex gap-2 border-t border-slate-200 bg-white px-4 py-3 sm:-mx-5 sm:px-5">
      <button
        type="button"
        onClick={props.onCancel}
        className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={props.loading}
        className="flex-1 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
      >
        {props.loading ? 'Saving…' : submitLabel}
      </button>
    </div>
  )
}
