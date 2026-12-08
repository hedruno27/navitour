import { Platform } from 'react-native';

// Pase Premium: pago único de 30 días por Google Play Billing / App Store (PRD).
// PENDIENTE: integrar la tienda (requiere development build). Mientras tanto la compra
// siempre falla con 'billing-unavailable', para poder probar el estado de pago fallido.

export const PREMIUM_PRICE = 9.9;
export const PREMIUM_DAYS = 30;

export type Store = { store: 'Google Play' | 'App Store'; otherDevice: 'iPhone' | 'Android'; otherStore: 'App Store' | 'Google Play' };

/** Tienda de esta plataforma y la de la otra, para «En iPhone pagas con App Store». */
export function currentStore(): Store {
  return Platform.OS === 'ios'
    ? { store: 'App Store', otherDevice: 'Android', otherStore: 'Google Play' }
    : { store: 'Google Play', otherDevice: 'iPhone', otherStore: 'App Store' };
}

export class PurchaseError extends Error {
  constructor(public code: 'billing-unavailable' | 'cancelled' | 'declined') {
    super(code);
  }
}

export async function purchasePremium(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  throw new PurchaseError('billing-unavailable');
}

export async function restorePurchase(): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return false;
}

/** Si el usuario tiene el Pase activo. PENDIENTE: leer de la tienda / Firebase. */
export function usePremium(): boolean {
  return false;
}
