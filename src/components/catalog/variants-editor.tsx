'use client'

import { Plus, Trash2 } from 'lucide-react'
import {
  type Control,
  type FieldErrors,
  useFieldArray,
  type UseFormRegister,
} from 'react-hook-form'

import { Button } from '@/components/ui/button'
import {
  FieldDescription,
  FieldError,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { DeviceFormInput } from '@/lib/validation/devices'

type VariantsEditorProps = {
  control: Control<DeviceFormInput>
  register: UseFormRegister<DeviceFormInput>
  errors: FieldErrors<DeviceFormInput>['variants']
  disabled: boolean
}

const VariantsEditor = ({
  control,
  register,
  errors,
  disabled,
}: VariantsEditorProps) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'variants',
  })

  return (
    <FieldSet>
      <FieldLegend>Variants</FieldLegend>
      <FieldDescription>
        Model numbers of this device, like regional or carrier versions.
      </FieldDescription>
      {fields.length > 0 && (
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-[1fr_1fr_2fr_auto]">
          <span className="text-muted-foreground text-xs">Model</span>
          <span className="text-muted-foreground text-xs max-sm:col-span-2">
            Region
          </span>
          <span className="text-muted-foreground col-span-2 text-xs max-sm:hidden">
            Notes
          </span>
          {fields.map((field, index) => {
            const rowErrors = errors?.[index]

            return (
              <div key={field.id} className="contents">
                <Input
                  aria-label={`Model of variant ${index + 1}`}
                  placeholder="M2101K6G"
                  className="font-mono"
                  aria-invalid={!!rowErrors?.model}
                  disabled={disabled}
                  {...register(`variants.${index}.model`)}
                />
                <Input
                  aria-label={`Region of variant ${index + 1}`}
                  placeholder="Global"
                  aria-invalid={!!rowErrors?.region}
                  disabled={disabled}
                  {...register(`variants.${index}.region`)}
                />
                {/* no celular as notas descem para a linha de baixo, com a lixeira */}
                <Input
                  aria-label={`Notes of variant ${index + 1}`}
                  placeholder="Notes"
                  className="max-sm:col-span-2"
                  aria-invalid={!!rowErrors?.notes}
                  disabled={disabled}
                  {...register(`variants.${index}.notes`)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove variant ${index + 1}`}
                  className="max-sm:mb-2"
                  disabled={disabled}
                  onClick={() => remove(index)}
                >
                  <Trash2 />
                </Button>
                {rowErrors && (
                  <FieldError
                    className="col-span-full"
                    errors={[
                      rowErrors.model,
                      rowErrors.region,
                      rowErrors.notes,
                    ]}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}
      <FieldError errors={[errors?.root, errors]} />
      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => append({ model: '', region: '', notes: '' })}
        >
          <Plus />
          Add variant
        </Button>
      </div>
    </FieldSet>
  )
}

export { VariantsEditor }
