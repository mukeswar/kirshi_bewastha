// src/components/Admin/modals/AdminProductViewModal.jsx
import React, { useMemo, useState, useEffect } from "react";
import {
    X,
    ChevronLeft,
    ChevronRight,
    Tag as TagIcon,
    MapPin,
    User,
    Mail,
    Phone,
    BadgeCheck,
    Calendar,
    Eye,
    Info,
    Check,
    Ban,
} from "lucide-react";
import ConfirmModal from "../../common/ConfirmModal";
import RejectReasonModal from "./RejectionReasonModal";

import {
    useAdminProduct,
    useApproveAdminProduct,
    useRejectAdminProduct,
} from "../../../hooks/Admin/useProductTan";

import { getBackendImageUrl } from "../../../utils/backend_image";

/* ------------------------------
   Helpers
--------------------------------- */
function safeText(val, fallback = "—") {
    if (val === null || val === undefined) return fallback;
    if (typeof val === "string") return val.trim() ? val : fallback;
    return String(val);
}

function formatDate(value) {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString();
}

function locationToText(location) {
    if (!location) return "—";
    if (typeof location === "string") return location || "—";
    if (typeof location === "object") {
        const parts = [location?.municipality, location?.district].filter(Boolean);
        return parts.length ? parts.join(", ") : "—";
    }
    return "—";
}

function getStatusPillClass(status) {
    const s = String(status || "").toLowerCase();
    if (s === "approved")
        return "border-emerald-200 bg-emerald-50 text-emerald-700 shadow-[0_0_0_1px_rgba(16,185,129,0.08)]";
    if (s === "rejected")
        return "border-red-200 bg-red-50 text-red-700 shadow-[0_0_0_1px_rgba(248,113,113,0.08)]";
    return "border-amber-200 bg-amber-50 text-amber-700 shadow-[0_0_0_1px_rgba(245,158,11,0.08)]";
}

/**
 * Category color -> badge inline style
 * Expecting HEX from backend like "#00AE42" OR some string.
 */
function makeColorStyle(color, type = "category") {
    const c = String(color || "").trim();
    const fallback = "#059669";
    const base = c.startsWith("#") ? c : fallback;

    // softer background
    const bg = type === "tag" ? `${base}10` : `${base}15`;

    return {
        borderColor: base,
        color: base,
        backgroundColor: bg,
    };
}

