'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'

import { setUserRole } from '@/actions/users'
import { type UserRole, userRoles } from '@/auth/roles'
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
  FieldLabel,
} from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { roleLabels } from '@/lib/labels'
import { submitterLabel } from '@/lib/submitter-label'
import { type RoleFormInput, roleFormSchema } from '@/lib/validation/users'

import type { UserRow } from '../_lib/queries'

const roleItems = userRoles.map((value) => ({
  value,
  label: roleLabels[value],
}))

const roleHints: Record<UserRole, string> = {
  user: 'Browses, comments, reports bugs and requests devices.',
  maintainer:
    'Also manages their own projects, releases and bugs, and submits to the catalog.',
  admin:
    'Full access: approvals, catalog, users, notices and comment moderation.',
}

// cargo desconhecido ou vazio conta como user
const currentRole = (role: string | null): UserRole =>
  userRoles.find((value) => value === role) ?? 'user'

type RoleFormProps = {
  user: UserRow
  onDone: () => void
}

const RoleForm = ({ user, onDone }: RoleFormProps) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    setError,
  } = useForm<RoleFormInput>({
    resolver: zodResolver(roleFormSchema, undefined, { raw: true }),
    defaultValues: { role: currentRole(user.role) },
  })

  const { mutate, isPending } = useActionMutation({
    action: (data: RoleFormInput) => setUserRole(user.id, data),
    successMessage: 'Role updated.',
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <Field data-invalid={!!errors.role}>
          <FieldLabel htmlFor="user-role">Role</FieldLabel>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <>
                <Select
                  items={roleItems}
                  value={field.value}
                  onValueChange={(value) => value && field.onChange(value)}
                  disabled={isPending}
                >
                  <SelectTrigger
                    id="user-role"
                    ref={field.ref}
                    className="w-full"
                    onBlur={field.onBlur}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roleItems.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription>{roleHints[field.value]}</FieldDescription>
              </>
            )}
          />
          <FieldError errors={[errors.role]} />
        </Field>
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isPending} />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          Save role
        </Button>
      </DialogFooter>
    </form>
  )
}

type RoleDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  user?: UserRow
}

const RoleDialog = ({ open, onOpenChange, user }: RoleDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change role</DialogTitle>
          <DialogDescription>
            {user &&
              `${submitterLabel(user)} (${user.email}). Takes effect on their next request.`}
          </DialogDescription>
        </DialogHeader>
        {user && (
          <RoleForm
            key={user.id}
            user={user}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

export { currentRole, RoleDialog }
