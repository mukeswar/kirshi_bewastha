import React from "react";
import {
    X,
    Package,
    User2,
    Phone,
    MapPin,
    Calendar,
    BadgeCheck,
    XCircle,
    Truck,
    Handshake,
    CheckCircle2,
    Ban,
} from "lucide-react";
import { getBackendImageUrl } from "../../../utils/backend_image";

const cls = (...c) => c.filter(Boolean).join(" ");
const safeText = (v, f = "—") => (v === null || v === undefined || v === "" ? f : v);

const money = (n) => {
    const v = Number(n || 0);
    if (!Number.isFinite(v)) return "0";
    return v.toLocaleString("en-NP");
};

const formatDateTime = (d) => {
    if (!d) return "—";
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return "—";
    return dt.toLocaleString("en-NP", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const whoLabel = (byId, farmerId, buyerId) => {
    if (!byId) return "Unknown";
    if (String(byId) === String(farmerId)) return "You (Farmer)";
    if (String(byId) === String(buyerId)) return "Buyer";
    return "User";
};

const statusPill = (status = "pending") => {
    const s = String(status).toLowerCase();
    const base =
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold";
    if (s === "pending") return `${base} bg-orange-50 text-orange-800 border-orange-200`;
    if (s === "accepted") return `${base} bg-blue-50 text-blue-800 border-blue-200`;
    if (s === "processing") return `${base} bg-purple-50 text-purple-800 border-purple-200`;
    if (s === "delivered") return `${base} bg-emerald-50 text-emerald-800 border-emerald-200`;
    if (s === "rejected") return `${base} bg-red-50 text-red-800 border-red-200`;
    if (s === "cancelled") return `${base} bg-gray-50 text-gray-700 border-gray-200`;
    return `${base} bg-gray-50 text-gray-700 border-gray-200`;
};

const statusDot = (status = "pending") => {
    const s = String(status).toLowerCase();
    const base = "h-2 w-2 rounded-full";
    if (s === "pending") return `${base} bg-orange-500`;
    if (s === "accepted") return `${base} bg-blue-500`;
    if (s === "processing") return `${base} bg-purple-500`;
    if (s === "delivered") return `${base} bg-emerald-500`;
    if (s === "rejected") return `${base} bg-red-500`;
    if (s === "cancelled") return `${base} bg-gray-400`;
    return `${base} bg-gray-400`;
};

export default function OrderDetailsModal({
    open,
    onClose,

    order,
    farmerId,
    loading = false,

    onAccept,
    onReject,
    onCancel,
    onMarkProcessing,
    onMarkDelivered,
    onCounterOffer,

    isMutating = false,
}) {
    if (!open || !order) return null;

    const product = order?.product || {};
    const buyer = order?.buyer || {};

    const unit = product?.unit || "kg";
    const qty = Number(order?.quantity || 0);

    const postedPrice = Number(product?.pricePerUnit || 0);

    const hist = Array.isArray(order?.bargainHistory) ? order.bargainHistory : [];
    const latest = hist.length ? hist[hist.length - 1] : null;
    const currentPrice = Number(latest?.pricePerUnit ?? order?.unitPrice ?? 0);

    const total = Number(order?.totalPrice || qty * currentPrice || 0);
    const status = order?.status || "pending";

    const imgRaw = Array.isArray(product?.images) ? product.images[0] : null;
    const imgSrc = imgRaw
        ? getBackendImageUrl(String(imgRaw).replace(/\\/g, "/"))
        : "https://via.placeholder.com/700x500?text=Product";

    const buyerId = buyer?._id;
    const canClose = !isMutating && !loading;

    const showPendingButtons = status === "pending";
    const showAcceptedButtons = status === "accepted";
    const showProcessingButtons = status === "processing";
    const showCancelledNote = status === "cancelled" && !!order?.notes;

    const closeThen = (fn) => {
        if (!canClose) return;
        onClose?.();
        setTimeout(() => fn?.(order), 0);
    };

    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center px-4 py-6">
            {/* Backdrop */}
            <button
                type="button"
                className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
                onClick={() => canClose && onClose?.()}
                aria-label="Close backdrop"
            />

            {/* Modal */}
            <div
                className="relative w-full max-w-5xl rounded-[28px] border border-white/30 bg-white shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
            >
                {/* Top gradient bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-lime-300" />

                <div className="p-5 md:p-7">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100">
                                    <Package className="w-5 h-5 text-[var(--primary)]" />
                                </span>

                                <div className="min-w-0">
                                    <h3 className="text-lg md:text-xl font-semibold text-gray-900 leading-tight">
                                        Order Details
                                    </h3>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Created: {formatDateTime(order?.createdAt)}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                <span className={statusPill(status)}>
                                    <span className={statusDot(status)} />
                                    {String(status).toUpperCase()}
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            className={cls(
                                "w-10 h-10 rounded-2xl border bg-white inline-flex items-center justify-center",
                                "border-gray-200 hover:bg-gray-50 active:scale-[0.98] transition",
                                !canClose && "opacity-60 cursor-not-allowed"
                            )}
                            onClick={() => canClose && onClose?.()}
                            disabled={!canClose}
                            aria-label="Close"
                        >
                            <X className="w-5 h-5 text-gray-700" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* LEFT */}
                        <div className="lg:col-span-7 space-y-5">
                            {/* Product */}
                            <div className="rounded-3xl border border-gray-200 bg-white p-4 md:p-5">
                                <div className="flex gap-4">
                                    <div className="w-[140px] h-[110px] md:w-[160px] md:h-[120px] rounded-3xl overflow-hidden border border-gray-200 shrink-0 bg-gray-50 relative">
                                        <img
                                            src={imgSrc}
                                            alt={safeText(product?.name, "Product")}
                                            className="w-full h-full object-cover"
                                        />
                                        {/* subtle overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="text-base font-semibold text-gray-900 truncate">
                                            {safeText(product?.name, "Product")}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1 truncate">
                                            Category:{" "}
                                            {safeText(product?.category?.name || product?.category, "Not Mentioned")}
                                        </p>

                                        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                                            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-3">
                                                <p className="text-[11px] text-gray-500 font-semibold">Qty</p>
                                                <p className="text-sm font-semibold text-gray-900">
                                                    {money(qty)} {unit}
                                                </p>
                                            </div>

                                            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-3">
                                                <p className="text-[11px] text-gray-500 font-semibold">Current</p>
                                                <p className="text-sm font-semibold text-emerald-700">
                                                    NPR {money(currentPrice)}/{unit}
                                                </p>
                                            </div>

                                            <div className="rounded-2xl border border-gray-200 bg-white p-3">
                                                <p className="text-[11px] text-gray-500 font-semibold">Posted</p>
                                                <p className="text-sm font-semibold text-gray-900">
                                                    NPR {money(postedPrice)}/{unit}
                                                </p>
                                            </div>

                                            <div className="rounded-2xl border border-gray-200 bg-white p-3">
                                                <p className="text-[11px] text-gray-500 font-semibold">Total</p>
                                                <p className="text-sm font-semibold text-gray-900">
                                                    NPR {money(total)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Buyer */}
                            <div className="rounded-3xl border border-gray-200 bg-white p-4 md:p-5">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-emerald-50 border border-emerald-100">
                                            <User2 className="w-4 h-4 text-[var(--primary)]" />
                                        </span>
                                        Buyer
                                    </p>
                                </div>

                                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-3">
                                        <p className="text-[11px] text-gray-500 font-semibold">Name</p>
                                        <p className="text-sm font-semibold text-gray-900 truncate">
                                            {safeText(buyer?.username || buyer?.name)}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-3">
                                        <p className="text-[11px] text-gray-500 font-semibold flex items-center gap-2">
                                            <Phone className="w-4 h-4 text-gray-400" />
                                            Phone
                                        </p>
                                        <p className="text-sm font-semibold text-gray-900 truncate">
                                            {safeText(buyer?.phone)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Bargain history */}
                            <div className="rounded-3xl border border-gray-200 bg-white p-4 md:p-5">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-emerald-50 border border-emerald-100">
                                            <Handshake className="w-4 h-4 text-[var(--primary)]" />
                                        </span>
                                        Bargain History
                                    </p>
                                    <p className="text-[11px] text-gray-500">{hist.length} entries</p>
                                </div>

                                {hist.length === 0 ? (
                                    <div className="mt-3 rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                                        No bargain history yet.
                                    </div>
                                ) : (
                                    <div className="mt-4 max-h-[240px] overflow-auto pr-2 space-y-2">
                                        {hist
                                            .slice()
                                            .reverse()
                                            .map((h, idx) => (
                                                <div
                                                    key={`${h?.createdAt || idx}-${idx}`}
                                                    className="rounded-2xl border border-gray-200 bg-gray-50 p-3"
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-semibold text-gray-700">
                                                                {whoLabel(h?.by, farmerId, buyerId)}
                                                            </p>
                                                            <p className="text-[11px] text-gray-500 mt-0.5">
                                                                {formatDateTime(h?.createdAt)}
                                                            </p>
                                                        </div>

                                                        <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[11px] text-gray-800">
                                                            NPR <span className="font-semibold">{money(h?.pricePerUnit)}</span>/{unit}
                                                        </span>
                                                    </div>

                                                    {h?.message ? (
                                                        <p className="mt-2 text-sm text-gray-700">{h.message}</p>
                                                    ) : null}
                                                </div>
                                            ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* RIGHT */}
                        <div className="lg:col-span-5 space-y-5">
                            {/* Delivery */}
                            <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50/60 via-white to-white p-4 md:p-5">
                                <p className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-white border border-emerald-100">
                                        <Truck className="w-4 h-4 text-[var(--primary)]" />
                                    </span>
                                    Delivery Details
                                </p>

                                <div className="mt-4 space-y-3">
                                    <div className="rounded-2xl border border-white/60 bg-white/80 p-3">
                                        <p className="text-[11px] text-gray-500 font-semibold flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-gray-400" />
                                            Address
                                        </p>
                                        <p className="text-sm font-semibold text-gray-900">
                                            {safeText(order?.deliveryInfo?.address, "No address")}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-white/60 bg-white/80 p-3">
                                        <p className="text-[11px] text-gray-500 font-semibold flex items-center gap-2">
                                            <Phone className="w-4 h-4 text-gray-400" />
                                            Contact phone
                                        </p>
                                        <p className="text-sm font-semibold text-gray-900">
                                            {safeText(order?.deliveryInfo?.contactPhone, "—")}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-white/60 bg-white/80 p-3">
                                        <p className="text-[11px] text-gray-500 font-semibold flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-gray-400" />
                                            Preferred delivery date
                                        </p>
                                        <p className="text-sm font-semibold text-gray-900">
                                            {order?.deliveryInfo?.preferredDeliveryDate
                                                ? formatDateTime(order.deliveryInfo.preferredDeliveryDate)
                                                : "—"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Cancelled note */}
                            {showCancelledNote ? (
                                <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 md:p-5">
                                    <p className="text-sm font-semibold text-amber-900 flex items-center gap-2">
                                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-white border border-amber-200">
                                            <Ban className="w-4 h-4 text-amber-700" />
                                        </span>
                                        Cancellation Note
                                    </p>
                                    <p className="mt-3 text-sm text-amber-900">{order?.notes}</p>
                                </div>
                            ) : null}

                            {/* Actions */}
                            <div className="rounded-3xl border border-gray-200 bg-white p-4 md:p-5">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-semibold text-gray-800">Actions</p>
                                    {isMutating ? (
                                        <span className="text-[11px] text-gray-500">Updating…</span>
                                    ) : null}
                                </div>

                                {status === "rejected" || status === "delivered" || status === "cancelled" ? (
                                    <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                                        No actions available for this status.
                                    </div>
                                ) : (
                                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {showPendingButtons && (
                                            <>
                                                <button
                                                    type="button"
                                                    disabled={isMutating}
                                                    onClick={() => closeThen(onAccept)}
                                                    className={cls(
                                                        "btn-primary w-full inline-flex items-center justify-center gap-2",
                                                        "rounded-2xl"
                                                    )}
                                                >
                                                    <BadgeCheck className="w-4 h-4" />
                                                    Accept
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={isMutating}
                                                    onClick={() => closeThen(onCounterOffer)}
                                                    className={cls(
                                                        "btn-outline w-full inline-flex items-center justify-center gap-2",
                                                        "rounded-2xl"
                                                    )}
                                                >
                                                    <Handshake className="w-4 h-4" />
                                                    Counter
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={isMutating}
                                                    onClick={() => closeThen(onReject)}
                                                    className={cls(
                                                        "btn-outline w-full inline-flex items-center justify-center gap-2 sm:col-span-2",
                                                        "rounded-2xl border-red-200 text-red-600 hover:bg-red-50"
                                                    )}
                                                >
                                                    <XCircle className="w-4 h-4" />
                                                    Reject
                                                </button>
                                            </>
                                        )}

                                        {showAcceptedButtons && (
                                            <button
                                                type="button"
                                                disabled={isMutating}
                                                onClick={() => closeThen(onMarkProcessing)}
                                                className="btn-primary w-full inline-flex items-center justify-center gap-2 rounded-2xl sm:col-span-2"
                                            >
                                                <Package className="w-4 h-4" />
                                                Mark Processing
                                            </button>
                                        )}

                                        {showProcessingButtons && (
                                            <>
                                                <button
                                                    type="button"
                                                    disabled={isMutating}
                                                    onClick={() => closeThen(onCancel)}
                                                    className="btn-outline w-full inline-flex items-center justify-center gap-2 rounded-2xl border-red-200 text-red-600 hover:bg-red-50"
                                                >
                                                    <Ban className="w-4 h-4" />
                                                    Cancel
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={isMutating}
                                                    onClick={() => closeThen(onMarkDelivered)}
                                                    className="btn-primary w-full inline-flex items-center justify-center gap-2 rounded-2xl"
                                                >
                                                    <CheckCircle2 className="w-4 h-4" />
                                                    Delivered
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}

                                <p className="mt-4 text-[11px] text-gray-500">
                                    Tip: Counter Offer is allowed only for <b>pending</b>. Processing can be cancelled by farmer with note.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Loading overlay */}
                {loading ? (
                    <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                        <div className="rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
                            <p className="text-sm text-gray-700">Loading…</p>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