export default function AdminProductViewModal({ productId, onClose }) {
    const { product, isLoading, isError, refetch } = useAdminProduct(productId);

    // approve/reject mutations
    const { mutate: approveProduct, isLoading: isApproving } =
        useApproveAdminProduct();
    const { mutate: rejectProduct, isLoading: isRejecting } =
        useRejectAdminProduct();

    // gallery
    const images = useMemo(() => {
        const raw = product?.images || [];
        if (!Array.isArray(raw) || raw.length === 0) return [];
        return raw
            .map((p) => (p ? p.replace(/\\/g, "/") : ""))
            .filter(Boolean)
            .map((p) => getBackendImageUrl(p));
    }, [product]);

    const [currentIndex, setCurrentIndex] = useState(0);

    // Reset gallery index if product/images change
    useEffect(() => {
        setCurrentIndex(0);
    }, [productId, images.length]);

    const handlePrev = () => {
        if (images.length === 0) return;
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const handleNext = () => {
        if (images.length === 0) return;
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    // approve confirm
    const [showApproveConfirm, setShowApproveConfirm] = useState(false);

    // reject confirm -> reject reason modal
    const [showRejectConfirm, setShowRejectConfirm] = useState(false);
    const [showRejectReasonModal, setShowRejectReasonModal] = useState(false);

    const status = String(product?.status || "pending").toLowerCase();
    const isPending = status === "pending";

    const categoryName = product?.category?.name || product?.category?.slug || "—";
    const categoryColor = product?.category?.color || "#059669";

    const categoryStyle = makeColorStyle(categoryColor, "category");
    const tagStyle = makeColorStyle(categoryColor, "tag");

    const tags = Array.isArray(product?.tags) ? product.tags : [];

    const marketPriceReferenceRaw = product?.marketPriceReference || "Not Mentioned";
    const hasMarketPrice =
        marketPriceReferenceRaw && marketPriceReferenceRaw !== "Not Mentioned";
    const marketPriceDisplay = hasMarketPrice
        ? `NPR ${marketPriceReferenceRaw}`
        : "Not Mentioned";

    const farmer = product?.farmer || {};
    const farmerName = safeText(farmer?.username, "—");
    const farmerEmail = safeText(farmer?.email, "");
    const farmerPhone = safeText(farmer?.phone, "");
    const farmerVerified = !!farmer?.isVerified;

    const createdAt = formatDate(product?.createdAt);
    const updatedAt = formatDate(product?.updatedAt);

    const rejectionReason = safeText(product?.rejectionReason, "");
    const canShowRejectionReason =
        status === "rejected" && rejectionReason !== "—" && rejectionReason !== "";

    const closeAll = () => {
        setShowApproveConfirm(false);
        setShowRejectConfirm(false);
        setShowRejectReasonModal(false);
    };

    /* ------------------------------
       Actions
    --------------------------------- */
    const requestApprove = () => setShowApproveConfirm(true);

    const confirmApprove = () => {
        if (!product?._id) return;

        approveProduct(product._id, {
            onSuccess: async () => {
                setShowApproveConfirm(false);
                await refetch();
            },
            onError: () => {
                setShowApproveConfirm(false);
            },
        });
    };

    const cancelApprove = () => setShowApproveConfirm(false);

    const requestReject = () => setShowRejectConfirm(true);

    const confirmRejectStep1 = () => {
        setShowRejectConfirm(false);
        setShowRejectReasonModal(true);
    };

    const cancelReject = () => setShowRejectConfirm(false);

    const submitRejectReason = ({ reason }) => {
        if (!product?._id) return;

        rejectProduct(
            { id: product._id, reason },
            {
                onSuccess: async () => {
                    setShowRejectReasonModal(false);
                    await refetch();
                },
                onError: () => {
                    setShowRejectReasonModal(false);
                },
            }
        );
    };

    const isBusy = isApproving || isRejecting;

    /* ------------------------------
       Loading / Error
    --------------------------------- */
    if (!productId) return null;

    if (isLoading) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3">
                <div className="bg-white rounded-2xl px-6 py-4 text-sm text-gray-600 shadow-xl">
                    Loading product details…
                </div>
            </div>
        );
    }

    if (isError || !product) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3">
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

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3">
                <div className="absolute inset-0" aria-hidden="true" onClick={onClose} />

                <div className="relative max-w-5xl w-full max-h-[92vh]">
                    <div className="relative bg-white rounded-3xl shadow-2xl p-5 md:p-7 overflow-y-auto max-h-[92vh]">
                        {/* Close */}
                        <button
                            type="button"
                            onClick={() => {
                                closeAll();
                                onClose?.();
                            }}
                            className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100"
                            aria-label="Close"
                        >
                            <X className="w-4 h-4 text-gray-600" />
                        </button>

                        {/* Header */}
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 pr-10">
                            <div>
                                <h2 className="text-lg md:text-xl font-semibold text-gray-900">
                                    {safeText(product?.name, "Product")}
                                </h2>
                                <p className="text-[11px] text-gray-500 mt-0.5">
                                    Product ID:{" "}
                                    <span className="font-mono text-[10px] bg-gray-50 px-1.5 py-0.5 rounded-md border border-gray-100">
                                        {product?._id}
                                    </span>
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border"
                                    style={categoryStyle}
                                    title="Category"
                                >
                                    {categoryName}
                                </span>

                                <span
                                    className={[
                                        "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border",
                                        getStatusPillClass(status),
                                    ].join(" ")}
                                >
                                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                    <span className="uppercase tracking-wide">Status</span>
                                    <span className="capitalize">· {status}</span>
                                </span>
                            </div>
                        </div>

                        {/* Rejection reason (if rejected) */}
                        {canShowRejectionReason && (
                            <div className="mt-4 rounded-2xl border border-red-100 bg-red-50/70 px-4 py-3 text-sm text-red-800">
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-red-700">
                                    Rejection Reason
                                </p>
                                <p className="mt-1 text-sm text-red-900/90 leading-relaxed">
                                    {rejectionReason}
                                </p>
                            </div>
                        )}

                        <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Left: Image gallery */}
                            <div>
                                <div className="relative w-full aspect-[4/3] rounded-2xl bg-gray-100 overflow-hidden flex items-center justify-center">
                                    {images.length > 0 ? (
                                        <>
                                            <img
                                                src={images[currentIndex]}
                                                alt={`${safeText(product?.name, "Product")} ${currentIndex + 1
                                                    }`}
                                                className="w-full h-full object-cover"
                                            />

                                            {images.length > 1 && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={handlePrev}
                                                        className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 flex items-center justify-center shadow hover:bg-white"
                                                        aria-label="Previous image"
                                                    >
                                                        <ChevronLeft className="w-4 h-4 text-gray-700" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={handleNext}
                                                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 flex items-center justify-center shadow hover:bg-white"
                                                        aria-label="Next image"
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
                                                            className={`w-2 h-2 rounded-full border border-white ${idx === currentIndex
                                                                ? "bg-emerald-500"
                                                                : "bg-white/60"
                                                                }`}
                                                            aria-label={`Go to image ${idx + 1}`}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <span className="text-xs text-gray-400">
                                            No product images
                                        </span>
                                    )}
                                </div>

                                {images.length > 1 && (
                                    <div className="mt-3 flex gap-2 overflow-x-auto">
                                        {images.map((src, idx) => (
                                            <button
                                                type="button"
                                                key={idx}
                                                onClick={() => setCurrentIndex(idx)}
                                                className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border ${idx === currentIndex
                                                    ? "border-emerald-500"
                                                    : "border-gray-200"
                                                    }`}
                                                aria-label={`Thumbnail ${idx + 1}`}
                                            >
                                                <img
                                                    src={src}
                                                    alt={`thumb-${idx}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Right: Details */}
                            <div className="space-y-4 text-sm">
                                {/* Pricing & Stock */}
                                <div className="rounded-2xl border border-gray-100 bg-gray-50/60 px-4 py-3">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                                        Pricing & Stock
                                    </p>

                                    <div className="mt-2 flex flex-wrap gap-2.5">
                                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-100">
                                            NPR {safeText(product?.pricePerUnit, "0")} /{" "}
                                            {safeText(product?.unit, "unit")}
                                        </span>

                                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-white text-gray-700 text-xs border border-gray-200">
                                            Qty:{" "}
                                            <span className="font-medium ml-1">
                                                {safeText(product?.quantityAvailable, "0")}{" "}
                                                {safeText(product?.unit, "")}
                                            </span>
                                        </span>

                                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-white text-gray-700 text-xs border border-gray-200">
                                            Min:{" "}
                                            <span className="font-medium ml-1">
                                                {safeText(product?.minQuantity, "1")}{" "}
                                                {safeText(product?.unit, "")}
                                            </span>
                                        </span>
                                    </div>

                                    {/* Market reference */}
                                    <div className="mt-3 flex gap-2 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] text-emerald-900">
                                        <div className="mt-0.5">
                                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-semibold text-white shadow-sm">
                                                <Info className="w-3 h-3" />
                                            </span>
                                        </div>
                                        <div>
                                            <p className="font-medium text-[11px]">
                                                Government / Market Reference
                                            </p>
                                            <p className="mt-0.5">{marketPriceDisplay}</p>
                                            <p className="mt-0.5 text-[10px] text-emerald-900/80">
                                                Based on public market/government data (if available).
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="rounded-2xl border border-gray-100 bg-white px-4 py-3">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400 flex items-center gap-2">
                                        <Eye className="w-3.5 h-3.5" />
                                        Description
                                    </p>
                                    <p className="mt-1.5 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                                        {safeText(product?.description, "No description provided.")}
                                    </p>
                                </div>

                                {/* Location + Meta */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="rounded-2xl border border-gray-100 bg-white px-4 py-3">
                                        <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                                            Location
                                        </p>
                                        <div className="mt-1.5 flex items-center gap-2 text-xs text-gray-700">
                                            <MapPin className="w-4 h-4 text-gray-500" />
                                            <span>{locationToText(product?.location)}</span>
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-gray-100 bg-white px-4 py-3">
                                        <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                                            Meta
                                        </p>
                                        <div className="mt-1.5 space-y-1 text-xs text-gray-600">
                                            <p className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-gray-500" />
                                                Created:{" "}
                                                <span className="font-medium text-gray-800">
                                                    {createdAt}
                                                </span>
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-gray-500" />
                                                Updated:{" "}
                                                <span className="font-medium text-gray-800">
                                                    {updatedAt}
                                                </span>
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <Eye className="w-4 h-4 text-gray-500" />
                                                Views:{" "}
                                                <span className="font-medium text-gray-800">
                                                    {safeText(product?.views, 0)}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Farmer details */}
                                <div className="rounded-2xl border border-gray-100 bg-white px-4 py-3">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                                        Farmer
                                    </p>

                                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div className="flex items-center gap-2 text-sm text-gray-800">
                                            <User className="w-4 h-4 text-gray-500" />
                                            <span className="font-medium">{farmerName}</span>
                                            {farmerVerified && (
                                                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
                                                    <BadgeCheck className="w-3.5 h-3.5" />
                                                    Verified
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-gray-700">
                                            <Mail className="w-4 h-4 text-gray-500" />
                                            <span className="truncate">{farmerEmail || "—"}</span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-gray-700">
                                            <Phone className="w-4 h-4 text-gray-500" />
                                            <span>{farmerPhone || "—"}</span>
                                        </div>

                                        {/* ✅ FIXED: Farmer location object -> text */}
                                        <div className="text-sm text-gray-700 flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-gray-500" />
                                            <span>{locationToText(farmer?.location)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Tags */}
                                <div className="rounded-2xl border border-gray-100 bg-white px-4 py-3">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                                        Tags
                                    </p>
                                    <div className="mt-2 flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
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
                                            <span className="text-[11px] text-gray-400">
                                                No tags added.
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Reviews */}
                                <div className="rounded-2xl border border-gray-100 bg-white px-4 py-3">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                                        Reviews
                                    </p>
                                    <div className="mt-2 text-xs text-gray-700">
                                        Avg Rating:{" "}
                                        <span className="font-medium text-gray-900">
                                            {safeText(product?.avgRating, 0)}
                                        </span>{" "}
                                        · Reviews:{" "}
                                        <span className="font-medium text-gray-900">
                                            {safeText(product?.reviewsCount, 0)}
                                        </span>
                                    </div>
                                </div>

                                {/* Action buttons (only when pending) */}
                                {isPending && (
                                    <div className="flex items-center justify-end gap-3 pt-2">
                                        <button
                                            type="button"
                                            onClick={requestReject}
                                            disabled={isBusy}
                                            className={[
                                                "inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700",
                                                isBusy ? "opacity-70 cursor-not-allowed" : "",
                                            ].join(" ")}
                                        >
                                            <Ban className="w-4 h-4" />
                                            Reject
                                        </button>

                                        <button
                                            type="button"
                                            onClick={requestApprove}
                                            disabled={isBusy}
                                            className={[
                                                "inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700",
                                                isBusy ? "opacity-70 cursor-not-allowed" : "",
                                            ].join(" ")}
                                        >
                                            <Check className="w-4 h-4" />
                                            {isApproving ? "Approving..." : "Approve"}
                                        </button>
                                    </div>
                                )}

                                {!isPending && (
                                    <div className="text-[11px] text-gray-400 pt-1">
                                        This product is already{" "}
                                        <span className="font-medium text-gray-700">{status}</span>.
                                        Actions are disabled.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ✅ Approve confirmation */}
            {showApproveConfirm && (
                <ConfirmModal
                    title="Approve Product"
                    message={`Approve "${safeText(
                        product?.name,
                        "this product"
                    )}"? This will make it visible to buyers.`}
                    confirmLabel={isApproving ? "Approving..." : "Yes, approve"}
                    cancelLabel="No, cancel"
                    onConfirm={confirmApprove}
                    onCancel={cancelApprove}
                    disableConfirm={isApproving}
                    variant="default"
                />
            )}

            {/* ✅ Reject confirmation (step 1) */}
            {showRejectConfirm && (
                <ConfirmModal
                    title="Reject Product"
                    message={`Reject "${safeText(
                        product?.name,
                        "this product"
                    )}"? You'll add a rejection reason next.`}
                    confirmLabel="Continue"
                    cancelLabel="No, cancel"
                    onConfirm={confirmRejectStep1}
                    onCancel={cancelReject}
                    disableConfirm={false}
                    variant="danger"
                />
            )}

            {/* ✅ Reject reason modal (step 2) */}
            <RejectReasonModal
                open={showRejectReasonModal}
                title="Reject Product"
                subtitle={`Provide a reason for rejecting "${safeText(
                    product?.name,
                    "this product"
                )}".`}
                confirmLabel={isRejecting ? "Rejecting..." : "Reject Product"}
                cancelLabel="Cancel"
                isSubmitting={isRejecting}
                onClose={() => setShowRejectReasonModal(false)}
                onSubmit={submitRejectReason}
            />
        </>
    );
}
