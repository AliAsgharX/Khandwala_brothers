import React, { useMemo, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Layers,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { type CategoryCard, type ProductLine } from '../data/catalog';
import { ADMIN_EMAIL } from '../firebase';
import { buildMailtoHref, buildWhatsAppHref } from '../utils/rfqDispatch';

interface CategoryPageProps {
  category: CategoryCard;
  allCategories: CategoryCard[];
  products: ProductLine[];
  user: User | null;
  onBackHome: () => void;
  onSelectCategory: (categoryId: string) => void;
  onOpenProductDetail: (productId: string) => void;
  onOpenAddCategory: () => void;
  onOpenAddProduct: (categoryId: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onRequestProductRfq: (product: ProductLine) => void;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  category,
  allCategories,
  products,
  user,
  onBackHome,
  onSelectCategory,
  onOpenProductDetail,
  onOpenAddCategory,
  onOpenAddProduct,
  onDeleteCategory,
  onRequestProductRfq,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [coverFailed, setCoverFailed] = useState(false);

  const categoryProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (p.category !== category.id) return false;
      if (!query) return true;
      return [p.code, p.standard, p.name, p.summary, ...p.grades, ...p.specs]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [products, category.id, searchQuery]);

  const canDeleteCategory =
    category.isCustom &&
    (!category.createdByUid ||
      (user && (user.uid === category.createdByUid || user.email === ADMIN_EMAIL)));

  return (
    <div className="min-h-[75vh] bg-surface-container-lowest">
      {/* Category Header Banner */}
      <section className="bg-surface-container-low border-b border-outline-variant py-10 lg:py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1.5 text-secondary hover:text-primary transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Home</span>
              </button>
              <span aria-hidden="true">/</span>
              <span>Categories</span>
              <span aria-hidden="true">/</span>
              <span className="text-primary">{category.title}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {canDeleteCategory && (
                <button
                  type="button"
                  onClick={() => onDeleteCategory(category.id)}
                  className="px-3 py-2 min-h-[40px] border border-error text-error text-xs font-semibold hover:bg-error hover:text-on-error transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete Category</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenAddProduct(category.id)}
                className="px-4 py-2 min-h-[40px] bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Product to {category.title}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 bg-surface-container-lowest border border-outline-variant px-3 py-1 text-xs font-bold tracking-[0.15em] text-secondary">
                <span>{category.code}</span>
                <span aria-hidden="true">·</span>
                <span>{category.standard}</span>
              </div>
              <h1
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-primary tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {category.title}
              </h1>
              <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl leading-relaxed">
                {category.description}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-primary">
                <span className="tabular-nums">
                  {categoryProducts.length}{' '}
                  {categoryProducts.length === 1 ? 'Product Line' : 'Product Lines'} Stocked
                </span>
                <span aria-hidden="true">·</span>
                <span>EN 10204 3.1 MTC Traceable</span>
                <span aria-hidden="true">·</span>
                <span>24-Hr Dispatch</span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-surface-container-lowest border border-outline-variant p-1.5">
                {coverFailed ? (
                  <div className="w-full h-52 bg-surface-container flex flex-col items-center justify-center p-6 text-center">
                    <Layers className="w-8 h-8 text-secondary mb-2" aria-hidden="true" />
                    <span className="text-xs font-bold tracking-wider text-primary">
                      {category.title}
                    </span>
                  </div>
                ) : (
                  <img
                    src={category.imageUrl}
                    alt={`${category.title} industrial metal stock`}
                    referrerPolicy="no-referrer"
                    onError={() => setCoverFailed(true)}
                    className="w-full h-52 object-cover"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Dynamic Category Switcher */}
          <div className="mt-8 pt-5 border-t border-outline-variant flex items-center gap-2 overflow-x-auto no-scrollbar">
            {allCategories.map((cat) => {
              const active = cat.id === category.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3.5 py-2 min-h-[40px] border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-container text-on-primary border-primary'
                      : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:border-secondary hover:text-primary'
                  }`}
                >
                  {cat.title}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenAddCategory}
              className="px-3.5 py-2 min-h-[40px] border border-dashed border-secondary text-secondary bg-surface-container-lowest text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 hover:bg-surface-container transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Category</span>
            </button>
          </div>
        </div>
      </section>

      {/* Products inside this Category */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h2 className="font-display text-2xl font-bold text-primary">
            {category.title} Stocklist
          </h2>
          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Filter ${category.title.toLowerCase()}...`}
                className="w-full h-11 pl-9 pr-9 bg-surface-container-lowest border border-outline-variant text-sm text-primary focus:outline-none focus:border-secondary placeholder:text-outline"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-on-surface-variant hover:text-primary cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {categoryProducts.length === 0 ? (
          <div className="bg-surface-container-low border border-dashed border-outline p-10 text-center space-y-3">
            <p className="font-display text-xl font-semibold text-primary">
              {searchQuery
                ? `No products matching "${searchQuery}" in ${category.title}`
                : `No products added to ${category.title} yet`}
            </p>
            <p className="text-xs text-on-surface-variant max-w-md mx-auto">
              Add a product specification with photos, alloy grades, and size schedules directly to
              this category page.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2.5 border border-secondary text-secondary text-xs font-semibold bg-surface-container-lowest cursor-pointer"
                >
                  Clear Search
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenAddProduct(category.id)}
                className="px-5 py-2.5 bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add First Product</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryProducts.map((product) => {
              const mailHref = buildMailtoHref({
                boq: `${product.code} — ${product.name} (${product.standard}) | Grades: ${product.grades.join(', ')}`,
              });
              const waHref = buildWhatsAppHref({
                boq: `${product.code} — ${product.name} (${product.standard}) | Grades: ${product.grades.join(', ')}`,
              });

              return (
                <article
                  key={product.id}
                  className="bg-surface-container-lowest border border-outline-variant hover:border-secondary transition-colors flex flex-col"
                >
                  <div className="h-7 bg-surface-container-low border-b border-outline-variant px-3 flex items-center justify-between text-xs font-semibold tracking-wider text-on-surface-variant">
                    <span className="tabular-nums">{product.code}</span>
                    <span>{product.standard}</span>
                  </div>

                  {/* Product Photo */}
                  <button
                    type="button"
                    onClick={() => onOpenProductDetail(product.id)}
                    className="block w-full h-48 border-b border-outline-variant overflow-hidden bg-surface-container-low cursor-pointer group"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-primary">
                        {product.name}
                      </h3>
                      <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                        {product.summary}
                      </p>
                      <div className="mt-3 text-xs font-semibold text-secondary">
                        {product.grades.slice(0, 3).join(' · ')}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProductDetail(product.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-secondary transition-colors cursor-pointer"
                      >
                        <span>Details &amp; Photos</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={mailHref}
                          title="Email RFQ for this product"
                          className="p-1.5 border border-outline-variant text-secondary hover:border-secondary hover:bg-surface-container-low transition-colors"
                          aria-label={`Email RFQ for ${product.name}`}
                        >
                          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="WhatsApp RFQ for this product"
                          className="p-1.5 border border-outline-variant text-secondary hover:border-secondary hover:bg-surface-container-low transition-colors"
                          aria-label={`WhatsApp RFQ for ${product.name}`}
                        >
                          <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onRequestProductRfq(product)}
                          className="px-2.5 py-1 border border-secondary text-secondary text-xs font-semibold hover:bg-secondary hover:text-on-secondary transition-colors cursor-pointer"
                        >
                          RFQ
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Inline Dynamic Add Card inside every category page */}
            <button
              type="button"
              onClick={() => onOpenAddProduct(category.id)}
              className="bg-surface-container-low border border-dashed border-outline hover:border-secondary p-6 flex flex-col items-center justify-center text-center min-h-[320px] transition-colors cursor-pointer group"
            >
              <div className="w-12 h-12 bg-surface-container-lowest border border-outline-variant group-hover:border-secondary flex items-center justify-center mb-3">
                <Plus className="w-6 h-6 text-secondary" aria-hidden="true" />
              </div>
              <div className="font-display text-lg font-semibold text-primary">
                Add Product to {category.title}
              </div>
              <p className="text-xs text-on-surface-variant mt-1 max-w-xs">
                Upload product photos, alloy grades, dimensions, and MTC standards dynamically.
              </p>
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
