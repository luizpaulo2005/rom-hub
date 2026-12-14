import type { brands, devices, deviceVariants, roms } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'

// action que salva o form: sem id cria, com id edita. Submissions e o
// catálogo do admin passam actions diferentes para os mesmos dialogs
type CatalogSave<T> = (input: T, id?: string) => Promise<ActionResult>

type Brand = typeof brands.$inferSelect
type Device = typeof devices.$inferSelect
type DeviceVariant = typeof deviceVariants.$inferSelect
type Rom = typeof roms.$inferSelect

type BrandItem = Pick<Brand, 'id' | 'name' | 'slug'>

type VariantFields = Pick<DeviceVariant, 'model' | 'region' | 'notes'>

type DeviceItem = Pick<
  Device,
  | 'id'
  | 'brandId'
  | 'marketName'
  | 'codename'
  | 'soc'
  | 'releaseYear'
  | 'launchAndroid'
  | 'lastOfficialAndroid'
  | 'specs'
> & { variants?: VariantFields[] }

type VariantItem = Pick<DeviceVariant, 'id' | 'deviceId'> & VariantFields

type RomItem = Pick<Rom, 'id' | 'name' | 'slug' | 'website' | 'sourceRepo'>

type BrandOption = Pick<Brand, 'id' | 'name' | 'approvalStatus'>

type DeviceOption = Pick<Device, 'id' | 'marketName' | 'codename'>

export {
  type BrandItem,
  type BrandOption,
  type CatalogSave,
  type DeviceItem,
  type DeviceOption,
  type RomItem,
  type VariantItem,
}
