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
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { ReleaseFormInput } from '@/lib/validation/releases'

type FilesEditorProps = {
  control: Control<ReleaseFormInput>
  register: UseFormRegister<ReleaseFormInput>
  errors: FieldErrors<ReleaseFormInput>['files']
  disabled: boolean
}

const emptyFile = { name: '', url: '', mirrorUrl: '', sha256: '', size: '' }

// cada arquivo num card, com os campos em grade (são 5, não cabem numa linha)
const FilesEditor = ({
  control,
  register,
  errors,
  disabled,
}: FilesEditorProps) => {
  const { fields, append, remove } = useFieldArray({ control, name: 'files' })

  return (
    <FieldSet>
      <FieldLegend>Files</FieldLegend>
      <FieldDescription>
        Downloads of this release, like the ROM zip and recovery image.
      </FieldDescription>
      {fields.map((field, index) => {
        const rowErrors = errors?.[index]
        const id = (name: string) => `release-file-${index}-${name}`

        return (
          <div
            key={field.id}
            className="ring-foreground/10 flex flex-col gap-4 rounded-xl p-4 ring-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">File {index + 1}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove file ${index + 1}`}
                disabled={disabled}
                onClick={() => remove(index)}
              >
                <Trash2 />
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!rowErrors?.name}>
                <FieldLabel htmlFor={id('name')}>File name</FieldLabel>
                <Input
                  id={id('name')}
                  placeholder="lineage-21.0-20261214-sweet.zip"
                  className="font-mono"
                  aria-invalid={!!rowErrors?.name}
                  disabled={disabled}
                  {...register(`files.${index}.name`)}
                />
                <FieldError errors={[rowErrors?.name]} />
              </Field>
              <Field data-invalid={!!rowErrors?.size}>
                <FieldLabel htmlFor={id('size')}>Size (bytes)</FieldLabel>
                <Input
                  id={id('size')}
                  inputMode="numeric"
                  placeholder="1288490188"
                  aria-invalid={!!rowErrors?.size}
                  disabled={disabled}
                  {...register(`files.${index}.size`)}
                />
                <FieldError errors={[rowErrors?.size]} />
              </Field>
              <Field data-invalid={!!rowErrors?.url}>
                <FieldLabel htmlFor={id('url')}>URL</FieldLabel>
                <Input
                  id={id('url')}
                  type="url"
                  placeholder="https://sourceforge.net/projects/..."
                  aria-invalid={!!rowErrors?.url}
                  disabled={disabled}
                  {...register(`files.${index}.url`)}
                />
                <FieldError errors={[rowErrors?.url]} />
              </Field>
              <Field data-invalid={!!rowErrors?.mirrorUrl}>
                <FieldLabel htmlFor={id('mirror')}>Mirror URL</FieldLabel>
                <Input
                  id={id('mirror')}
                  type="url"
                  placeholder="https://..."
                  aria-invalid={!!rowErrors?.mirrorUrl}
                  disabled={disabled}
                  {...register(`files.${index}.mirrorUrl`)}
                />
                <FieldError errors={[rowErrors?.mirrorUrl]} />
              </Field>
              <Field
                data-invalid={!!rowErrors?.sha256}
                className="sm:col-span-2"
              >
                <FieldLabel htmlFor={id('sha256')}>SHA-256</FieldLabel>
                <Input
                  id={id('sha256')}
                  className="font-mono"
                  aria-invalid={!!rowErrors?.sha256}
                  disabled={disabled}
                  {...register(`files.${index}.sha256`)}
                />
                <FieldError errors={[rowErrors?.sha256]} />
              </Field>
            </div>
          </div>
        )
      })}
      <FieldError errors={[errors?.root, errors]} />
      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => append(emptyFile)}
        >
          <Plus />
          Add file
        </Button>
      </div>
    </FieldSet>
  )
}

export { FilesEditor }
