'use client'

import { Checkbox } from '@/components/ui/checkbox'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'

import type { ProjectOption } from '../_lib/queries'

type Variant = ProjectOption['device']['variants'][number]

type VariantsPickerProps = {
  // undefined: nenhum project escolhido ainda
  variants?: Variant[]
  value: string[]
  onChange: (value: string[]) => void
  error?: { message?: string }
  disabled: boolean
}

const VariantsPicker = ({
  variants,
  value,
  onChange,
  error,
  disabled,
}: VariantsPickerProps) => {
  const toggle = (id: string, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter((v) => v !== id))

  const hint = !variants
    ? 'Select a project to list the variants of its device.'
    : variants.length === 0
      ? 'The project device has no approved variants.'
      : 'Model numbers this release was built and tested for.'

  return (
    <FieldSet>
      <FieldLegend>Supported variants</FieldLegend>
      <FieldDescription>{hint}</FieldDescription>
      {variants && variants.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {variants.map(({ id, model, region }) => (
            <Field key={id} orientation="horizontal">
              <Checkbox
                id={`release-variant-${id}`}
                checked={value.includes(id)}
                onCheckedChange={(checked) => toggle(id, checked)}
                disabled={disabled}
              />
              <FieldLabel
                htmlFor={`release-variant-${id}`}
                className="font-normal"
              >
                <span className="font-mono">{model}</span>
                {region && (
                  <span className="text-muted-foreground">{region}</span>
                )}
              </FieldLabel>
            </Field>
          ))}
        </div>
      )}
      <FieldError errors={[error]} />
    </FieldSet>
  )
}

export { VariantsPicker }
