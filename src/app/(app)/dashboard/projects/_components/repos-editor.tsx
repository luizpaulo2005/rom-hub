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
import type { ProjectFormInput } from '@/lib/validation/projects'

type ReposEditorProps = {
  control: Control<ProjectFormInput>
  register: UseFormRegister<ProjectFormInput>
  errors: FieldErrors<ProjectFormInput>['repos']
  disabled: boolean
}

const ReposEditor = ({
  control,
  register,
  errors,
  disabled,
}: ReposEditorProps) => {
  const { fields, append, remove } = useFieldArray({ control, name: 'repos' })

  return (
    <FieldSet>
      <FieldLegend>Repositories</FieldLegend>
      <FieldDescription>
        Sources of this build, like device tree, kernel and vendor.
      </FieldDescription>
      {fields.length > 0 && (
        <div className="grid grid-cols-[1fr_2fr_auto] gap-2">
          <span className="text-muted-foreground text-xs">Label</span>
          <span className="text-muted-foreground col-span-2 text-xs">URL</span>
          {fields.map((field, index) => {
            const rowErrors = errors?.[index]

            return (
              <div key={field.id} className="contents">
                <Input
                  aria-label={`Label of repository ${index + 1}`}
                  placeholder="Device tree"
                  aria-invalid={!!rowErrors?.label}
                  disabled={disabled}
                  {...register(`repos.${index}.label`)}
                />
                <Input
                  type="url"
                  aria-label={`URL of repository ${index + 1}`}
                  placeholder="https://github.com/..."
                  aria-invalid={!!rowErrors?.url}
                  disabled={disabled}
                  {...register(`repos.${index}.url`)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove repository ${index + 1}`}
                  disabled={disabled}
                  onClick={() => remove(index)}
                >
                  <Trash2 />
                </Button>
                {rowErrors && (
                  <FieldError
                    className="col-span-3"
                    errors={[rowErrors.label, rowErrors.url]}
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
          onClick={() => append({ label: '', url: '' })}
        >
          <Plus />
          Add repository
        </Button>
      </div>
    </FieldSet>
  )
}

export { ReposEditor }
