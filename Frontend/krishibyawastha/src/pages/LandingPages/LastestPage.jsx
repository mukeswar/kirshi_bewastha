// src/components/LandingPages/LastestPage.jsx
import React from "react";
import { MapPin, Eye, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLatestProducts } from "../../hooks/useGlobalProductTan";
import { getBackendImageUrl } from "../../utils/backend_image";

/* ------------------------------
   Helpers
--------------------------------- */
const safeText = (v, f = "—") => (v === null || v === undefined || v === "" ? f : v);

const locationToText = (location) => {
    if (!location) return "—";
    if (typeof location === "string") return location;
    const parts = [location?.municipality, location?.district].filter(Boolean);
    return parts.join(", ") || "—";
};

/* ------------------------------
   Product Card
--------------------------------- */
const ProductCard = ({ product, onView }) => {
    const image =
        product?.images?.length > 0
            ? getBackendImageUrl(String(product.images[0]).replace(/\\/g, "/"))
            : "https://via.placeholder.com/600x400?text=No+Image";

    const categoryColor = product?.category?.color || "#059669";

    return (
        <article
            role="button"
            tabIndex={0}
            onClick={() => onView?.(product)}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onView?.(product);
            }}
            className="card card-hover group flex flex-col overflow-hidden cursor-pointer"
        >
            {/* Image */}
            <div className="relative h-52 md:h-56 w-full overflow-hidden">
                <img
                    src={image}
                    alt={safeText(product?.name, "Product")}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                {product?.category?.name && (
                    <span
                        className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold text-white shadow-sm"
                        style={{ backgroundColor: categoryColor }}
                    >
                        {product.category.name}
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col p-5 md:p-6">
                <div>
                    <h3 className="text-lg md:text-xl font-semibold text-slate-900">
                        {safeText(product?.name)}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                        by <span className="font-medium">{safeText(product?.farmer?.username)}</span>
                    </p>

                    <div className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-500 mt-2">
                        <MapPin className="w-4 h-4 text-[var(--primary)]" />
                        <span>{locationToText(product?.location)}</span>
                    </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mt-3">
                    {(product?.tags || []).slice(0, 3).map((tag) => (
                        <span
                            key={tag}
                            className="badge-soft"
                            style={{
                                backgroundColor: `${categoryColor}15`,
                                color: categoryColor,
                            }}
                        >
                            {tag}
                        </span>
                    ))}
                </div>

                {/* Price + rating */}
                <div className="mt-4 flex items-end justify-between gap-4">
                    <div>
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl md:text-2xl font-semibold text-[var(--primary)]">
                                NPR {safeText(product?.pricePerUnit, 0)}
                            </span>
                            <span className="text-xs text-gray-500">/{safeText(product?.unit, "unit")}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            {safeText(product?.quantityAvailable, 0)} {safeText(product?.unit)} available
                        </p>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span>{safeText(product?.avgRating, 0)}</span>
                        <span>({safeText(product?.reviewsCount, 0)})</span>
                    </div>
                </div>

                {/* Hover button */}
                <div className="mt-5 pt-1 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <button
                        type="button"
                        className="btn-primary w-full justify-center gap-2"
                        onClick={(e) => {
                            e.stopPropagation(); // ✅ prevents double triggering
                            onView?.(product);
                        }}
                    >
                        <Eye className="w-4 h-4" />
                        <span>View Details</span>
                    </button>
                </div>
            </div>
        </article>
    );
};

/* ------------------------------
   Latest Products Section
--------------------------------- */
export default function LastestPage() {
    const navigate = useNavigate();
    const { products, isLoading } = useLatestProducts();

    const handleViewProduct = (product) => {
        const pid = product?._id;
        if (!pid) return;
        // ✅ open ProductDetails page
        navigate(`/products/${pid}`);
    };

    return (
        <section id="latest-section" className="w-full bg-[var(--bg-normal)] py-10 md:py-14 lg:py-16">
            <div className="max-w-[1200px] mx-auto px-4 md:px-6">
                {/* Heading */}
                <div className="text-center max-w-2xl mx-auto">
                    <h2 className="text-2xl md:text-3xl lg:text-4xl mb-3">Latest Products</h2>
                    <p className="text-gray-600 text-sm md:text-base">
                        Discover fresh, quality produce directly from our trusted farmers.
                    </p>
                </div>

                {/* Content */}
                <div className="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
                    {isLoading && (
                        <p className="col-span-full text-center text-gray-500">Loading latest products…</p>
                    )}

                    {!isLoading && products.length === 0 && (
                        <p className="col-span-full text-center text-gray-500">No products available.</p>
                    )}

                    {!isLoading &&
                        products.map((product) => (
                            <ProductCard key={product?._id} product={product} onView={handleViewProduct} />
                        ))}
                </div>

                {/* View all */}
                <div className="mt-10 flex justify-center">
                    <button
                        type="button"
                        className="btn-outline px-8 py-2.5 text-sm md:text-base"
                        onClick={() => navigate("/all-products")}
                    >
                        View All Products
                    </button>
                </div>
            </div>
        </section>
    );
}
