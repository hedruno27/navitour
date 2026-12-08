import type { Place } from '@/types/place';

// DATOS DE EJEMPLO para desarrollo, mientras no exista la API de lugares.
// Los lugares reales vienen del backend (PostgreSQL vía database/seeds), nunca del cliente.
export const MOCK_CITY = 'Puno';

export const MOCK_PLACES: Place[] = [
  {
    id: 'muelle-puno',
    icon: 'boat',
    name: { es: 'Muelle de Puno', en: 'Puno Pier' },
    context: { es: 'Botes a las islas Uros', en: 'Boats to the Uros islands' },
    minutes: 12,
    keywords: ['muelle', 'pier', 'port', 'puerto', 'uros', 'bote', 'boat', 'lancha', 'titicaca'],
  },
  {
    id: 'kuntur-wasi',
    icon: 'mountain',
    name: { es: 'Mirador Kuntur Wasi', en: 'Kuntur Wasi Lookout' },
    context: { es: 'Vista de la bahía', en: 'Bay views' },
    minutes: 18,
    keywords: ['mirador', 'lookout', 'viewpoint', 'condor', 'kuntur', 'wasi'],
  },
  {
    id: 'terminal-terrestre',
    icon: 'bus',
    name: { es: 'Terminal Terrestre', en: 'Bus Terminal' },
    context: { es: 'Buses interprovinciales', en: 'Long-distance buses' },
    minutes: 9,
    keywords: ['terminal', 'bus', 'buses', 'station', 'estación', 'cusco', 'arequipa'],
  },
  {
    id: 'plaza-armas-puno',
    icon: 'pin',
    name: { es: 'Plaza de Armas', en: 'Main Square' },
    context: { es: 'Catedral y centro histórico', en: 'Cathedral and old town' },
    minutes: 6,
    keywords: ['plaza', 'armas', 'square', 'catedral', 'cathedral', 'centro', 'downtown'],
  },
  {
    id: 'arco-deustua',
    icon: 'pin',
    name: { es: 'Arco Deustua', en: 'Deustua Arch' },
    context: { es: 'Monumento y mirador', en: 'Monument and viewpoint' },
    minutes: 8,
    keywords: ['arco', 'arch', 'deustua', 'monumento', 'monument'],
  },
];
