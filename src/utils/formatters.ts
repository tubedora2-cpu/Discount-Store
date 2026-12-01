export function formatCurrency(amount: number): string {
  const rounded = Math.round(amount);
  return `PKR ${new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(rounded)}`;
}

export function calculateDiscountPercent(regularPrice: number, salePrice: number): number {
  if (regularPrice <= 0 || salePrice >= regularPrice) return 0;
  return Math.round(((regularPrice - salePrice) / regularPrice) * 100);
}

export function formatShortDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function formatDateTime(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export const FREE_SHIPPING_THRESHOLD = 15000;
export const STANDARD_SHIPPING_FEE = 500;

export function evaluatePromoCode(
  code: string,
  subtotal: number
): { valid: boolean; code: string; rate: number; discountAmount: number; label: string } {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, code: '', rate: 0, discountAmount: 0, label: '' };
  }
  if (normalized === 'ARCHIVE15') {
    const discountAmount = Math.round(subtotal * 0.15);
    return {
      valid: true,
      code: 'ARCHIVE15',
      rate: 0.15,
      discountAmount,
      label: '15% extra archive discount',
    };
  }
  if (normalized === 'SAVE10') {
    const discountAmount = Math.round(subtotal * 0.1);
    return {
      valid: true,
      code: 'SAVE10',
      rate: 0.1,
      discountAmount,
      label: '10% extra discount',
    };
  }
  return { valid: false, code: normalized, rate: 0, discountAmount: 0, label: '' };
}
