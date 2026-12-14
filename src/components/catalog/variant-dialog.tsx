'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useActionMutation } from '@/hooks/use-action-mutation'
import {
  standaloneVariantFormSchema,
  type VariantFormInput,
} from '@/lib/validation/devices'

import type { CatalogSave, DeviceOption, VariantItem } from './types'

type VariantFormProps = {
  variant?: VariantItem
  deviceOptions: DeviceOption[]
  save: CatalogSave<VariantFormInput>
  successMessage: string
  onDone: () => void
}

const VariantForm = ({
  variant,
  deviceOptions,
  save,
  successMessage,
  onDone,
}: VariantFormProps) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<VariantFormInput>({
    resolver: zodResolver(standaloneVariantFormSchema, undefined, {
      raw: true,
    }),
    defaultValues: {
      deviceId: variant?.deviceId ?? '',
      model: variant?.model ?? '',
      region: variant?.region ?? '',
      notes: variant?.notes ?? '',
    },
  })

  const deviceItems = deviceOptions.map(({ id, marketName, codename }) => ({
    value: id,
    label: `${marketName} (${codename})`,
  }))

  const { mutate, isPending } = useActionMutation({
    action: (data: VariantFormInput) => save(data, variant?.id),
    successMessage,
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <FieldGroup>
          <Field data-invalid={!!errors.deviceId}>
            <FieldLabel htmlFor="variant-device">Device</FieldLabel>
            <Controller
              control={control}
              name="deviceId"
              render={({ field }) => (
                <Select
                  items={deviceItems}
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? '')}
                  disabled={isPending}
                >
                  <SelectTrigger
                    id="variant-device"
                    ref={field.ref}
                    className="w-full"
                    aria-invalid={!!errors.deviceId}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Select a device" />
                  </SelectTrigger>
                  <SelectContent>
                    {deviceOptions.map(({ id, marketName, codename }) => (
                      <SelectItem key={id} value={id}>
                        {marketName}
                        <span className="text-muted-foreground font-mono">
                          {codename}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldDescription>
              {deviceOptions.length > 0
                ? 'Only approved devices. Variants of devices under review are edited in the device itself.'
                : 'There are no approved devices yet. Add variants in the device form instead.'}
            </FieldDescription>
            <FieldError errors={[errors.deviceId]} />
          </Field>
          <Field data-invalid={!!errors.model}>
            <FieldLabel htmlFor="variant-model">Model</FieldLabel>
            <Input
              id="variant-model"
              placeholder="M2101K6G"
              className="font-mono"
              aria-invalid={!!errors.model}
              disabled={isPending}
              {...register('model')}
            />
            <FieldError errors={[errors.model]} />
          </Field>
          <Field data-invalid={!!errors.region}>
            <FieldLabel htmlFor="variant-region">Region</FieldLabel>
            <Input
              id="variant-region"
              placeholder="Global"
              aria-invalid={!!errors.region}
              disabled={isPending}
              {...register('region')}
            />
            <FieldError errors={[errors.region]} />
          </Field>
          <Field data-invalid={!!errors.notes}>
            <FieldLabel htmlFor="variant-notes">Notes</FieldLabel>
            <Textarea
              id="variant-notes"
              aria-invalid={!!errors.notes}
              disabled={isPending}
              {...register('notes')}
            />
            <FieldError errors={[errors.notes]} />
          </Field>
        </FieldGroup>
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isPending} />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {variant ? 'Save changes' : 'Submit'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type VariantDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  variant?: VariantItem
  deviceOptions: DeviceOption[]
  save: CatalogSave<VariantFormInput>
  description: string
  successMessage: string
}

const VariantDialog = ({
  open,
  onOpenChange,
  variant,
  deviceOptions,
  save,
  description,
  successMessage,
}: VariantDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{variant ? 'Edit variant' : 'New variant'}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <VariantForm
          variant={variant}
          deviceOptions={deviceOptions}
          save={save}
          successMessage={successMessage}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

export { VariantDialog }
