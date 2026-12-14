'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'

import { Badge } from '@/components/ui/badge'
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
import { Separator } from '@/components/ui/separator'
import { defaultSpecs } from '@/lib/specs'
import {
  type DeviceFormInput,
  deviceFormSchema,
} from '@/lib/validation/devices'

import { saveDevice } from '../_actions/devices'
import type { BrandOption, DeviceRow } from '../_lib/queries'
import { reviewHint, savedMessage } from '../_lib/review-hint'
import { submitAction } from '../_lib/submit-action'
import { SpecsEditor } from './specs-editor'
import { VariantsEditor } from './variants-editor'

// valores do form: o banco guarda null, os inputs trabalham com ''. Brand que
// saiu das opções (ex.: rejeitada) começa vazia para ser escolhida de novo
const toFormValues = (
  device: DeviceRow | undefined,
  brandOptions: BrandOption[],
): DeviceFormInput => ({
  brandId: brandOptions.some(({ id }) => id === device?.brandId)
    ? (device?.brandId ?? '')
    : '',
  marketName: device?.marketName ?? '',
  codename: device?.codename ?? '',
  soc: device?.soc ?? '',
  releaseYear: device?.releaseYear?.toString() ?? '',
  launchAndroid: device?.launchAndroid ?? '',
  lastOfficialAndroid: device?.lastOfficialAndroid ?? '',
  specs: device ? device.specs : defaultSpecs,
  variants:
    device?.variants.map(({ model, region, notes }) => ({
      model,
      region: region ?? '',
      notes: notes ?? '',
    })) ?? [],
})

type DeviceFormProps = {
  device?: DeviceRow
  brandOptions: BrandOption[]
  canReview: boolean
  onDone: () => void
}

const DeviceForm = ({
  device,
  brandOptions,
  canReview,
  onDone,
}: DeviceFormProps) => {
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<DeviceFormInput>({
    resolver: zodResolver(deviceFormSchema, undefined, { raw: true }),
    defaultValues: toFormValues(device, brandOptions),
  })

  const brandItems = brandOptions.map(({ id, name }) => ({
    value: id,
    label: name,
  }))

  const handleSave = async (data: DeviceFormInput) => {
    const saved = await submitAction(
      () => saveDevice(data, device?.id),
      setError,
      savedMessage('Device', canReview, !!device),
    )

    if (saved) onDone()
  }

  return (
    <form className="contents" onSubmit={handleSubmit(handleSave)}>
      <DialogBody className="flex flex-col gap-6">
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.brandId}>
            <FieldLabel htmlFor="device-brand">Brand</FieldLabel>
            <Controller
              control={control}
              name="brandId"
              render={({ field }) => (
                <Select
                  items={brandItems}
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? '')}
                  disabled={isSubmitting}
                >
                  <SelectTrigger
                    id="device-brand"
                    ref={field.ref}
                    className="w-full"
                    aria-invalid={!!errors.brandId}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Select a brand" />
                  </SelectTrigger>
                  <SelectContent>
                    {brandOptions.map(({ id, name, approvalStatus }) => (
                      <SelectItem key={id} value={id}>
                        {name}
                        {approvalStatus === 'pending' && (
                          <Badge variant="secondary">Pending</Badge>
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {!canReview && (
              <FieldDescription>
                Approved brands and your own pending ones.
              </FieldDescription>
            )}
            <FieldError errors={[errors.brandId]} />
          </Field>
          <Field data-invalid={!!errors.marketName}>
            <FieldLabel htmlFor="device-market-name">Market name</FieldLabel>
            <Input
              id="device-market-name"
              placeholder="Redmi Note 10 Pro"
              aria-invalid={!!errors.marketName}
              disabled={isSubmitting}
              {...register('marketName')}
            />
            <FieldError errors={[errors.marketName]} />
          </Field>
          <Field data-invalid={!!errors.codename}>
            <FieldLabel htmlFor="device-codename">Codename</FieldLabel>
            <Input
              id="device-codename"
              placeholder="sweet"
              className="font-mono"
              aria-invalid={!!errors.codename}
              disabled={isSubmitting}
              {...register('codename')}
            />
            <FieldError errors={[errors.codename]} />
          </Field>
          <Field data-invalid={!!errors.soc}>
            <FieldLabel htmlFor="device-soc">SoC</FieldLabel>
            <Input
              id="device-soc"
              placeholder="Snapdragon 732G"
              aria-invalid={!!errors.soc}
              disabled={isSubmitting}
              {...register('soc')}
            />
            <FieldError errors={[errors.soc]} />
          </Field>
          <Field data-invalid={!!errors.releaseYear}>
            <FieldLabel htmlFor="device-release-year">Release year</FieldLabel>
            <Input
              id="device-release-year"
              inputMode="numeric"
              placeholder="2021"
              aria-invalid={!!errors.releaseYear}
              disabled={isSubmitting}
              {...register('releaseYear')}
            />
            <FieldError errors={[errors.releaseYear]} />
          </Field>
          <Field data-invalid={!!errors.launchAndroid}>
            <FieldLabel htmlFor="device-launch-android">
              Launch Android
            </FieldLabel>
            <Input
              id="device-launch-android"
              placeholder="11"
              aria-invalid={!!errors.launchAndroid}
              disabled={isSubmitting}
              {...register('launchAndroid')}
            />
            <FieldError errors={[errors.launchAndroid]} />
          </Field>
          <Field data-invalid={!!errors.lastOfficialAndroid}>
            <FieldLabel htmlFor="device-last-android">
              Last official Android
            </FieldLabel>
            <Input
              id="device-last-android"
              placeholder="13"
              aria-invalid={!!errors.lastOfficialAndroid}
              disabled={isSubmitting}
              {...register('lastOfficialAndroid')}
            />
            <FieldError errors={[errors.lastOfficialAndroid]} />
          </Field>
        </FieldGroup>
        <Separator />
        <SpecsEditor
          control={control}
          register={register}
          errors={errors.specs}
          disabled={isSubmitting}
        />
        <Separator />
        <VariantsEditor
          control={control}
          register={register}
          errors={errors.variants}
          disabled={isSubmitting}
        />
      </DialogBody>
      <DialogFooter>
        <DialogClose
          render={<Button variant="outline" disabled={isSubmitting} />}
        >
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {device ? 'Save changes' : 'Submit'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type DeviceDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  device?: DeviceRow
  brandOptions: BrandOption[]
  canReview: boolean
}

const DeviceDialog = ({
  open,
  onOpenChange,
  device,
  brandOptions,
  canReview,
}: DeviceDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{device ? 'Edit device' : 'New device'}</DialogTitle>
          <DialogDescription>
            {reviewHint(canReview, !!device)}
          </DialogDescription>
        </DialogHeader>
        <DeviceForm
          device={device}
          brandOptions={brandOptions}
          canReview={canReview}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

export { DeviceDialog }
