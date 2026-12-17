import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutAndClients } from './components/AboutAndClients';
import { AddCategoryModal, ProductFormModal } from './components/CatalogModals';
import { CategoryPage } from './components/CategoryPage';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { IndustriesAndWorkflow } from './components/IndustriesAndWorkflow';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailPage } from './components/ProductDetailPage';
import { QuickQuoteBar } from './components/QuickQuoteBar';
import { RfqDeskAndFooter } from './components/RfqDeskAndFooter';
import { StatsAndCategories } from './components/StatsAndCategories';
import {
  PRODUCT_LINES,
  SHOP_CATEGORIES,
  type CategoryCard,
  type ProductCategory,
  type ProductLine,
} from './data/catalog';
import { auth } from './firebase';
import {
  createCategoryInFirestore,
  createProductInFirestore,
  deleteCategoryInFirestore,
  deleteProductInFirestore,
  loadLocalCustomCategories,
  loadLocalCustomProducts,
  saveLocalCustomCategories,
  saveLocalCustomProducts,
  slugifyId,
  subscribeCategories,
  subscribeProducts,
  updateProductInFirestore,
  type CreateCategoryInput,
  type UpsertProductInput,
} from './services/catalogService';

type RouteView =
  | { type: 'home' }
  | { type: 'category'; categoryId: string }
  | { type: 'product'; productId: string };

const SECTION_IDS = ['home', 'products', 'capabilities', 'about', 'rfq-desk'];

