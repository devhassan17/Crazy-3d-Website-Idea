export type DepartmentId = 'atrium' | 'footwear' | 'tech' | 'horology' | 'fragrance';

export type ProductModelType =
  | 'sneaker_runner'
  | 'sneaker_high'
  | 'sneaker_minimal'
  | 'headphones'
  | 'speaker'
  | 'camera'
  | 'watch_sport'
  | 'watch_dress'
  | 'sunglasses'
  | 'fragrance_faceted'
  | 'fragrance_cylinder'
  | 'diffuser';

export interface ProductColorway {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  metalness?: number;
  roughness?: number;
}

export interface StoreProduct {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  department: Exclude<DepartmentId, 'atrium'>;
  modelType: ProductModelType;
  price: number;
  compareAtPrice?: number;
  badge?: string;
  rating: number;
  reviewCount: number;
  stock: number;
  description: string;
  specs: { label: string; value: string }[];
  sizes: string[];
  colorways: ProductColorway[];
  display: {
    position: [number, number, number];
    rotationY: number;
    focusCam: [number, number, number];
    focusTarget: [number, number, number];
    hasVitrine?: boolean;
    floatAnimation?: boolean;
  };
}

export interface DepartmentZone {
  id: DepartmentId;
  name: string;
  shortName: string;
  subtitle: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  accentColor: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  sku: string;
  department: Exclude<DepartmentId, 'atrium'>;
  colorway: ProductColorway;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface CompletedOrder {
  orderId: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  shippingMethod: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

export type LightingMood = 'daylight' | 'night' | 'studio';
export type GraphicsQuality = 'ultra' | 'balanced' | 'performance';
export type NavigationMode = 'guided' | 'freewalk';

export type ActiveModal =
  | null
  | 'welcome'
  | 'product_studio'
  | 'catalog_search'
  | 'cart_drawer'
  | 'wishlist_drawer'
  | 'checkout'
  | 'orders'
  | 'commission';
