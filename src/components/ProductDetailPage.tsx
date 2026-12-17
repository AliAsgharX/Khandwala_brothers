import React, { useMemo, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Edit3,
  Mail,
  MessageSquare,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { type CategoryCard, type ProductLine } from '../data/catalog';
import { ADMIN_EMAIL } from '../firebase';
import { buildMailtoHref, buildWhatsAppHref } from '../utils/rfqDispatch';

interface ProductDetailPageProps {
  product: ProductLine;
  category: CategoryCard | undefined;
  user: User | null;
  onBackHome: () => void;
  onBackToCategory: (categoryId: string) => void;
  onEditProduct: (product: ProductLine) => void;
  onDeleteProduct: (productId: string, categoryId: string) => void;
  onSendToFormalRfq: (boqText: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  category,
  user,
  onBackHome,
  onBackToCategory,
  onEditProduct,
  onDeleteProduct,
  onSendToFormalRfq,
}) => {
  const allImages = useMemo(() => {
    const list = [product.imageUrl, ...(product.galleryImages || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [product.imageUrl, product.galleryImages]);

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedGrade, setSelectedGrade] = useState(product.grades[0] || '');
  const [dimensionsInput, setDimensionsInput] = useState('');
  const [quantityInput, setQuantityInput] = useState('');

  const activeImage = allImages[activeImgIdx] || product.imageUrl;

  const canManageProduct =
    product.isCustom &&
    (!product.createdByUid ||
      (user && (user.uid === product.createdByUid || user.email === ADMIN_EMAIL)));

  const boqSummary = useMemo(() => {
    return [
      `${product.code} — ${product.name} (${product.standard})`,
      selectedGrade ? `Grade: ${selectedGrade}` : null,
      dimensionsInput.trim() ? `Size/Schedule: ${dimensionsInput.trim()}` : null,
      quantityInput.trim() ? `Quantity: ${quantityInput.trim()}` : null,
    ]
      .filter(Boolean)
      .join(' | ');
  }, [product.code, product.name, product.standard, selectedGrade, dimensionsInput, quantityInput]);

  const mailtoHref = buildMailtoHref({ boq: boqSummary });
  const whatsappHref = buildWhatsAppHref({ boq: boqSummary });

  return (
    <div className="bg-surface-container-lowest min-h-[75vh] py-10 lg:py-12">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Top Breadcrumb & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-outline-variant">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-on-surface-variant">
            <button
              type="button"
              onClick={onBackHome}
              className="text-secondary hover:text-primary transition-colors cursor-pointer"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onBackToCategory(product.category)}
              className="inline-flex items-center gap-1 text-secondary hover:text-primary transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{category?.title || product.category}</span>
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-primary">{product.name}</span>
          </div>

          {canManageProduct && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEditProduct(product)}
                className="px-3 py-2 min-h-[40px] border border-secondary text-secondary text-xs font-semibold hover:bg-surface-container-low inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Details &amp; Photos</span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteProduct(product.id, product.category)}
                className="px-3 py-2 min-h-[40px] border border-error text-error text-xs font-semibold hover:bg-error hover:text-on-error inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>

        {/* 2-Column Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Photo Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="bg-surface-container-low border border-outline-variant p-2">
              <img
                src={activeImage}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-80 sm:h-[420px] object-cover"
              />
            </div>

            {allImages.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {allImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl.slice(0, 24)}-${idx}`}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    className={`border p-1 bg-surface-container-lowest transition-colors cursor-pointer ${
                      idx === activeImgIdx
                        ? 'border-secondary ring-1 ring-secondary'
                        : 'border-outline-variant hover:border-secondary'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-16 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Specifications & Direct Email/WhatsApp RFQ */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 bg-surface-container-low border border-outline-variant px-3 py-1 text-xs font-bold tracking-[0.15em] text-secondary mb-3 tabular-nums">
                <span>{product.code}</span>
                <span aria-hidden="true">·</span>
                <span>{product.standard}</span>
              </div>
              <h1
                className="font-display text-3xl sm:text-4xl font-bold text-primary tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {product.name}
              </h1>
              <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
                {product.summary}
              </p>
            </div>

            {/* Technical Matrix */}
            <div className="border border-outline-variant bg-surface-container-lowest divide-y divide-outline-variant text-xs">
              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <span className="font-bold tracking-wider text-secondary">SIZE &amp; SCHEDULES</span>
                <span className="sm:col-span-2 text-primary">{product.sizeRange}</span>
              </div>
              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <span className="font-bold tracking-wider text-secondary">ALLOY GRADES</span>
                <span className="sm:col-span-2 text-primary">{product.grades.join(' · ')}</span>
              </div>
              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <span className="font-bold tracking-wider text-secondary">SURFACE FINISHES</span>
                <span className="sm:col-span-2 text-primary">{product.finishes.join(' · ')}</span>
              </div>
              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <span className="font-bold tracking-wider text-secondary">CERTIFICATION</span>
                <span className="sm:col-span-2 text-primary inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                  <span>{product.mtcStandard}</span>
                </span>
              </div>
              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <span className="font-bold tracking-wider text-secondary">APPLICATIONS</span>
                <ul className="sm:col-span-2 list-disc pl-4 space-y-1 text-on-surface-variant">
                  {product.applications.map((app) => (
                    <li key={app}>{app}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Direct RFQ Configurator */}
            <div className="border border-outline-variant bg-surface-container-low p-5 space-y-4">
              <div className="text-xs font-bold tracking-wider text-secondary">
                CONFIGURE DIRECT RFQ DISPATCH
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-on-surface-variant mb-1">
                    GRADE
                  </label>
                  <select
                    value={selectedGrade}
                    onChange={(e) => setSelectedGrade(e.target.value)}
                    className="w-full h-10 bg-surface-container-lowest border border-outline-variant text-xs text-primary px-2.5 focus:outline-none focus:border-secondary"
                  >
                    {product.grades.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-on-surface-variant mb-1">
                    SIZE / SCHEDULE
                  </label>
                  <input
                    type="text"
                    value={dimensionsInput}
                    onChange={(e) => setDimensionsInput(e.target.value)}
                    placeholder="e.g. 2 in NB Sch 40S"
                    className="w-full h-10 bg-surface-container-lowest border border-outline-variant text-xs text-primary px-2.5 focus:outline-none focus:border-secondary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-on-surface-variant mb-1">
                    QUANTITY
                  </label>
                  <input
                    type="text"
                    value={quantityInput}
                    onChange={(e) => setQuantityInput(e.target.value)}
                    placeholder="e.g. 300 m / 50 pcs"
                    className="w-full h-10 bg-surface-container-lowest border border-outline-variant text-xs text-primary px-2.5 focus:outline-none focus:border-secondary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <a
                  href={mailtoHref}
                  className="h-11 px-4 bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Send RFQ to Email</span>
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-4 bg-secondary text-on-secondary text-xs font-semibold hover:bg-primary-container transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>Send RFQ to WhatsApp</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => onSendToFormalRfq(boqSummary)}
                className="w-full h-10 border border-secondary bg-surface-container-lowest text-secondary text-xs font-semibold hover:bg-surface-container transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Add to Multi-Item Formal RFQ Desk</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
