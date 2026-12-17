import React, { useState } from 'react';
import { type User } from 'firebase/auth';
import { ImagePlus, LogIn, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  type CategoryCard,
  type CategoryIconKey,
  type ProductLine,
} from '../data/catalog';
import { signInWithGoogle } from '../firebase';
import {
  type CreateCategoryInput,
  type UpsertProductInput,
} from '../services/catalogService';
import { compressImageFileToDataUrl } from '../utils/imageCompress';

interface AddCategoryModalProps {
  user: User | null;
  nextCode: string;
  onClose: () => void;
  onSaveCloud: (input: CreateCategoryInput) => Promise<void>;
  onSaveLocal: (input: CreateCategoryInput) => void;
}

export const AddCategoryModal: React.FC<AddCategoryModalProps> = ({
  user,
  nextCode,
  onClose,
  onSaveCloud,
  onSaveLocal,
}) => {
  const [code, setCode] = useState(nextCode);
  const [standard, setStandard] = useState('ASTM A269');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [iconName, setIconName] = useState<CategoryIconKey>('custom');
  const [imageUrl, setImageUrl] = useState('/src/assets/images/hero_pipes_warehouse_1797520420218.jpg');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setImageUrl(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent, mode: 'cloud' | 'local') => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !description.trim() || !standard.trim()) {
      setError('Category title, ASTM/EN standard, and description are required.');
      return;
    }

    const input: CreateCategoryInput = {
      code: code.trim() || nextCode,
      standard: standard.trim(),
      title: title.trim(),
      description: description.trim(),
      iconName,
      imageUrl: imageUrl.trim(),
    };

    if (mode === 'local') {
      onSaveLocal(input);
      onClose();
      return;
    }

    setBusy(true);
    try {
      if (!user) {
        await signInWithGoogle();
      }
      await onSaveCloud(input);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save category.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-container/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-category-title"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest border border-outline-variant w-full max-w-lg max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-surface-container-low border-b border-outline-variant px-5 py-3 flex items-center justify-between">
          <span className="text-xs font-bold tracking-wider text-secondary">
            NEW INVENTORY CATEGORY
          </span>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="p-1.5 text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => handleSubmit(e, user ? 'cloud' : 'local')} className="p-6 space-y-4">
          <h3 id="add-category-title" className="font-display text-2xl font-bold text-primary">
            Add Product Category
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                CATEGORY CODE
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. CAT-05"
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                GOVERNING STANDARD
              </label>
              <input
                type="text"
                value={standard}
                onChange={(e) => setStandard(e.target.value)}
                placeholder="e.g. ASTM A269"
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                CATEGORY TITLE
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Heat Exchanger Tubes"
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                ICON TYPE
              </label>
              <select
                value={iconName}
                onChange={(e) => setIconName(e.target.value as CategoryIconKey)}
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary"
              >
                <option value="custom">Industrial Alloy</option>
                <option value="pipes">Pipes &amp; Tubing</option>
                <option value="sheets">Sheets &amp; Plates</option>
                <option value="fittings">Fittings &amp; Flanges</option>
                <option value="valves">Valves &amp; Bars</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
              DESCRIPTION
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Concise description of stocked grades, wall thicknesses, or profiles..."
              className="w-full bg-surface-container-lowest border border-outline-variant text-sm text-primary p-3 focus:outline-none focus:border-secondary"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold tracking-wider text-on-surface-variant">
              CATEGORY COVER PICTURE (UPLOAD OR URL)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={imageUrl.startsWith('data:') ? 'Uploaded custom image' : imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or upload image"
                className="flex-1 h-10 bg-surface-container-lowest border border-outline-variant text-xs text-primary px-3 focus:outline-none focus:border-secondary"
              />
              <label className="h-10 px-3 border border-secondary text-secondary bg-surface-container-low hover:bg-surface-container text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload Photo</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
            {imageUrl && (
              <div className="border border-outline-variant p-1.5 bg-surface-container-low">
                <img
                  src={imageUrl}
                  alt="Category cover preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-28 object-cover"
                />
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-error">
              {error}
            </p>
          )}

          <div className="pt-3 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2">
            {!user ? (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={(e) => handleSubmit(e, 'local')}
                  className="px-4 py-2.5 min-h-[40px] border border-outline-variant text-xs font-semibold text-on-surface hover:border-secondary cursor-pointer"
                >
                  Save Locally
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={(e) => handleSubmit(e, 'cloud')}
                  className="px-5 py-2.5 min-h-[40px] bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{busy ? 'Signing in...' : 'Sign In & Save to Cloud'}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 min-h-[40px] border border-outline-variant text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 min-h-[40px] bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{busy ? 'Saving...' : 'Create Category Page'}</span>
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

interface ProductFormModalProps {
  user: User | null;
  categories: CategoryCard[];
  defaultCategoryId: string;
  initialProduct?: ProductLine | null;
  nextProductCode: string;
  onClose: () => void;
  onSaveCloud: (input: UpsertProductInput) => Promise<void>;
  onSaveLocal: (input: UpsertProductInput) => void;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  user,
  categories,
  defaultCategoryId,
  initialProduct,
  nextProductCode,
  onClose,
  onSaveCloud,
  onSaveLocal,
}) => {
  const isEditing = Boolean(initialProduct);
  const [categoryId, setCategoryId] = useState(initialProduct?.category || defaultCategoryId);
  const [code, setCode] = useState(initialProduct?.code || nextProductCode);
  const [standard, setStandard] = useState(initialProduct?.standard || 'ASTM A312');
  const [name, setName] = useState(initialProduct?.name || '');
  const [summary, setSummary] = useState(initialProduct?.summary || '');
  const [sizeRange, setSizeRange] = useState(
    initialProduct?.sizeRange || '1/2" NB to 12" NB, Sch 10S / 40S / 80S'
  );
  const [mtcStandard, setMtcStandard] = useState(
    initialProduct?.mtcStandard || 'EN 10204 3.1 Mill Test Certificate'
  );
  const [specsText, setSpecsText] = useState(
    initialProduct?.specs.join(', ') || 'SS 304L, SS 316L'
  );
  const [gradesText, setGradesText] = useState(
    initialProduct?.grades.join(', ') || 'SS 304, SS 304L, SS 316L'
  );
  const [finishesText, setFinishesText] = useState(
    initialProduct?.finishes.join(', ') || 'Pickled & Annealed, 2B Mill Finish'
  );
  const [appsText, setAppsText] = useState(
    initialProduct?.applications.join('\n') || 'Chemical process piping\nHeat exchanger assemblies'
  );
  const [imageUrl, setImageUrl] = useState(
    initialProduct?.imageUrl || '/src/assets/images/hero_pipes_warehouse_1797520420218.jpg'
  );
  const [galleryImages, setGalleryImages] = useState<string[]>(
    initialProduct?.galleryImages || []
  );
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePrimaryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setImageUrl(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process primary image.');
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError(null);
    try {
      const remaining = 4 - galleryImages.length;
      const toProcess = files.slice(0, Math.max(0, remaining));
      const compressedList = await Promise.all(
        toProcess.map((f) => compressImageFileToDataUrl(f, 760, 570, 0.72))
      );
      setGalleryImages((prev) => [...prev, ...compressedList].slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process gallery photos.');
    }
  };

  const handleAddGalleryUrl = () => {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed || galleryImages.length >= 4) return;
    setGalleryImages((prev) => [...prev, trimmed].slice(0, 4));
    setNewGalleryUrl('');
  };

  const handleSubmit = async (e: React.FormEvent, mode: 'cloud' | 'local') => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !summary.trim() || !standard.trim()) {
      setError('Product name, governing standard, and summary are required.');
      return;
    }

    const splitComma = (val: string) =>
      val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    const input: UpsertProductInput = {
      id: initialProduct?.id,
      categoryId,
      code: code.trim() || nextProductCode,
      standard: standard.trim(),
      name: name.trim(),
      summary: summary.trim(),
      sizeRange: sizeRange.trim() || 'Custom mill dimensions available',
      mtcStandard: mtcStandard.trim() || 'EN 10204 3.1 Mill Test Certificate',
      specs: splitComma(specsText),
      grades: splitComma(gradesText),
      finishes: splitComma(finishesText),
      applications: appsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      imageUrl: imageUrl.trim(),
      galleryImages,
    };

    if (mode === 'local') {
      onSaveLocal(input);
      onClose();
      return;
    }

    setBusy(true);
    try {
      if (!user) {
        await signInWithGoogle();
      }
      await onSaveCloud(input);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save product.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-container/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest border border-outline-variant w-full max-w-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-surface-container-low border-b border-outline-variant px-5 py-3 flex items-center justify-between sticky top-0 z-10">
          <span className="text-xs font-bold tracking-wider text-secondary">
            {isEditing ? `EDIT PRODUCT · ${initialProduct?.code}` : 'ADD PRODUCT TO CATEGORY'}
          </span>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="p-1.5 text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => handleSubmit(e, user ? 'cloud' : 'local')} className="p-6 space-y-4">
          <h3 id="product-form-title" className="font-display text-2xl font-bold text-primary">
            {isEditing ? 'Update Product Specifications & Photos' : 'Add Product Line & Photos'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                CATEGORY PAGE
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                PRODUCT CODE
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="KB-11"
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                STANDARD
              </label>
              <input
                type="text"
                value={standard}
                onChange={(e) => setStandard(e.target.value)}
                placeholder="ASTM A312"
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
              PRODUCT NAME
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Duplex 2205 Seamless Heat Exchanger Tubes"
              className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
              TECHNICAL SUMMARY
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Concise overview of schedules, alloy properties, and stocked tolerances..."
              className="w-full bg-surface-container-lowest border border-outline-variant text-sm text-primary p-3 focus:outline-none focus:border-secondary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                SIZE RANGE &amp; SCHEDULES
              </label>
              <input
                type="text"
                value={sizeRange}
                onChange={(e) => setSizeRange(e.target.value)}
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                CERTIFICATION / MTC
              </label>
              <input
                type="text"
                value={mtcStandard}
                onChange={(e) => setMtcStandard(e.target.value)}
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                KEY LABELS (COMMA)
              </label>
              <input
                type="text"
                value={specsText}
                onChange={(e) => setSpecsText(e.target.value)}
                placeholder="SS 304L, SS 316L"
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-xs text-primary px-3 focus:outline-none focus:border-secondary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                GRADES (COMMA)
              </label>
              <input
                type="text"
                value={gradesText}
                onChange={(e) => setGradesText(e.target.value)}
                placeholder="304, 316L, 2205"
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-xs text-primary px-3 focus:outline-none focus:border-secondary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
                FINISHES (COMMA)
              </label>
              <input
                type="text"
                value={finishesText}
                onChange={(e) => setFinishesText(e.target.value)}
                placeholder="2B, Pickled, Mirror"
                className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-xs text-primary px-3 focus:outline-none focus:border-secondary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1">
              PLANT APPLICATIONS (ONE PER LINE)
            </label>
            <textarea
              rows={2}
              value={appsText}
              onChange={(e) => setAppsText(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant text-xs text-primary p-3 focus:outline-none focus:border-secondary"
            />
          </div>

          {/* Primary Image */}
          <div className="border-t border-outline-variant pt-4 space-y-3">
            <div className="text-xs font-bold tracking-wider text-secondary">
              PRODUCT PHOTOGRAPHY
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-on-surface-variant">
                PRIMARY PRODUCT PICTURE (UPLOAD OR IMAGE URL)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={imageUrl.startsWith('data:') ? 'Uploaded primary image' : imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://... or upload image"
                  className="flex-1 h-10 bg-surface-container-lowest border border-outline-variant text-xs text-primary px-3 focus:outline-none focus:border-secondary"
                />
                <label className="h-10 px-3 border border-secondary text-secondary bg-surface-container-low hover:bg-surface-container text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Upload Primary</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePrimaryUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {imageUrl && (
                <div className="border border-outline-variant p-1.5 bg-surface-container-low">
                  <img
                    src={imageUrl}
                    alt="Primary product preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-36 object-cover"
                  />
                </div>
              )}
            </div>

            {/* Additional Gallery Pictures */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-on-surface-variant">
                  ADDITIONAL GALLERY PICTURES ({galleryImages.length}/4)
                </span>
                {galleryImages.length < 4 && (
                  <label className="text-xs font-semibold text-secondary hover:text-primary inline-flex items-center gap-1 cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Upload Gallery Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleGalleryUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {galleryImages.length < 4 && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    placeholder="Or paste gallery image URL..."
                    className="flex-1 h-9 bg-surface-container-lowest border border-outline-variant text-xs text-primary px-3 focus:outline-none focus:border-secondary"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="px-3 h-9 border border-outline-variant text-xs font-semibold text-primary hover:border-secondary cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>
              )}

              {galleryImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {galleryImages.map((img, idx) => (
                    <div key={`${img.slice(0, 24)}-${idx}`} className="relative border border-outline-variant p-1 bg-surface-container-low">
                      <img
                        src={img}
                        alt={`Gallery item ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-20 object-cover"
                      />
                      <button
                        type="button"
                        aria-label={`Remove gallery image ${idx + 1}`}
                        onClick={() =>
                          setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-1.5 right-1.5 bg-primary-container/90 text-on-primary p-1 hover:bg-error cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-error">
              {error}
            </p>
          )}

          <div className="pt-3 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2">
            {!user ? (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={(e) => handleSubmit(e, 'local')}
                  className="px-4 py-2.5 min-h-[40px] border border-outline-variant text-xs font-semibold text-on-surface hover:border-secondary cursor-pointer"
                >
                  Save Locally
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={(e) => handleSubmit(e, 'cloud')}
                  className="px-5 py-2.5 min-h-[40px] bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{busy ? 'Signing in...' : 'Sign In & Save to Cloud'}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 min-h-[40px] border border-outline-variant text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 min-h-[40px] bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{busy ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Product'}</span>
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