function parseHashRoute(): RouteView {
  const hash = window.location.hash || '';
  if (hash.startsWith('#/category/')) {
    const categoryId = decodeURIComponent(hash.replace('#/category/', '').trim());
    if (categoryId) return { type: 'category', categoryId };
  }
  if (hash.startsWith('#/product/')) {
    const productId = decodeURIComponent(hash.replace('#/product/', '').trim());
    if (productId) return { type: 'product', productId };
  }
  return { type: 'home' };
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [route, setRoute] = useState<RouteView>(() => parseHashRoute());
  const [activeSection, setActiveSection] = useState<string>('home');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<ProductCategory>('all');
  const [prefillBoq, setPrefillBoq] = useState<string>('');

  const [cloudCategories, setCloudCategories] = useState<CategoryCard[]>([]);
  const [cloudProducts, setCloudProducts] = useState<ProductLine[]>([]);
  const [localCategories, setLocalCategories] = useState<CategoryCard[]>(() =>
    loadLocalCustomCategories()
  );
  const [localProducts, setLocalProducts] = useState<ProductLine[]>(() =>
    loadLocalCustomProducts()
  );

  const [addCategoryOpen, setAddCategoryOpen] = useState(false);
  const [productModalState, setProductModalState] = useState<{
    open: boolean;
    defaultCategoryId: string;
    editingProduct: ProductLine | null;
  }>({ open: false, defaultCategoryId: 'pipes', editingProduct: null });

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
    });
    return unsubscribe;
  }, []);

  // Firestore real-time catalog listeners (publicly readable categories & products)
  useEffect(() => {
    const unsubCats = subscribeCategories(
      (items) => setCloudCategories(items),
      () => {
        // Fallback smoothly to built-in + local cache if offline
      }
    );
    const unsubProds = subscribeProducts(
      (items) => setCloudProducts(items),
      () => {
        // Fallback smoothly to built-in + local cache if offline
      }
    );
    return () => {
      unsubCats();
      unsubProds();
    };
  }, []);

  // Hash navigation listener
  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const allCategories = useMemo(() => {
    const map = new Map<string, CategoryCard>();
    for (const c of SHOP_CATEGORIES) map.set(c.id, c);
    for (const c of localCategories) map.set(c.id, c);
    for (const c of cloudCategories) map.set(c.id, c);
    return Array.from(map.values());
  }, [cloudCategories, localCategories]);

  const allProducts = useMemo(() => {
    const map = new Map<string, ProductLine>();
    for (const p of PRODUCT_LINES) map.set(p.id, p);
    for (const p of localProducts) map.set(p.id, p);
    for (const p of cloudProducts) map.set(p.id, p);
    return Array.from(map.values());
  }, [cloudProducts, localProducts]);

  const navigateHomeAndScroll = useCallback((sectionId: string) => {
    setActiveSection(sectionId);
    if (window.location.hash.startsWith('#/')) {
      window.location.hash = '';
      setRoute({ type: 'home' });
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const openCategoryPage = useCallback((categoryId: string) => {
    window.location.hash = `#/category/${encodeURIComponent(categoryId)}`;
    setRoute({ type: 'category', categoryId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openProductDetailPage = useCallback((productId: string) => {
    window.location.hash = `#/product/${encodeURIComponent(productId)}`;
    setRoute({ type: 'product', productId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (route.type !== 'home') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [route.type]);

  const handleSelectCategoryAndScroll = useCallback(
    (category: Exclude<ProductCategory, 'all'>) => {
      setActiveCategoryFilter(category);
      navigateHomeAndScroll('products');
    },
    [navigateHomeAndScroll]
  );

  const handleAddToRfq = useCallback(
    (boqText: string) => {
      setPrefillBoq(boqText);
      navigateHomeAndScroll('rfq-desk');
    },
    [navigateHomeAndScroll]
  );

  const handleRequestProductRfq = useCallback(
    (product: ProductLine) => {
      handleAddToRfq(
        `${product.code} — ${product.name} (${product.standard}) | Preferred Grade: ${product.grades[0] || 'Standard'} | Required Size/Qty: `
      );
    },
    [handleAddToRfq]
  );

  const handleClearPrefill = useCallback(() => {
    setPrefillBoq('');
  }, []);

  // Category CRUD
  const handleSaveCategoryCloud = async (input: CreateCategoryInput) => {
    const created = await createCategoryInFirestore(input);
    openCategoryPage(created.id);
  };

  const handleSaveCategoryLocal = (input: CreateCategoryInput) => {
    const id = slugifyId(input.title, 'cat');
    const created: CategoryCard = {
      id,
      code: input.code,
      standard: input.standard,
      title: input.title,
      description: input.description,
      filterKey: id,
      iconName: input.iconName,
      imageUrl: input.imageUrl || '/src/assets/images/hero_pipes_warehouse_1797520420218.jpg',
      isCustom: true,
    };
    const next = [...localCategories, created];
    setLocalCategories(next);
    saveLocalCustomCategories(next);
    openCategoryPage(created.id);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    const isInCloud = cloudCategories.some((c) => c.id === categoryId);
    if (isInCloud) {
      await deleteCategoryInFirestore(categoryId);
    }
    const nextLocal = localCategories.filter((c) => c.id !== categoryId);
    setLocalCategories(nextLocal);
    saveLocalCustomCategories(nextLocal);
    navigateHomeAndScroll('home');
  };

  // Product CRUD
  const handleSaveProductCloud = async (input: UpsertProductInput) => {
    if (input.id && cloudProducts.some((p) => p.id === input.id)) {
      await updateProductInFirestore({ ...input, id: input.id });
    } else {
      const created = await createProductInFirestore(input);
      openProductDetailPage(created.id);
    }
  };

  const handleSaveProductLocal = (input: UpsertProductInput) => {
    const existingIndex = input.id ? localProducts.findIndex((p) => p.id === input.id) : -1;
    const id = input.id || slugifyId(input.name, 'prod');
    const productObj: ProductLine = {
      id,
      category: input.categoryId,
      code: input.code,
      standard: input.standard,
      name: input.name,
      summary: input.summary,
      sizeRange: input.sizeRange,
      mtcStandard: input.mtcStandard,
      specs: input.specs,
      grades: input.grades,
      finishes: input.finishes,
      applications: input.applications,
      imageUrl: input.imageUrl || '/src/assets/images/hero_pipes_warehouse_1797520420218.jpg',
      galleryImages: input.galleryImages,
      isCustom: true,
    };

    const next =
      existingIndex >= 0
        ? localProducts.map((p, idx) => (idx === existingIndex ? productObj : p))
        : [...localProducts, productObj];
    setLocalProducts(next);
    saveLocalCustomProducts(next);
    openProductDetailPage(id);
  };

  const handleDeleteProduct = async (productId: string, categoryId: string) => {
    const isInCloud = cloudProducts.some((p) => p.id === productId);
    if (isInCloud) {
      await deleteProductInFirestore(productId);
    }
    const nextLocal = localProducts.filter((p) => p.id !== productId);
    setLocalProducts(nextLocal);
    saveLocalCustomProducts(nextLocal);
    openCategoryPage(categoryId);
  };

  const nextCategoryCode = `CAT-${String(allCategories.length + 1).padStart(2, '0')}`;
  const nextProductCode = `KB-${String(allProducts.length + 1).padStart(2, '0')}`;

  const activeCategoryObj =
    route.type === 'category'
      ? allCategories.find((c) => c.id === route.categoryId) || allCategories[0]
      : undefined;

  const activeProductObj =
    route.type === 'product'
      ? allProducts.find((p) => p.id === route.productId) || allProducts[0]
      : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface">
      <Header activeSection={activeSection} user={user} onNavigate={navigateHomeAndScroll} />

      <main className="flex-1">
        {route.type === 'category' && activeCategoryObj ? (
          <>
            <CategoryPage
              category={activeCategoryObj}
              allCategories={allCategories}
              products={allProducts}
              user={user}
              onBackHome={() => navigateHomeAndScroll('home')}
              onSelectCategory={openCategoryPage}
              onOpenProductDetail={openProductDetailPage}
              onOpenAddCategory={() => setAddCategoryOpen(true)}
              onOpenAddProduct={(catId) =>
                setProductModalState({
                  open: true,
                  defaultCategoryId: catId,
                  editingProduct: null,
                })
              }
              onDeleteCategory={(catId) => void handleDeleteCategory(catId)}
              onRequestProductRfq={handleRequestProductRfq}
            />
            <RfqDeskAndFooter
              prefillBoq={prefillBoq}
              onClearPrefill={handleClearPrefill}
              onNavigate={navigateHomeAndScroll}
            />
          </>
        ) : route.type === 'product' && activeProductObj ? (
          <>
            <ProductDetailPage
              product={activeProductObj}
              category={allCategories.find((c) => c.id === activeProductObj.category)}
              user={user}
              onBackHome={() => navigateHomeAndScroll('home')}
              onBackToCategory={openCategoryPage}
              onEditProduct={(prod) =>
                setProductModalState({
                  open: true,
                  defaultCategoryId: prod.category,
                  editingProduct: prod,
                })
              }
              onDeleteProduct={(pid, cid) => void handleDeleteProduct(pid, cid)}
              onSendToFormalRfq={handleAddToRfq}
            />
            <RfqDeskAndFooter
              prefillBoq={prefillBoq}
              onClearPrefill={handleClearPrefill}
              onNavigate={navigateHomeAndScroll}
            />
          </>
        ) : (
          <>
            <HeroSection onNavigate={navigateHomeAndScroll} />
            <QuickQuoteBar products={allProducts} onSendToFormalRfq={handleAddToRfq} />
            <StatsAndCategories
              categories={allCategories}
              products={allProducts}
              onOpenCategoryPage={openCategoryPage}
              onOpenAddCategory={() => setAddCategoryOpen(true)}
            />
            <ProductCatalog
              categories={allCategories}
              products={allProducts}
              activeFilter={activeCategoryFilter}
              onFilterChange={setActiveCategoryFilter}
              onOpenProductDetail={openProductDetailPage}
              onOpenCategoryPage={openCategoryPage}
              onOpenAddProduct={(catId) =>
                setProductModalState({
                  open: true,
                  defaultCategoryId: catId || allCategories[0]?.id || 'pipes',
                  editingProduct: null,
                })
              }
              onAddProductToRfq={handleAddToRfq}
            />
            <IndustriesAndWorkflow onFilterByIndustry={handleSelectCategoryAndScroll} />
            <AboutAndClients />
            <RfqDeskAndFooter
              prefillBoq={prefillBoq}
              onClearPrefill={handleClearPrefill}
              onNavigate={navigateHomeAndScroll}
            />
          </>
        )}
      </main>

      {addCategoryOpen && (
        <AddCategoryModal
          user={user}
          nextCode={nextCategoryCode}
          onClose={() => setAddCategoryOpen(false)}
          onSaveCloud={handleSaveCategoryCloud}
          onSaveLocal={handleSaveCategoryLocal}
        />
      )}

      {productModalState.open && (
        <ProductFormModal
          user={user}
          categories={allCategories}
          defaultCategoryId={productModalState.defaultCategoryId}
          initialProduct={productModalState.editingProduct}
          nextProductCode={nextProductCode}
          onClose={() =>
            setProductModalState({
              open: false,
              defaultCategoryId: 'pipes',
              editingProduct: null,
            })
          }
          onSaveCloud={handleSaveProductCloud}
          onSaveLocal={handleSaveProductLocal}
        />
      )}
    </div>
  );
}

export default App;
