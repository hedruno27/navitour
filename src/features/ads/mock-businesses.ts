import type { Business } from '@/types/business';

// DATOS DE EJEMPLO (ficticios, como en el paquete de diseño). Los anuncios reales vienen
// del backend (backend/functions/src/ads), nunca del cliente.
export const MOCK_BUSINESSES: Business[] = [
  {
    id: 'cafe-lago-sagrado',
    coordinate: [-70.0262, -15.8398],
    tier: 'featured',
    name: 'Café Lago Sagrado',
    category: { es: 'Café · Desayunos', en: 'Café · Breakfast' },
    hours: { es: 'Lun–Dom 7:00–21:00', en: 'Mon–Sun 7:00–21:00' },
    phone: '+51951000000',
    whatsapp: true,
    open: true,
    distanceMeters: 350,
    walkMinutes: 5,
    icon: 'cup',
    coupon: { percent: 10, code: 'NAVI10', until: { es: '31 dic', en: 'Dec 31' } },
  },
  {
    id: 'hostal-winay-puno',
    coordinate: [-70.0236, -15.8419],
    tier: 'basic',
    name: 'Hostal Wiñay Puno',
    category: { es: 'Hospedaje', en: 'Lodging' },
    hours: { es: 'Recepción 24 h', en: 'Reception 24 h' },
    phone: '+51951000000',
    whatsapp: true,
    open: true,
    distanceMeters: 350,
    walkMinutes: 5,
    icon: 'pin',
  },
];

export function getBusiness(id: string | undefined): Business | null {
  return MOCK_BUSINESSES.find((b) => b.id === id) ?? null;
}
