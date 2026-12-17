import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  type CategoryCard,
  type CategoryIconKey,
  type ProductLine,
} from '../data/catalog';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

const LOCAL_CATEGORIES_KEY = 'kb_custom_categories_v1';
const LOCAL_PRODUCTS_KEY = 'kb_custom_products_v1';

export function slugifyId(input: string, prefix: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${base || 'item'}-${suffix}`;
}

export function loadLocalCustomCategories(): CategoryCard[] {
  try {
    const raw = localStorage.getItem(LOCAL_CATEGORIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalCustomCategories(categories: CategoryCard[]): void {
  try {
    localStorage.setItem(LOCAL_CATEGORIES_KEY, JSON.stringify(categories));
  } catch {
    // Ignore storage quota errors in local cache
  }
}

export function loadLocalCustomProducts(): ProductLine[] {
  try {
    const raw = localStorage.getItem(LOCAL_PRODUCTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalCustomProducts(products: ProductLine[]): void {
  try {
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage quota errors in local cache
  }
}

export function subscribeCategories(
  onData: (items: CategoryCard[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'categories';
  const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: CategoryCard[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          code: String(data.code || 'CAT'),
          standard: String(data.standard || 'ASTM'),
          title: String(data.title || 'Category'),
          description: String(data.description || ''),
          filterKey: String(data.id || d.id),
          iconName: (data.iconKey as CategoryIconKey) || 'custom',
          imageUrl: String(data.imageUrl || '/src/assets/images/hero_pipes_warehouse_1797520420218.jpg'),
          isCustom: true,
          createdByUid: typeof data.createdByUid === 'string' ? data.createdByUid : undefined,
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export function subscribeProducts(
  onData: (items: ProductLine[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'products';
  const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ProductLine[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          code: String(data.code || 'KB-NEW'),
          standard: String(data.standard || 'ASTM'),
          name: String(data.name || 'Industrial Product'),
          category: String(data.categoryId || 'pipes'),
          summary: String(data.summary || ''),
          sizeRange: String(data.sizeRange || ''),
          mtcStandard: String(data.mtcStandard || 'EN 10204 3.1 Mill Test Certificate'),
          specs: Array.isArray(data.specs) ? data.specs.map(String) : [],
          grades: Array.isArray(data.grades) ? data.grades.map(String) : [],
          finishes: Array.isArray(data.finishes) ? data.finishes.map(String) : [],
          applications: Array.isArray(data.applications) ? data.applications.map(String) : [],
          imageUrl: String(data.imageUrl || '/src/assets/images/hero_pipes_warehouse_1797520420218.jpg'),
          galleryImages: Array.isArray(data.galleryImages) ? data.galleryImages.map(String) : [],
          isCustom: true,
          createdByUid: typeof data.createdByUid === 'string' ? data.createdByUid : undefined,
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export interface CreateCategoryInput {
  code: string;
  standard: string;
  title: string;
  description: string;
  iconName: CategoryIconKey;
  imageUrl: string;
}

export async function createCategoryInFirestore(input: CreateCategoryInput): Promise<CategoryCard> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Sign in with Google to save categories to the cloud catalog.');
  }
  const id = slugifyId(input.title, 'cat');
  const path = `categories/${id}`;
  const payload: Record<string, unknown> = {
    id,
    code: input.code.trim().slice(0, 24),
    standard: input.standard.trim().slice(0, 64),
    title: input.title.trim().slice(0, 80),
    description: input.description.trim().slice(0, 300),
    iconKey: input.iconName,
    createdByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.imageUrl.trim()) {
    payload.imageUrl = input.imageUrl.trim().slice(0, 249000);
  }
  try {
    await setDoc(doc(db, 'categories', id), payload);
    return {
      id,
      code: String(payload.code),
      standard: String(payload.standard),
      title: String(payload.title),
      description: String(payload.description),
      filterKey: id,
      iconName: input.iconName,
      imageUrl: input.imageUrl.trim() || '/src/assets/images/hero_pipes_warehouse_1797520420218.jpg',
      isCustom: true,
      createdByUid: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCategoryInFirestore(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface UpsertProductInput {
  id?: string;
  categoryId: string;
  code: string;
  standard: string;
  name: string;
  summary: string;
  sizeRange: string;
  mtcStandard: string;
  specs: string[];
  grades: string[];
  finishes: string[];
  applications: string[];
  imageUrl: string;
  galleryImages: string[];
}

export async function createProductInFirestore(input: UpsertProductInput): Promise<ProductLine> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Sign in with Google to save products to the cloud catalog.');
  }
  const id = input.id || slugifyId(input.name, 'prod');
  const path = `products/${id}`;
  const cleanSpecs = input.specs.map((s) => s.trim()).filter(Boolean).slice(0, 8);
  const cleanGrades = input.grades.map((s) => s.trim()).filter(Boolean).slice(0, 12);
  const cleanFinishes = input.finishes.map((s) => s.trim()).filter(Boolean).slice(0, 10);
  const cleanApps = input.applications.map((s) => s.trim()).filter(Boolean).slice(0, 10);
  const cleanGallery = input.galleryImages.map((s) => s.trim()).filter(Boolean).slice(0, 4);

  const payload: Record<string, unknown> = {
    id,
    categoryId: input.categoryId,
    code: input.code.trim().slice(0, 24),
    standard: input.standard.trim().slice(0, 64),
    name: input.name.trim().slice(0, 120),
    summary: input.summary.trim().slice(0, 400),
    sizeRange: input.sizeRange.trim().slice(0, 300),
    mtcStandard: input.mtcStandard.trim().slice(0, 200),
    specs: cleanSpecs,
    grades: cleanGrades,
    finishes: cleanFinishes,
    applications: cleanApps,
    galleryImages: cleanGallery,
    createdByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.imageUrl.trim()) {
    payload.imageUrl = input.imageUrl.trim().slice(0, 249000);
  }

  try {
    await setDoc(doc(db, 'products', id), payload);
    return {
      id,
      category: input.categoryId,
      code: String(payload.code),
      standard: String(payload.standard),
      name: String(payload.name),
      summary: String(payload.summary),
      sizeRange: String(payload.sizeRange),
      mtcStandard: String(payload.mtcStandard),
      specs: cleanSpecs,
      grades: cleanGrades,
      finishes: cleanFinishes,
      applications: cleanApps,
      imageUrl: input.imageUrl.trim() || '/src/assets/images/hero_pipes_warehouse_1797520420218.jpg',
      galleryImages: cleanGallery,
      isCustom: true,
      createdByUid: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProductInFirestore(input: UpsertProductInput & { id: string }): Promise<void> {
  const path = `products/${input.id}`;
  const cleanSpecs = input.specs.map((s) => s.trim()).filter(Boolean).slice(0, 8);
  const cleanGrades = input.grades.map((s) => s.trim()).filter(Boolean).slice(0, 12);
  const cleanFinishes = input.finishes.map((s) => s.trim()).filter(Boolean).slice(0, 10);
  const cleanApps = input.applications.map((s) => s.trim()).filter(Boolean).slice(0, 10);
  const cleanGallery = input.galleryImages.map((s) => s.trim()).filter(Boolean).slice(0, 4);

  const payload: Record<string, unknown> = {
    categoryId: input.categoryId,
    code: input.code.trim().slice(0, 24),
    standard: input.standard.trim().slice(0, 64),
    name: input.name.trim().slice(0, 120),
    summary: input.summary.trim().slice(0, 400),
    sizeRange: input.sizeRange.trim().slice(0, 300),
    mtcStandard: input.mtcStandard.trim().slice(0, 200),
    specs: cleanSpecs,
    grades: cleanGrades,
    finishes: cleanFinishes,
    applications: cleanApps,
    galleryImages: cleanGallery,
    imageUrl: input.imageUrl.trim().slice(0, 249000),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, 'products', input.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductInFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function recordRfqInFirestore(params: {
  referenceCode: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  boq: string;
  channel: 'email' | 'whatsapp' | 'both';
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const id = slugifyId(params.referenceCode, 'rfq');
  const path = `rfqs/${id}`;
  const payload: Record<string, unknown> = {
    id,
    referenceCode: params.referenceCode.slice(0, 32),
    name: params.name.trim().slice(0, 100),
    boq: params.boq.trim().slice(0, 4000),
    channel: params.channel,
    ownerUid: uid,
    createdAt: serverTimestamp(),
  };
  if (params.company.trim()) payload.company = params.company.trim().slice(0, 120);
  if (params.email.trim()) payload.email = params.email.trim().slice(0, 140);
  if (params.phone.trim()) payload.phone = params.phone.trim().slice(0, 40);

  try {
    await setDoc(doc(db, 'rfqs', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
