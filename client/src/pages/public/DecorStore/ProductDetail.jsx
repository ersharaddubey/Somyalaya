import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getProductBySlugApi } from '../../../api/productApi';
import { addItemToCart } from '../../../redux/cartSlice';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const getImageUrl = imgPath => {
  if (!imgPath) return '';
  if (imgPath.startsWith('http')) return imgPath;
  return `${BASE_URL}${imgPath.startsWith('/') ? imgPath : `/${imgPath}`}`;
};

const AccordionRow = ({ title, icon, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/10">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 text-left focus:outline-none group bg-transparent border-0 cursor-pointer"
      >
        <span className="flex items-center gap-3 text-sm font-normal text-white group-hover:text-white/100 opacity-85 transition-opacity">
          {icon && <span className="text-base">{icon}</span>}
          {title}
        </span>
        <span className="text-white/40 text-xl font-light transition-transform duration-200">
          {open ? '−' : '+'}
        </span>
      </button>
      <div
        className={`grid transition-all duration-300 ease-in-out ${
          open ? 'grid-rows-[1fr] opacity-100 pb-5' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p className="text-white/70 text-sm leading-relaxed whitespace-pre-line pl-7">
            {children || 'Details coming soon.'}
          </p>
        </div>
      </div>
    </div>
  );
};

// Full-width image slider/carousel with a thumbnail strip beneath it.
const ImageSlider = ({ images, productName }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  // Reset back to the first slide whenever the product (and its images) change.
  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  if (!images || images.length === 0) {
    return (
      <div className="w-full aspect-[4/3] flex items-center justify-center text-white/40 border border-white/10 rounded-lg bg-white/5">
        No Image Available
      </div>
    );
  }

  const goPrev = () => setActiveIndex(i => (i === 0 ? images.length - 1 : i - 1));
  const goNext = () => setActiveIndex(i => (i === images.length - 1 ? 0 : i + 1));

  return (
    <div className="w-full">
      {/* Main full-width slide */}
      <div className="relative w-full aspect-[4/3] overflow-hidden rounded-lg border border-white/10 bg-white/5 group">
        <img
          key={activeIndex}
          alt={`${productName} - image ${activeIndex + 1}`}
          src={getImageUrl(images[activeIndex])}
          className="w-full h-full object-cover animate-fade-in"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-black/40 text-white border border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-black/60 cursor-pointer"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-black/40 text-white border border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-black/60 cursor-pointer"
            >
              ›
            </button>

            {/* Slide counter */}
            <div className="absolute bottom-3 right-3 text-xs font-medium text-white bg-black/50 border border-white/10 rounded-full px-3 py-1">
              {activeIndex + 1} / {images.length}
            </div>

            {/* Dot indicators (mobile-friendly) */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:hidden">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to image ${i + 1}`}
                  onClick={() => setActiveIndex(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer border-0 ${
                    i === activeIndex ? 'bg-white w-4' : 'bg-white/40'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="mt-4 grid grid-cols-5 gap-3">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`View image ${i + 1}`}
              className={`aspect-square overflow-hidden rounded-md border bg-white/5 transition-all cursor-pointer ${
                i === activeIndex ? 'border-white' : 'border-white/10 opacity-60 hover:opacity-100'
              }`}
            >
              <img
                alt={`${productName} thumbnail ${i + 1}`}
                src={getImageUrl(img)}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { token, user } = useSelector(s => s.auth);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setLoading(true);
    getProductBySlugApi(slug)
      .then(({ data }) => {
        setProduct(data.data);
        setRelated(data.related || []);
        setSelectedSizeIdx(0);
        setSelectedOptions([]);
        setQuantity(1);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const selectedSize = product?.sizes?.[selectedSizeIdx];

  const toggleOption = optionName => {
    setSelectedOptions(prev =>
      prev.includes(optionName) ? prev.filter(o => o !== optionName) : [...prev, optionName]
    );
  };

  const optionsTotal = (product?.additionalOptions || [])
    .filter(o => selectedOptions.includes(o.name))
    .reduce((sum, o) => sum + o.price, 0);

  const unitPrice = selectedSize
    ? (selectedSize.discountPrice > 0 && selectedSize.discountPrice < selectedSize.price
        ? selectedSize.discountPrice
        : selectedSize.price)
    : 0;

  const lineTotal = (unitPrice + optionsTotal) * quantity;

  const handleAddToCart = async ({ redirectToCart } = {}) => {
    setMessage('');

    if (!token || user?.role !== 'customer') {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (!selectedSize) return;

    setAdding(true);
    try {
      await dispatch(
        addItemToCart({
          productId: product._id,
          quantity,
          size: selectedSize.size,
          additionalOptions: selectedOptions
        })
      ).unwrap();
      if (redirectToCart) {
        navigate('/decor-store/cart');
      } else {
        setMessage('✨ Added to your cart successfully!');
      }
    } catch (err) {
      setMessage(err || 'Failed to add item to cart. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent">
        <div className="relative w-8 h-8">
          <div className="absolute inset-0 rounded-full border border-white/20 animate-pulse"></div>
          <div className="absolute inset-0 rounded-full border-t border-white animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-transparent">
        <p className="text-white font-medium text-sm mb-2">Product Not Found</p>
        <Link to="/decor-store" className="inline-flex text-xs font-semibold tracking-wider uppercase text-white border-b border-white pb-0.5 transition-opacity hover:opacity-80">
          ← Back to Store
        </Link>
      </div>
    );
  }

  const hasDiscount = selectedSize?.discountPrice > 0 && selectedSize.discountPrice < selectedSize.price;
  const outOfStock = !selectedSize || selectedSize.stock === 0;

  const imagesList = product.images || [];

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 md:px-12 text-white bg-transparent animate-fade-in">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid lg:grid-cols-12 gap-10 items-start">

          {/* LEFT COLUMN: Full-width Image Slider */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <ImageSlider images={imagesList} productName={product.name} />

            {/* Accordions Section */}
            <div className="border-t border-white/10 mt-8">
              <AccordionRow title="Description" icon="📄">{product.description}</AccordionRow>
              <AccordionRow title="Rug Care & Maintenance" icon="🌿">{product.careInstructions}</AccordionRow>
              <AccordionRow title="Shipping Details" icon="">{product.shippingDetails}</AccordionRow>
              <AccordionRow title="Additional Info" icon="">{product.additionalInfo}</AccordionRow>
            </div>
          </div>

          {/* RIGHT COLUMN: Buy Panel & Specs */}
          <div className="lg:col-span-5 flex flex-col">
            <h1 className="text-2xl font-normal text-white tracking-tight mb-3">{product.name}</h1>

            <div className="flex items-center gap-6 mb-6 text-sm text-white/60 font-light">
              {product.isHandmade && <span className="flex items-center gap-2">🧶 Handmade</span>}
              {product.isSustainable && <span className="flex items-center gap-2">🌿 Sustainable</span>}
            </div>

            {/* Price */}
            <div className="mb-6">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-normal text-white">Rs. {unitPrice?.toLocaleString('en-IN')}.00</span>
                {hasDiscount && (
                  <span className="text-white/40 line-through text-base">
                    Rs. {selectedSize.price?.toLocaleString('en-IN')}.00
                  </span>
                )}
              </div>
              <p className="text-xs text-white/50 mt-1 font-light">(Inclusive of all taxes)</p>
            </div>

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-medium text-white mb-3">Size</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s, i) => (
                    <button
                      key={s.size}
                      type="button"
                      disabled={s.stock === 0}
                      onClick={() => setSelectedSizeIdx(i)}
                      className={`border px-5 py-2.5 text-sm transition-all cursor-pointer ${
                        selectedSizeIdx === i
                          ? 'bg-white text-black border-white'
                          : 'bg-transparent text-white border-white/20 hover:border-white'
                      } disabled:opacity-30 disabled:cursor-not-allowed`}
                    >
                      {s.size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-6 flex items-center gap-4">
              <span className="text-xs font-medium text-white">QUANTITY</span>
              <div className="flex items-center border border-white/20 bg-black/20 rounded-md overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-4 py-2 text-white hover:bg-white/10 transition-colors font-light border-r border-white/20 cursor-pointer"
                >
                  −
                </button>
                <span className="px-4 text-sm font-medium text-white min-w-[40px] text-center">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(q => Math.min(selectedSize?.stock || 1, q + 1))}
                  className="px-4 py-2 text-white hover:bg-white/10 transition-colors font-light border-l border-white/20 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Custom Option Checkbox */}
            {product.additionalOptions?.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-medium text-white mb-3">Additional</p>
                <div className="space-y-3">
                  {product.additionalOptions.map(opt => {
                    const isChecked = selectedOptions.includes(opt.name);
                    return (
                      <label key={opt.name} className="flex items-center gap-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleOption(opt.name)}
                          className="w-4 h-4 border-white/30 text-white bg-black/20 focus:ring-white rounded-sm"
                        />
                        <span className="text-sm text-white/80">
                          {opt.name} {selectedSize?.size} (+Rs. {opt.price.toLocaleString('en-IN')}.00)
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {message && <div className="mb-4 text-sm font-normal text-emerald-400">{message}</div>}

            {/* Add to Cart Button */}
            <div className="mb-6">
              <button
                type="button"
                disabled={adding || outOfStock}
                onClick={() => handleAddToCart({ redirectToCart: false })}
                className="w-full bg-brand-primary text-black text-sm font-semibold py-4 px-6 transition-all duration-300 hover:bg-brand-primary-hover disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer rounded-md shadow-md"
              >
                {adding ? 'Adding...' : 'Add to cart'}
              </button>
            </div>

            {/* Talk to Our Expert */}
            <div className="mb-6 border border-white/10 rounded-lg p-5 bg-white/5 shadow-glass-depth backdrop-blur-md">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-bold tracking-wide uppercase text-white">Talk To Our Expert</span>
                <div className="flex items-center gap-2">
                  <a href="tel:+918922096699" className="w-9 h-9 flex items-center justify-center border border-white/20 rounded-full hover:bg-white/10 transition-colors text-white">
                    📞
                  </a>
                  <a href="https://wa.me/918922096699" target="_blank" rel="noreferrer" className="w-9 h-9 flex items-center justify-center border border-white/20 rounded-full hover:bg-white/10 transition-colors text-white">
                    💬
                  </a>
                  <button type="button" className="text-xs font-semibold tracking-wide uppercase bg-white text-black px-4 py-2 rounded-full border-0 hover:bg-white/90 transition-colors cursor-pointer">
                    Book An Appointment
                  </button>
                </div>
              </div>
              <p className="text-sm text-white/70 font-light leading-relaxed">
                Our Design Experts Are Always At Your Service To Find The Perfect Rugs For Your Place.
              </p>
            </div>

            {/* Specs Grid */}
            <div className="border-t border-b border-white/10 py-5 mb-6">
              <div className="grid grid-cols-5 gap-4 text-center divide-x divide-white/10">
                <div>
                  <span className="text-xs text-white/50 block uppercase mb-1 font-semibold tracking-wide">PSFT</span>
                  <span className="text-sm text-white font-medium block">Rs. {product.pricePerSqft || '1,400.00'}</span>
                </div>
                <div>
                  <span className="text-xs text-white/50 block uppercase mb-1 font-semibold tracking-wide">Material</span>
                  <span className="text-sm text-white font-medium block truncate capitalize">{product.material || 'NZ WOOL'}</span>
                </div>
                <div>
                  <span className="text-xs text-white/50 block uppercase mb-1 font-semibold tracking-wide">Weaving</span>
                  <span className="text-sm text-white font-medium block truncate capitalize">{product.weaving || 'HAND KNOTTED'}</span>
                </div>
                <div>
                  <span className="text-xs text-white/50 block uppercase mb-1 font-semibold tracking-wide">Texture</span>
                  <span className="text-sm text-white font-medium block truncate capitalize">{product.texture || 'SOFT'}</span>
                </div>
                <div>
                  <span className="text-xs text-white/50 block uppercase mb-1 font-semibold tracking-wide">Pile</span>
                  <span className="text-sm text-gray-100 font-medium block">{product.pileThickness || '10/12MM'}</span>
                </div>
              </div>
            </div>

            {/* Trust Highlights */}
            <div className="grid grid-cols-3 gap-4 text-sm text-white/70 pt-2">
              <div className="flex items-center gap-2 justify-center">
                <span className="text-lg">📦</span>
                <span>Customized</span>
              </div>
              <div className="flex items-center gap-2 justify-center">
                <span className="text-lg">🔒</span>
                <span>Easy Care</span>
              </div>
              <div className="flex items-center gap-2 justify-center">
                <span className="text-lg">🚚</span>
                <span>Free Delivery</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;