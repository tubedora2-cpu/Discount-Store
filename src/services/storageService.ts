import { BUNDLED_IMAGE_MAP, SEED_ORDERS, SEED_PRODUCTS } from '../data/seedData';
import { CartItem, Order, OrderStatus, Product } from '../types/store';

function resolveBundledImage(url: string): string {
  return BUNDLED_IMAGE_MAP[url] ?? url;
}

const STORAGE_KEYS = {
  PRODUCTS: 'discount_store_products_pkr_v1',
  ORDERS: 'discount_store_orders_pkr_v1',
  CART: 'discount_store_cart_pkr_v1',
  PROMO: 'discount_store_promo_pkr_v1',
  NEWSLETTER: 'discount_store_newsletter_v1',
  ADMIN_AUTH: 'discount_store_admin_auth_v1',
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Clean repository abstraction backed by localStorage.
 * Designed so methods can later delegate to Shopify Storefront/Admin APIs,
 * REST endpoints, or a cloud database with zero UI component changes.
 */
export const storeRepository = {
  // Products
  getProducts(): Product[] {
    const existing = safeParse<Product[] | null>(
      localStorage.getItem(STORAGE_KEYS.PRODUCTS),
      null
    );
    if (!existing || !Array.isArray(existing) || existing.length === 0) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(SEED_PRODUCTS));
      return SEED_PRODUCTS;
    }
    return existing.map((p) => ({
      ...p,
      imageUrl: resolveBundledImage(p.imageUrl),
    }));
  },

  saveProducts(products: Product[]): void {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  },

  resetToSeed(): { products: Product[]; orders: Order[] } {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(SEED_PRODUCTS));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(SEED_ORDERS));
    return { products: SEED_PRODUCTS, orders: SEED_ORDERS };
  },

  // Orders
  getOrders(): Order[] {
    const existing = safeParse<Order[] | null>(
      localStorage.getItem(STORAGE_KEYS.ORDERS),
      null
    );
    if (!existing || !Array.isArray(existing)) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(SEED_ORDERS));
      return SEED_ORDERS;
    }
    return existing.map((o) => ({
      ...o,
      items: o.items.map((item) => ({
        ...item,
        imageUrl: resolveBundledImage(item.imageUrl),
      })),
    }));
  },

  saveOrders(orders: Order[]): void {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  },

  updateOrderStatus(orders: Order[], orderId: string, status: OrderStatus): Order[] {
    const updated = orders.map((order) =>
      order.id === orderId
        ? { ...order, status, updatedAt: new Date().toISOString() }
        : order
    );
    this.saveOrders(updated);
    return updated;
  },

  // Cart
  getCart(): CartItem[] {
    const items = safeParse<CartItem[]>(localStorage.getItem(STORAGE_KEYS.CART), []);
    return items.map((item) => ({
      ...item,
      imageUrl: resolveBundledImage(item.imageUrl),
    }));
  },

  saveCart(cart: CartItem[]): void {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  },

  getPromoCode(): string {
    return localStorage.getItem(STORAGE_KEYS.PROMO) || '';
  },

  savePromoCode(code: string): void {
    if (code) {
      localStorage.setItem(STORAGE_KEYS.PROMO, code);
    } else {
      localStorage.removeItem(STORAGE_KEYS.PROMO);
    }
  },

  // Newsletter
  getNewsletterEmail(): string | null {
    return localStorage.getItem(STORAGE_KEYS.NEWSLETTER);
  },

  saveNewsletterEmail(email: string): void {
    localStorage.setItem(STORAGE_KEYS.NEWSLETTER, email);
  },

  // Admin session
  isAdminUnlocked(): boolean {
    return sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
  },

  setAdminUnlocked(unlocked: boolean): void {
    if (unlocked) {
      sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
    }
  },
};

/**
 * Reads a user-selected image file from disk and compresses/resizes it via canvas
 * so product photos display crisply while fitting comfortably inside localStorage.
 */
export function processUploadedImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WEBP).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read the selected file.'));
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error('Uploaded image appears corrupted.'));
      img.onload = () => {
        const maxWidth = 960;
        const maxHeight = 720;
        let { width, height } = img;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.84);
        resolve(compressed);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
