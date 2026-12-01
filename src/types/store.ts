export type ProductCategory = 'Audio' | 'Workspace' | 'Kitchen' | 'Carry' | 'Home';

export interface Product {
  id: string;
  sku: string;
  title: string;
  description: string;
  category: ProductCategory | string;
  regularPrice: number;
  salePrice: number;
  stock: number;
  imageUrl: string;
  variants: string[];
  tags: string[];
  featured: boolean;
  visible: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string; // unique per productId + variant
  productId: string;
  title: string;
  category: string;
  imageUrl: string;
  regularPrice: number;
  salePrice: number;
  variant: string;
  quantity: number;
  maxStock: number;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export type PaymentMethod = 'Credit Card' | 'Cash on Delivery' | 'Express Pay';

export interface OrderItem {
  productId: string;
  title: string;
  variant: string;
  quantity: number;
  unitPrice: number;
  regularPrice: number;
  imageUrl: string;
}

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  promoCode?: string;
  promoDiscount: number;
  shippingCost: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export type SortOption = 'featured' | 'biggest-discount' | 'price-asc' | 'price-desc' | 'newest';

export type AppView = 'storefront' | 'admin';
export type AdminTab = 'overview' | 'products' | 'orders';
