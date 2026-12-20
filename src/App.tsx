/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useMemo, useState} from 'react';
import {useProducts} from './hooks/useProducts';
import {CARPETS} from './data/carpets';
import type {Carpet, CarpetReview, CartItem, OrderRecord} from './types/carpet';
import {Navbar} from './components/Navbar';
import {HeroShowcase} from './components/HeroShowcase';
import {CollectionSection} from './components/CollectionSection';
import {StorySection} from './components/StorySection';
import {Footer} from './components/Footer';
import {CarpetDetailModal} from './components/CarpetDetailModal';
import {LoomVideoModal} from './components/LoomVideoModal';
import {CartDrawer} from './components/CartDrawer';
import {WishlistDrawer} from './components/WishlistDrawer';
import {ConciergeModal} from './components/ConciergeModal';
import {CustomOrderModal} from './components/CustomOrderModal';

const STORAGE_KEYS = {
  CART: 'mahdis_kashan_cart_v2',
  WISHLIST: 'mahdis_kashan_wishlist_v2',
  ORDERS: 'mahdis_kashan_orders_v2',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<string>('همه');
  const [searchQuery, setSearchQuery] = useState('');

  /* ── Products from WooCommerce (falls back to local data) ───────── */
  const {products: wcProducts, loading: productsLoading} = useProducts({
    category: selectedCategory,
    search: searchQuery,
  });

  /* Merge WC products with local reviews (reviews live locally for now) */
  const [catalog, setCatalog] = useState<Carpet[]>(CARPETS);

  useEffect(() => {
    if (!productsLoading && wcProducts.length > 0) {
      /* Preserve any locally-added reviews when WC data arrives */
      setCatalog((prev) =>
        wcProducts.map((wp) => {
          const local = prev.find((p) => p.id === wp.id);
          return local ? {...wp, reviews: local.reviews, reviewCount: local.reviewCount} : wp;
        })
      );
    }
  }, [wcProducts, productsLoading]);

  const [heroCarpetId, setHeroCarpetId] = useState<string>(CARPETS[0].id);

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.CART, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.WISHLIST, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.ORDERS, [])
  );

  const [inspectedCarpetId, setInspectedCarpetId] = useState<string | null>(null);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [isCustomOrderOpen, setIsCustomOrderOpen] = useState(false);

  /* Persist to localStorage */
  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cartItems)); } catch {}
  }, [cartItems]);
  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlistIds)); } catch {}
  }, [wishlistIds]);
  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders)); } catch {}
  }, [orders]);

  /* Escape key closes all modals */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setInspectedCarpetId(null);
      setIsVideoOpen(false);
      setIsCartOpen(false);
      setIsWishlistOpen(false);
      setIsConciergeOpen(false);
      setIsCustomOrderOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const heroCarpet = useMemo(
    () => catalog.find((c) => c.id === heroCarpetId) ?? catalog[0] ?? CARPETS[0],
    [catalog, heroCarpetId]
  );

  const inspectedCarpet = useMemo(
    () => catalog.find((c) => c.id === inspectedCarpetId) ?? null,
    [catalog, inspectedCarpetId]
  );

  const savedCarpets = useMemo(
    () => catalog.filter((c) => wishlistIds.includes(c.id)),
    [catalog, wishlistIds]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleAddToCart = (carpet: Carpet) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.carpet.id === carpet.id);
      if (existing) {
        return prev.map((i) =>
          i.carpet.id === carpet.id ? {...i, quantity: i.quantity + 1} : i
        );
      }
      return [...prev, {carpet, quantity: 1}];
    });
  };

  const handleUpdateQuantity = (carpetId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.carpet.id === carpetId
            ? {...item, quantity: item.quantity + delta}
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (carpetId: string) => {
    setCartItems((prev) => prev.filter((item) => item.carpet.id !== carpetId));
  };

  const handleToggleWishlist = (carpetId: string) => {
    setWishlistIds((prev) =>
      prev.includes(carpetId)
        ? prev.filter((id) => id !== carpetId)
        : [...prev, carpetId]
    );
  };

  const handleAddReview = (carpetId: string, review: CarpetReview) => {
    setCatalog((prev) =>
      prev.map((c) =>
        c.id === carpetId
          ? {
              ...c,
              reviewCount: c.reviewCount + 1,
              reviews: [review, ...c.reviews],
            }
          : c
      )
    );
  };

  const handleCompleteOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCartItems([]);
  };

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#F7F2E7] text-[#4A0D0E]">
      <Navbar
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenConcierge={() => setIsConciergeOpen(true)}
        onOpenCustomOrder={() => setIsCustomOrderOpen(true)}
        onSelectCategoryNav={(category) => setSelectedCategory(category)}
      />

      <main className="flex-1">
        {/* Hero: always show — uses catalog which starts with local data */}
        <HeroShowcase
          carpets={catalog}
          activeCarpet={heroCarpet}
          onSelectCarpet={(c) => setHeroCarpetId(c.id)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          isWishlisted={wishlistIds.includes(heroCarpet.id)}
          onOpenWatchVideo={() => setIsVideoOpen(true)}
          onInspectCarpet={(c) => setInspectedCarpetId(c.id)}
        />

        <CollectionSection
          carpets={catalog}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
          onInspectCarpet={(c) => setInspectedCarpetId(c.id)}
          onPreviewInHero={(c) => setHeroCarpetId(c.id)}
          onOpenCustomOrder={() => setIsCustomOrderOpen(true)}
          isLoading={productsLoading}
          onSearchChange={setSearchQuery}
        />

        <StorySection
          onOpenWatchVideo={() => setIsVideoOpen(true)}
          onOpenCustomOrder={() => setIsCustomOrderOpen(true)}
        />
      </main>

      <Footer
        onSelectCategoryNav={(category) => setSelectedCategory(category)}
        onOpenCustomOrder={() => setIsCustomOrderOpen(true)}
      />

      <CarpetDetailModal
        carpet={inspectedCarpet}
        onClose={() => setInspectedCarpetId(null)}
        onAddToCart={handleAddToCart}
        isWishlisted={
          inspectedCarpet ? wishlistIds.includes(inspectedCarpet.id) : false
        }
        onToggleWishlist={handleToggleWishlist}
        onAddReview={handleAddReview}
        onOpenCustomOrder={() => setIsCustomOrderOpen(true)}
      />

      <CustomOrderModal
        isOpen={isCustomOrderOpen}
        onClose={() => setIsCustomOrderOpen(false)}
        onAddCustomCarpet={(customCarpet) => {
          handleAddToCart(customCarpet);
          setIsCartOpen(true);
        }}
      />

      <LoomVideoModal
        isOpen={isVideoOpen}
        onClose={() => setIsVideoOpen(false)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCompleteOrder={handleCompleteOrder}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        savedCarpets={savedCarpets}
        onRemoveWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onInspectCarpet={(c) => setInspectedCarpetId(c.id)}
      />

      <ConciergeModal
        isOpen={isConciergeOpen}
        onClose={() => setIsConciergeOpen(false)}
        orders={orders}
      />
    </div>
  );
}
