// src/components/Farmer/modal/ViewProductModal.jsx
import React, { useMemo, useState } from "react";
import {
    X,
    ChevronLeft,
    ChevronRight,
    Tag as TagIcon,
    MapPin,
    Info,
    AlertTriangle,
} from "lucide-react";
import { useFarmerProduct } from "../../../hooks/Farmer/useFarmerProduct";
import { getBackendImageUrl } from "../../../utils/backend_image";

export default function ViewProductModal({ productId, onClose, onEdit, onDelete }) {
    const { product, isLoading, isError } = useFarmerProduct(productId);

    const images = useMemo(() => {
        if (!product?.images || product.images.length === 0) return [];
        return product.images
            .map((p) => (p ? p.replace(/\\/g, "/") : ""))
            .filter(Boolean)
            .map((p) => getBackendImageUrl(p));
    }, [product]);

    const [currentIndex, setCurrentIndex] = useState(0);

    const handlePrev = () => {
        if (images.length === 0) return;
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const handleNext = () => {
        if (images.length === 0) return;
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    if (isLoading) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                <div className="bg-white rounded-2xl px-6 py-4 text-sm text-gray-600 shadow-xl">
                    Loading product details…
                </div>
            </div>
        );
    }

    if (isError || !product) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                <div className="bg-white rounded-2xl px-6 py-4 text-sm text-red-500 shadow-xl">
                    Failed to load product details.
                    <button
                        type="button"
                        onClick={onClose}
                        className="ml-3 text-xs text-gray-500 underline"
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    }

    const categoryName =
        product.category?.slug || product.category?.name || product.category || "-";
    const categoryColor = product.category?.color || "#059669";

    const categoryStyle = {
        borderColor: categoryColor,
        color: categoryColor,
        backgroundColor: `${categoryColor}15`,
    };

    const tagStyle = {
        borderColor: categoryColor,
        color: categoryColor,
        backgroundColor: `${categoryColor}10`,
    };

    const tags = product.tags || [];
    const dateLabel = product.createdAt
        ? new Date(product.createdAt).toLocaleDateString()
        : "-";

    const statusLabel = product.status || "pending";
    const statusStyles = {
        approved:
            "border-emerald-200 bg-emerald-50 text-emerald-700 shadow-[0_0_0_1px_rgba(16,185,129,0.08)]",
        pending:
            "border-amber-200 bg-amber-50 text-amber-700 shadow-[0_0_0_1px_rgba(245,158,11,0.08)]",
        rejected:
            "border-red-200 bg-red-50 text-red-700 shadow-[0_0_0_1px_rgba(248,113,113,0.08)]",
    };
    const statusClass =
        statusStyles[statusLabel] ||
        "border-gray-200 bg-gray-50 text-gray-700 shadow-sm";

    const marketPriceReferenceRaw = product.marketPriceReference || "Not Mentioned";
    const hasMarketPrice =
        marketPriceReferenceRaw && marketPriceReferenceRaw !== "Not Mentioned";
    const marketPriceDisplay = hasMarketPrice
        ? `NPR ${marketPriceReferenceRaw}`
        : "Not Mentioned";

    // ✅ rejection reason (admin)
    const rejectionReason =
        typeof product.rejectionReason === "string"
            ? product.rejectionReason.trim()
            : "";

    const showRejectionNote = statusLabel === "rejected" && rejectionReason;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3">
            <div className="absolute inset-0" aria-hidden="true" onClick={onClose} />
            <div className="relative max-w-4xl w-full max-h-[92vh]">
                <div className="relative bg-white rounded-3xl shadow-2xl p-5 md:p-7 overflow-y-auto max-h-[92vh]">
                    {/* Close */}
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100"
                    >
                        <X className="w-4 h-4 text-gray-600" />
                    </button>

                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pr-8">
                        <div>
                            <h2 className="text-lg md:text-xl font-semibold text-gray-900">
                                {product.name}
                            </h2>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border"
                                style={categoryStyle}
                            >
                                {categoryName}
                            </span>
                            <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border ${statusClass}`}
                            >
                                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                <span className="uppercase tracking-wide">Status</span>
                                <span className="capitalize">· {statusLabel}</span>
                            </span>
                        </div>
                    </div>

                    {/* ✅ Rejection reason note (best visible spot: below header, above content) */}
                    {showRejectionNote && (
                        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 shadow-[0_0_0_1px_rgba(248,113,113,0.08)]">
                            <div className="flex items-start gap-2">
                                <span className="mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white">
                                    <AlertTriangle className="w-4 h-4" />
                                </span>

                                <div className="flex-1">
                                    <p className="font-semibold text-[12px]">
                                        Rejected by Admin — reason:
                                    </p>
                                    <p className="mt-1 leading-relaxed whitespace-pre-line text-red-900/90">
                                        {rejectionReason}
                                    </p>

                                    <p className="mt-2 text-[11px] text-red-900/70">
                                        Update the product (images, description, category, etc.) and
                                        resubmit — it will go back to <span className="font-semibold">Pending</span>{" "}
                                        for re-approval.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Left: Image gallery */}
                        <div>
                            <div className="relative w-full aspect-[4/3] rounded-2xl bg-gray-100 overflow-hidden flex items-center justify-center">
                                {images.length > 0 ? (
                                    <>
                                        <img
                                            src={images[currentIndex]}
                                            alt={`${product.name} ${currentIndex + 1}`}
                                            className="w-full h-full object-cover"
                                        />

                                        {images.length > 1 && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={handlePrev}
                                                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow hover:bg-white"
                                                >
                                                    <ChevronLeft className="w-4 h-4 text-gray-700" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handleNext}
                                                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow hover:bg-white"
                                                >
                                                    <ChevronRight className="w-4 h-4 text-gray-700" />
                                                </button>
                                            </>
                                        )}

                                        {images.length > 1 && (
                                            <div className="absolute bottom-2 inset-x-0 flex justify-center gap-1.5">
                                                {images.map((_, idx) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => setCurrentIndex(idx)}
                                                        className={`w-2 h-2 rounded-full border border-white ${idx === currentIndex ? "bg-emerald-500" : "bg-white/60"
                                                            }`}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <span className="text-xs text-gray-400">No image</span>
                                )}
                            </div>

                            {images.length > 1 && (
                                <div className="mt-3 flex gap-2 overflow-x-auto">
                                    {images.map((src, idx) => (
                                        <button
                                            type="button"
                                            key={idx}
                                            onClick={() => setCurrentIndex(idx)}
                                            className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border ${idx === currentIndex ? "border-emerald-500" : "border-gray-200"
                                                }`}
                                        >
                                            <img src={src} alt={`thumb-${idx}`} className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right: Details */}
                        <div className="space-y-4 text-sm">
                            {/* Pricing & Quantity + Market reference */}
                            <div className="rounded-2xl border border-gray-100 bg-gray-50/60 px-4 py-3">
                                <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                                    Pricing & Quantity
                                </p>
                                <div className="mt-1.5 flex flex-wrap gap-3">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-100">
                                        NPR {product.pricePerUnit} / {product.unit || "unit"}
                                    </span>
                                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-white text-gray-700 text-xs border border-gray-200">
                                        Available:{" "}
                                        <span className="font-medium ml-1">
                                            {product.quantityAvailable} {product.unit || ""}
                                        </span>
                                    </span>
                                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-white text-gray-700 text-xs border border-gray-200">
                                        Min Order:{" "}
                                        <span className="font-medium ml-1">
                                            {product.minQuantity} {product.unit || ""}
                                        </span>
                                    </span>
                                </div>

                                {/* Market price reference */}
                                <div className="mt-3 flex gap-2 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] text-emerald-900">
                                    <div className="mt-0.5">
                                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-semibold text-white shadow-sm">
                                            <Info className="w-3 h-3" />
                                        </span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-[11px]">Government / Market Reference</p>
                                        <p className="mt-0.5">
                                            {hasMarketPrice ? marketPriceDisplay : "Not Mentioned by source."}
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-emerald-900/80">
                                            This reference is based on public market / government data for the selected
                                            crop and region (if available).
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                                    Description
                                </p>
                                <p className="mt-1.5 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                                    {product.description || "No description provided."}
                                </p>
                            </div>

                            {/* Location */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                                        Location
                                    </p>
                                    <div className="mt-1.5 flex items-center gap-2 text-xs text-gray-600">
                                        <MapPin className="w-3 h-3" />
                                        <span>
                                            {product.location?.municipality && `${product.location.municipality}, `}
                                            {product.location?.district || "District not specified"}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                                        Meta
                                    </p>
                                    <p className="mt-1 text-[11px] text-gray-500">
                                        Created on:{" "}
                                        <span className="text-gray-700 font-medium">{dateLabel}</span>
                                    </p>
                                    <p className="text-[11px] text-gray-500">
                                        Views:{" "}
                                        <span className="text-gray-700 font-medium">{product.views || 0}</span>
                                        {" · "}
                                        Avg Rating:{" "}
                                        <span className="text-gray-700 font-medium">
                                            {product.avgRating || 0} ({product.reviewsCount || 0} reviews)
                                        </span>
                                    </p>
                                </div>
                            </div>

                            {/* Tags */}
                            <div>
                                <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                                    Tags
                                </p>
                                <div className="mt-1.5 flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                                    {tags.length > 0 ? (
                                        tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border"
                                                style={tagStyle}
                                            >
                                                <TagIcon className="w-3 h-3" />
                                                {tag}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-[11px] text-gray-400">No tags added.</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer actions */}
                    <div className="mt-6 flex items-center justify-between gap-3">
                        <div className="text-[11px] text-gray-400">
                            Any update will be sent for admin re-approval.
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => onDelete?.(product)}
                                className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-medium text-red-700 hover:bg-red-100"
                            >
                                Delete
                            </button>
                            <button
                                type="button"
                                onClick={() => onEdit?.(product)}
                                className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                            >
                                Edit Product
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
