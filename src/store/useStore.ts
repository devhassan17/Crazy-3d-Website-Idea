import { create } from 'zustand';
import {
  ActiveModal,
  CartItem,
  CompletedOrder,
  DepartmentId,
  GraphicsQuality,
  LightingMood,
  NavigationMode,
  ProductColorway,
  StoreProduct
} from '../types';
import { DEPARTMENT_ZONES, STORE_PRODUCTS } from '../data/catalog';
import { playerState } from '../utils/playerState';
import { sounds } from '../utils/audio';

const STORAGE_CART_KEY = 'aether_flagship_cart_v1';
const STORAGE_WISHLIST_KEY = 'aether_flagship_wishlist_v1';
const STORAGE_ORDERS_KEY = 'aether_flagship_orders_v1';

const loadJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const saveJson = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
};

const DEFAULT_CART: CartItem[] = [
  {
    cartItemId: 'strata-x-runner__chalk-gold__EU 42',
    productId: 'strata-x-runner',
    name: 'No. 01 Low Runner',
    sku: 'FW-01',
    department: 'footwear',
    colorway: STORE_PRODUCTS[0].colorways[0],
    size: 'EU 42',
    quantity: 1,
    unitPrice: 340
  }
];

interface StoreState {
  // Navigation & Camera
  activeDepartment: DepartmentId;
  navigationMode: NavigationMode;
  focusedProductId: string | null;
  hoveredProductId: string | null;
  hasEnteredFlagship: boolean;

  // Live 3D Product Colorways (map productId -> colorwayId so changing color in UI updates the 3D showroom!)
  selectedColorways: Record<string, string>;
  setProductColorway: (productId: string, colorwayId: string) => void;

  // Camera Actions
  flyToDepartment: (dept: DepartmentId) => void;
  flyToProduct: (product: StoreProduct, openStudio?: boolean) => void;
  glideToFloorPoint: (x: number, z: number) => void;
  setNavigationMode: (mode: NavigationMode) => void;
  setHoveredProductId: (id: string | null) => void;
  enterFlagship: () => void;

  // Modals
  activeModal: ActiveModal;
  selectedProduct: StoreProduct | null;
  openModal: (modal: ActiveModal) => void;
  closeModal: () => void;
  inspectProduct: (product: StoreProduct) => void;

  // Visual / WebGL Engine Settings
  lightingMood: LightingMood;
  setLightingMood: (mood: LightingMood) => void;
  graphicsQuality: GraphicsQuality;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  isAudioMuted: boolean;
  toggleAudio: () => void;
  showPerfBadge: boolean;
  togglePerfBadge: () => void;

  // E-Commerce Cart, Wishlist, Promo & Orders
  cartItems: CartItem[];
  wishlistIds: string[];
  orders: CompletedOrder[];
  promoCode: string;
  discountPercent: number;
  toastMessage: string | null;

