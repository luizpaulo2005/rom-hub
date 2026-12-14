import type { Spec } from '@/db/schema'

// modelo com que o formulário de device abre; linhas sem valor são
// descartadas ao salvar
const specTemplate: Record<string, string[]> = {
  Platform: ['Chipset', 'CPU', 'GPU'],
  Memory: ['RAM', 'Storage', 'Card slot'],
  Display: ['Size', 'Resolution', 'Type', 'Refresh rate'],
  Camera: ['Rear', 'Front'],
  Connectivity: ['Network', 'Wi-Fi', 'Bluetooth', 'NFC', 'USB'],
  Battery: ['Capacity', 'Charging'],
}

const defaultSpecs: Spec[] = Object.entries(specTemplate).flatMap(
  ([group, labels]) => labels.map((label) => ({ group, label, value: '' })),
)

export { defaultSpecs }
