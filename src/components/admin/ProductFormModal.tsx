import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload, X } from 'lucide-react';
import { processUploadedImageFile } from '../../services/storageService';
import { Product } from '../../types/store';
import { calculateDiscountPercent } from '../../utils/formatters';
import { ProductImage } from '../ProductImage';

interface ProductFormModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (
    payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'rating' | 'reviewCount'>,
    existingId?: string
  ) => void;
}

const DEFAULT_CATEGORIES = ['Audio', 'Workspace', 'Kitchen', 'Carry', 'Home'];

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  editingProduct,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Workspace');
  const [regularPrice, setRegularPrice] = useState('199');
  const [salePrice, setSalePrice] = useState('129');
  const [stock, setStock] = useState('15');
  const [variantsText, setVariantsText] = useState('Matte Black, Brushed Silver');
  const [tagsText, setTagsText] = useState('Archive Drop');
  const [featured, setFeatured] = useState(true);
  const [visible, setVisible] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setUploadError('');
    setFormError('');
    if (editingProduct) {
      setTitle(editingProduct.title);
      setSku(editingProduct.sku);
      setDescription(editingProduct.description);
      setCategory(editingProduct.category);
      setRegularPrice(String(editingProduct.regularPrice));
      setSalePrice(String(editingProduct.salePrice));
      setStock(String(editingProduct.stock));
      setVariantsText(editingProduct.variants.join(', '));
      setTagsText(editingProduct.tags.join(', '));
      setFeatured(editingProduct.featured);
      setVisible(editingProduct.visible);
      setImageUrl(editingProduct.imageUrl);
    } else {
      setTitle('');
      setSku(`DS-${Math.floor(100 + Math.random() * 900)}`);
      setDescription('');
      setCategory('Workspace');
      setRegularPrice('55000');
      setSalePrice('36000');
      setStock('12');
      setVariantsText('Matte Black, Brushed Silver');
      setTagsText('New Arrival, Archive Pricing');
      setFeatured(true);
      setVisible(true);
      setImageUrl('');
    }
  }, [isOpen, editingProduct]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const regNum = Number(regularPrice) || 0;
  const saleNum = Number(salePrice) || 0;
  const discountPct = calculateDiscountPercent(regNum, saleNum);

  const handleFile = async (file: File) => {
    setUploadError('');
    try {
      const processed = await processUploadedImageFile(file);
      setImageUrl(processed);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Failed to process image file.'
      );
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Product title is required.');
      return;
    }
    if (regNum <= 0 || saleNum <= 0) {
      setFormError('Regular and sale prices must be greater than PKR 0.');
      return;
    }
    if (saleNum > regNum) {
      setFormError('Sale price cannot exceed the regular price.');
      return;
    }
    const stockNum = Math.max(0, Math.floor(Number(stock) || 0));
    const variants = variantsText
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave(
      {
        title: title.trim(),
        sku: sku.trim() || `DS-${Math.floor(100 + Math.random() * 900)}`,
        description:
          description.trim() ||
          'Curated direct-to-consumer archive hardware item.',
        category: category.trim() || 'Workspace',
        regularPrice: regNum,
        salePrice: saleNum,
        stock: stockNum,
        imageUrl,
        variants: variants.length > 0 ? variants : ['Standard'],
        tags,
        featured,
        visible,
      },
      editingProduct?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={editingProduct ? 'Edit product' : 'Add new product'}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <h2 className="font-display text-base font-bold text-zinc-950">
            {editingProduct ? `Edit Product — ${editingProduct.title}` : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product form"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              {formError}
            </div>
          )}

          {/* Device Image Upload Zone */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700">
              Product Photo (Upload from Device)
            </label>
            <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-zinc-200 bg-stone-100">
                  <ProductImage
                    src={imageUrl}
                    alt={title || 'Product preview'}
                    category={category}
                    className="h-full w-full"
                  />
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      aria-label="Remove uploaded photo"
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md bg-white/95 text-zinc-700 shadow-sm hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="sm:col-span-7">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex h-full min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${
                    isDragging
                      ? 'border-zinc-950 bg-zinc-100'
                      : 'border-zinc-300 bg-zinc-50 hover:border-zinc-500 hover:bg-zinc-100/70'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleFile(file);
                    }}
                    className="hidden"
                  />
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700">
                    {imageUrl ? (
                      <ImagePlus className="h-5 w-5" />
                    ) : (
                      <Upload className="h-5 w-5" />
                    )}
                  </div>
                  <p className="mt-2.5 text-xs font-semibold text-zinc-900">
                    {imageUrl
                      ? 'Click or drop a photo to replace'
                      : 'Click to upload or drag & drop'}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    PNG, JPG, or WEBP · Auto-optimized for storefront
                  </p>
                </div>
                {uploadError && (
                  <p className="mt-1.5 text-xs text-red-600">{uploadError}</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700">
                Product Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Studio Monitor Stand"
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                SKU
              </label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="DS-WRK-09"
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 font-mono text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Concise product specifications, materials, and value proposition..."
              className="mt-1.5 w-full rounded-lg border border-zinc-300 p-3 text-sm focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Category
              </label>
              <select
                value={
                  DEFAULT_CATEGORIES.includes(category) ? category : '__custom__'
                }
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    setCategory(e.target.value);
                  }
                }}
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 bg-white px-2.5 text-sm focus:border-zinc-950 focus:outline-none"
              >
                {DEFAULT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                {!DEFAULT_CATEGORIES.includes(category) && (
                  <option value="__custom__">{category}</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Regular Price (PKR)
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 font-mono text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="flex items-center justify-between text-xs font-semibold text-zinc-700">
                <span>Sale Price (PKR)</span>
                {discountPct > 0 && (
                  <span className="font-mono text-[11px] font-semibold text-red-600 tabular-nums">
                    -{discountPct}%
                  </span>
                )}
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 font-mono text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 font-mono text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Variants / Options (comma-separated)
              </label>
              <input
                type="text"
                value={variantsText}
                onChange={(e) => setVariantsText(e.target.value)}
                placeholder="Matte Black, Brushed Silver"
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Flagship, Limited Run"
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-zinc-800">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 accent-zinc-950"
              />
              <span>Featured in Archive Drops</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-zinc-800">
              <input
                type="checkbox"
                checked={visible}
                onChange={(e) => setVisible(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 accent-zinc-950"
              />
              <span>Visible on Storefront</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-zinc-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-lg bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              {editingProduct ? 'Save Changes' : 'Publish Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
