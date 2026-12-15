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
import { defaultSpecs } from '@/lib/specs'
import type { DeviceFormInput } from '@/lib/validation/devices'

type SpecsEditorProps = {
  control: Control<DeviceFormInput>
  register: UseFormRegister<DeviceFormInput>
  errors: FieldErrors<DeviceFormInput>['specs']
  disabled: boolean
}

const specKey = ({ group, label }: { group: string; label: string }) =>
  `${group.trim().toLowerCase()}/${label.trim().toLowerCase()}`

const SpecsEditor = ({
  control,
  register,
  errors,
  disabled,
}: SpecsEditorProps) => {
  const { fields, append, remove } = useFieldArray({ control, name: 'specs' })

  // linhas do modelo padrão que não estão no form (salvar descarta as vazias,
  // então um device editado pode ter perdido algumas)
  const present = new Set(fields.map(specKey))
  const missingTemplate = defaultSpecs.filter(
    (spec) => !present.has(specKey(spec)),
  )

  const handleAddRow = () =>
    append({ group: fields.at(-1)?.group ?? '', label: '', value: '' })

  return (
    <FieldSet>
      <FieldLegend>Specs</FieldLegend>
      <FieldDescription>
        Rows without a value are discarded when you save.
      </FieldDescription>
      {fields.length > 0 && (
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-[1fr_1fr_1.5fr_auto]">
          <span className="text-muted-foreground text-xs">Section</span>
          <span className="text-muted-foreground text-xs max-sm:col-span-2">
            Label
          </span>
          <span className="text-muted-foreground col-span-2 text-xs max-sm:hidden">
            Value
          </span>
          {fields.map((field, index) => {
            const rowErrors = errors?.[index]

            return (
              <div key={field.id} className="contents">
                <Input
                  aria-label={`Section of row ${index + 1}`}
                  aria-invalid={!!rowErrors?.group}
                  disabled={disabled}
                  {...register(`specs.${index}.group`)}
                />
                <Input
                  aria-label={`Label of row ${index + 1}`}
                  aria-invalid={!!rowErrors?.label}
                  disabled={disabled}
                  {...register(`specs.${index}.label`)}
                />
                {/* no celular o valor desce para a linha de baixo, com a lixeira */}
                <Input
                  aria-label={`Value of row ${index + 1}`}
                  placeholder="Value"
                  className="max-sm:col-span-2"
                  aria-invalid={!!rowErrors?.value}
                  disabled={disabled}
                  {...register(`specs.${index}.value`)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove row ${index + 1}`}
                  className="max-sm:mb-2"
                  disabled={disabled}
                  onClick={() => remove(index)}
                >
                  <Trash2 />
                </Button>
                {rowErrors && (
                  <FieldError
                    className="col-span-full"
                    errors={[rowErrors.group, rowErrors.label, rowErrors.value]}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}
      <FieldError errors={[errors?.root, errors]} />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={handleAddRow}
        >
          <Plus />
          Add row
        </Button>
        {missingTemplate.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={() => append(missingTemplate)}
          >
            Add template rows
          </Button>
        )}
      </div>
    </FieldSet>
  )
}

export { SpecsEditor }