  addToCart: (product: StoreProduct, colorway: ProductColorway, size: string, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  placeOrder: (details: {
    customerName: string;
    customerEmail: string;
    shippingAddress: string;
    shippingMethod: string;
  }) => CompletedOrder;
  getCartTotals: () => {
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    total: number;
    itemCount: number;
    freeShippingRemaining: number;
  };
  showToast: (msg: string) => void;
}

const initialColorways: Record<string, string> = {};
for (const p of STORE_PRODUCTS) {
  initialColorways[p.id] = p.colorways[0].id;
}

export const useStore = create<StoreState>((set, get) => ({
  activeDepartment: 'atrium',
  navigationMode: 'freewalk',
  focusedProductId: null,
  hoveredProductId: null,
  hasEnteredFlagship: false,
  selectedColorways: initialColorways,

  setProductColorway: (productId, colorwayId) => {
    sounds.playClick();
    set((s) => ({
      selectedColorways: { ...s.selectedColorways, [productId]: colorwayId }
    }));
  },

  flyToDepartment: (dept) => {
    const zone = DEPARTMENT_ZONES.find((z) => z.id === dept);
    if (!zone) return;
    sounds.playClick();
    playerState.targetCamX = zone.cameraPos[0];
    playerState.targetCamY = zone.cameraPos[1];
    playerState.targetCamZ = zone.cameraPos[2];
    playerState.targetLookX = zone.cameraTarget[0];
    playerState.targetLookY = zone.cameraTarget[1];
    playerState.targetLookZ = zone.cameraTarget[2];

    const dx = zone.cameraTarget[0] - zone.cameraPos[0];
    const dz = zone.cameraTarget[2] - zone.cameraPos[2];
    const yaw = Math.atan2(-dx, -dz);
    playerState.targetYaw = yaw;
    playerState.targetPitch = -0.04;

    set({
      activeDepartment: dept,
      focusedProductId: null,
      activeModal: null
    });
  },

  flyToProduct: (product, openStudio = true) => {
    sounds.playClick();
    const { focusCam, focusTarget } = product.display;
    playerState.targetCamX = focusCam[0];
    playerState.targetCamY = focusCam[1];
    playerState.targetCamZ = focusCam[2];
    playerState.targetLookX = focusTarget[0];
    playerState.targetLookY = focusTarget[1];
    playerState.targetLookZ = focusTarget[2];

    const dx = focusTarget[0] - focusCam[0];
    const dz = focusTarget[2] - focusCam[2];
    playerState.targetYaw = Math.atan2(-dx, -dz);
    playerState.targetPitch = -0.06;

    set({
      activeDepartment: product.department,
      focusedProductId: product.id,
      selectedProduct: product,
      activeModal: openStudio ? 'product_studio' : null
    });
  },

  glideToFloorPoint: (x, z) => {
    // Clamp inside circular navigable rotunda gallery (radius 11.8m)
    let clampedX = x;
    let clampedZ = z;
    const radial = Math.hypot(clampedX, clampedZ);
    if (radial > 11.6) {
      clampedX = (clampedX / radial) * 11.6;
      clampedZ = (clampedZ / radial) * 11.6;
    }

    // Keep outside the circular central olive-tree reflection pool (center [0, -0.5], radius 3.35m)
    const distCenter = Math.hypot(clampedX, clampedZ + 0.5);
    if (distCenter < 3.35) {
      const ang = Math.atan2(clampedZ + 0.5, clampedX);
      clampedX = Math.cos(ang) * 3.4;
      clampedZ = -0.5 + Math.sin(ang) * 3.4;
    }

    const dx = clampedX - playerState.camX;
    const dz = clampedZ - playerState.camZ;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.35) return;

    playerState.targetCamX = clampedX;
    playerState.targetCamY = 1.92;
    playerState.targetCamZ = clampedZ;

    // Look gently in the direction of travel
    const dirX = dx / dist;
    const dirZ = dz / dist;
    playerState.targetLookX = clampedX + dirX * 5.5;
    playerState.targetLookY = 1.55;
    playerState.targetLookZ = clampedZ + dirZ * 5.5;
    playerState.targetYaw = Math.atan2(-dirX, -dirZ);

    // Trigger GLSL ground ripple
    playerState.rippleX = clampedX;
    playerState.rippleZ = clampedZ;
    playerState.rippleTime = performance.now() / 1000;

    set({ focusedProductId: null });
  },

  setNavigationMode: (mode) => {
    sounds.playClick();
    if (mode === 'freewalk') {
      // Sync yaw to current look vector
      const dx = playerState.lookX - playerState.camX;
      const dz = playerState.lookZ - playerState.camZ;
      const yaw = Math.atan2(-dx, -dz);
      playerState.yaw = yaw;
      playerState.targetYaw = yaw;
      playerState.pitch = -0.03;
      playerState.targetPitch = -0.03;
      get().showToast('Free-Walk Active — Use WASD + Drag to Explore');
    } else {
      get().showToast('Guided Boutique Mode — Click Any Floor or Product');
    }
    set({ navigationMode: mode });
  },

  setHoveredProductId: (id) => {
    if (get().hoveredProductId !== id) set({ hoveredProductId: id });
  },

  enterFlagship: () => {
    sounds.playDoorChime();
    sounds.startStoreAmbiance();
    set({ hasEnteredFlagship: true, activeModal: null });
  },

  activeModal: 'welcome',
  selectedProduct: null,
  openModal: (modal) => {
    sounds.playClick();
    set({ activeModal: modal });
  },
  closeModal: () => set({ activeModal: null }),
  inspectProduct: (product) => {
    get().flyToProduct(product, true);
  },

  lightingMood: 'night',
  setLightingMood: (mood) => {
    sounds.playClick();
    set({ lightingMood: mood });
    const labels: Record<LightingMood, string> = {
      daylight: 'Milan Golden Daylight',
      night: 'Tokyo Gallery Night',
      studio: 'Architectural White Studio'
    };
    get().showToast(`Lighting Mood: ${labels[mood]}`);
  },

  graphicsQuality: 'performance',
  setGraphicsQuality: (quality) => {
    sounds.playClick();
    set({ graphicsQuality: quality });
    get().showToast(`WebGL Graphics: ${quality.toUpperCase()}`);
  },

  isAudioMuted: false,
  toggleAudio: () => {
    const next = !get().isAudioMuted;
    sounds.setMuted(next);
    set({ isAudioMuted: next });
  },

  showPerfBadge: true,
  togglePerfBadge: () => set((s) => ({ showPerfBadge: !s.showPerfBadge })),

  cartItems: loadJson<CartItem[]>(STORAGE_CART_KEY, DEFAULT_CART),
  wishlistIds: loadJson<string[]>(STORAGE_WISHLIST_KEY, ['chronos-ti-41']),
  orders: loadJson<CompletedOrder[]>(STORAGE_ORDERS_KEY, []),
  promoCode: '',
  discountPercent: 0,
  toastMessage: null,

  addToCart: (product, colorway, size, quantity = 1) => {
    sounds.playAddToCart();
    const cartItemId = `${product.id}__${colorway.id}__${size}`;
    const current = get().cartItems;
    const idx = current.findIndex((i) => i.cartItemId === cartItemId);
    let next: CartItem[];

    if (idx >= 0) {
      next = current.map((item, i) =>
        i === idx ? { ...item, quantity: item.quantity + quantity } : item
      );
    } else {
      next = [
        ...current,
        {
          cartItemId,
          productId: product.id,
          name: product.name,
          sku: product.sku,
          department: product.department,
          colorway,
          size,
          quantity,
          unitPrice: product.price
        }
      ];
    }

    saveJson(STORAGE_CART_KEY, next);
    set({ cartItems: next });
    get().showToast(`Added ${product.name} (${colorway.name}) to Bag`);
  },

  removeFromCart: (cartItemId) => {
    sounds.playClick();
    const next = get().cartItems.filter((i) => i.cartItemId !== cartItemId);
    saveJson(STORAGE_CART_KEY, next);
    set({ cartItems: next });
  },

  updateCartQuantity: (cartItemId, qty) => {
    if (qty <= 0) {
      get().removeFromCart(cartItemId);
      return;
    }
    const next = get().cartItems.map((i) =>
      i.cartItemId === cartItemId ? { ...i, quantity: qty } : i
    );
    saveJson(STORAGE_CART_KEY, next);
    set({ cartItems: next });
  },

  clearCart: () => {
    saveJson(STORAGE_CART_KEY, []);
    set({ cartItems: [], promoCode: '', discountPercent: 0 });
  },

  toggleWishlist: (productId) => {
    sounds.playClick();
    const current = get().wishlistIds;
    const exists = current.includes(productId);
    const next = exists ? current.filter((id) => id !== productId) : [...current, productId];
    saveJson(STORAGE_WISHLIST_KEY, next);
    set({ wishlistIds: next });
    get().showToast(exists ? 'Removed from Saved Wishlist' : 'Saved to Wishlist');
  },

  applyPromoCode: (code) => {
    const clean = code.trim().toUpperCase();
    if (clean === 'AETHER10' || clean === 'MMW10') {
      sounds.playAddToCart();
      set({ promoCode: clean, discountPercent: 10 });
      return { success: true, message: `Code ${clean} applied — 10% off your order.` };
    }
    if (clean === 'VIP20') {
      sounds.playAddToCart();
      set({ promoCode: clean, discountPercent: 20 });
      return { success: true, message: 'VIP20 applied — 20% Private Client Privilege.' };
    }
    return { success: false, message: 'Invalid code. Try MMW10 or VIP20.' };
  },

  placeOrder: ({ customerName, customerEmail, shippingAddress, shippingMethod }) => {
    const totals = get().getCartTotals();
    const order: CompletedOrder = {
      orderId: `AET-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toLocaleString(),
      customerName,
      customerEmail,
      shippingAddress,
      shippingMethod,
      items: [...get().cartItems],
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      tax: totals.tax,
      total: totals.total
    };
    const nextOrders = [order, ...get().orders];
    saveJson(STORAGE_ORDERS_KEY, nextOrders);
    saveJson(STORAGE_CART_KEY, []);
    set({ orders: nextOrders, cartItems: [], promoCode: '', discountPercent: 0 });
    return order;
  },

  getCartTotals: () => {
    const items = get().cartItems;
    const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
    const discount = Math.round((subtotal * get().discountPercent) / 100);
    const afterDiscount = Math.max(0, subtotal - discount);
    const freeThreshold = 500;
    const shipping = afterDiscount === 0 || afterDiscount >= freeThreshold ? 0 : 25;
    const tax = Math.round(afterDiscount * 0.08);
    const total = afterDiscount + shipping + tax;
    const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);
    const freeShippingRemaining = Math.max(0, freeThreshold - afterDiscount);
    return { subtotal, discount, shipping, tax, total, itemCount, freeShippingRemaining };
  },

  showToast: (msg) => {
    set({ toastMessage: msg });
    setTimeout(() => {
      if (get().toastMessage === msg) {
        set({ toastMessage: null });
      }
    }, 3000);
  }
}));
