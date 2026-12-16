import React from 'react';
import { useStore } from '../../store/useStore';
import { WelcomeOverlay } from './WelcomeOverlay';
import { ProductStudioModal } from './ProductStudioModal';
import { CatalogSearchModal } from './CatalogSearchModal';
import { CartDrawer } from './CartDrawer';
import { WishlistDrawer } from './WishlistDrawer';
import { CheckoutModal } from './CheckoutModal';
import { OrdersModal } from './OrdersModal';
import { CommissionModal } from './CommissionModal';

export const ModalContainer: React.FC = () => {
  const activeModal = useStore((s) => s.activeModal);

  switch (activeModal) {
    case 'welcome':
      return <WelcomeOverlay />;
    case 'product_studio':
      return <ProductStudioModal />;
    case 'catalog_search':
      return <CatalogSearchModal />;
    case 'cart_drawer':
      return <CartDrawer />;
    case 'wishlist_drawer':
      return <WishlistDrawer />;
    case 'checkout':
      return <CheckoutModal />;
    case 'orders':
      return <OrdersModal />;
    case 'commission':
      return <CommissionModal />;
    default:
      return null;
  }
};
