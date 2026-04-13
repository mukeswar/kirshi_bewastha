// src/pages/Admin/Modal/ViewAdminOrderModal.jsx
import React from "react";
import {
    X,
    Package,
    User2,
    Phone,
    MapPin,
    Calendar,
    BadgeCheck,
    Truck,
    CheckCircle2,
    Ban,
    Handshake,
    ChevronLeft,
    ChevronRight,
    Image as ImageIcon,
} from "lucide-react";

import { useAdminOrderByIdQuery } from "../../../hooks/Admin/useAdminOrderTan";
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

// ✅ FIX: convert location object -> "Municipality, District"
const locationToText = (loc) => {
    if (!loc) return "—";
    if (typeof loc === "string") return loc;
    if (typeof loc === "object") {
        const parts = [loc?.municipality, loc?.district].filter(Boolean);
        return parts.join(", ") || "—";
    }
    return "—";
};

const statusMeta = {
    pending: { label: "Pending", pill: "bg-amber-50 text-amber-700 border-amber-200", icon: Package },
    accepted: { label: "Accepted", pill: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: BadgeCheck },
    processing: { label: "Processing", pill: "bg-blue-50 text-blue-700 border-blue-200", icon: Truck },
    delivered: { label: "Delivered", pill: "bg-green-50 text-green-700 border-green-200", icon: CheckCircle2 },
    cancelled: { label: "Cancelled", pill: "bg-gray-50 text-gray-700 border-gray-200", icon: Ban },
    rejected: { label: "Rejected", pill: "bg-red-50 text-red-700 border-red-200", icon: Ban },
};

function StatusPill({ status }) {
    const s = String(status || "pending").toLowerCase();
    const meta =
        statusMeta[s] || {
            label: safeText(status),
            pill: "bg-gray-50 text-gray-700 border-gray-200",
            icon: Package,
        };
    const Icon = meta.icon;

    return (
        <span className={cls("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border", meta.pill)}>
            <Icon className="w-4 h-4" />
            {meta.label}
        </span>
    );
}

function InfoRow({ label, value, icon: Icon }) {
    return (
        <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl border border-gray-200 bg-white flex items-center justify-center shrink-0">
                <Icon className="w-4.5 h-4.5 text-gray-700" />
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-semibold text-gray-500">{label}</p>
                <p className="text-sm font-medium text-gray-900 break-words">{safeText(value)}</p>
            </div>
        </div>
    );
}

function ProductImageGallery({ images, name }) {
    const list = Array.isArray(images) ? images.filter(Boolean) : [];
    const [idx, setIdx] = React.useState(0);

    React.useEffect(() => {
        setIdx(0);
    }, [list.length]);

    const has = list.length > 0;

    const normalize = (raw) => {
        if (!raw) return "";
        const s = String(raw);
        return s.startsWith("http") ? s : getBackendImageUrl(s.replace(/\\/g, "/"));
    };

    const current = has ? normalize(list[idx]) : "https://via.placeholder.com/800x520?text=Product";

    const goPrev = () => setIdx((p) => (p - 1 + list.length) % list.length);
    const goNext = () => setIdx((p) => (p + 1) % list.length);

    return (
        <div className="rounded-2xl border border-gray-200 overflow-hidden bg-white">
            <div className="relative">
                <img src={current} alt={safeText(name, "Product")} className="w-full h-[220px] object-cover" />

                {list.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={goPrev}
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl bg-white/90 border border-gray-200 inline-flex items-center justify-center hover:bg-white"
                            aria-label="Previous image"
                        >
                            <ChevronLeft className="w-5 h-5 text-gray-700" />
                        </button>

                        <button
                            type="button"
                            onClick={goNext}
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl bg-white/90 border border-gray-200 inline-flex items-center justify-center hover:bg-white"
                            aria-label="Next image"
                        >
                            <ChevronRight className="w-5 h-5 text-gray-700" />
                        </button>
                    </>
                )}

                {list.length > 1 && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white/85 border border-gray-200 rounded-full px-3 py-1.5">
                        {list.slice(0, 10).map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => setIdx(i)}
                                className={cls("w-2.5 h-2.5 rounded-full transition-all", i === idx ? "bg-[var(--primary)]" : "bg-gray-300 hover:bg-gray-400")}
                                aria-label={`Go to image ${i + 1}`}
                            />
                        ))}
                        {list.length > 10 ? <span className="text-[10px] text-gray-500 ml-1">+{list.length - 10}</span> : null}
                    </div>
                )}
            </div>

            {/* Thumbnails */}
            <div className="p-3 border-t border-gray-100">
                {list.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600 flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-gray-500" />
                        No images available
                    </div>
                ) : (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        {list.map((raw, i) => {
                            const src = normalize(raw);
                            const active = i === idx;
                            return (
                                <button
                                    key={`${String(raw)}-${i}`}
                                    type="button"
                                    onClick={() => setIdx(i)}
                                    className={cls(
                                        "shrink-0 rounded-xl border overflow-hidden w-20 h-14 bg-white",
                                        active ? "border-emerald-300 ring-2 ring-emerald-200" : "border-gray-200 hover:border-gray-300"
                                    )}
                                    aria-label={`Select image ${i + 1}`}
                                >
                                    <img src={src} alt={`thumb-${i}`} className="w-full h-full object-cover" />
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function ViewAdminOrderModal({ open, orderId, onClose }) {
    const { order, isLoading, isError, isFetching } = useAdminOrderByIdQuery(orderId, {
        enabled: open && !!orderId,
    });

    React.useEffect(() => {
        if (!open) return;
        const onEsc = (e) => e.key === "Escape" && onClose?.();
        window.addEventListener("keydown", onEsc);
        return () => window.removeEventListener("keydown", onEsc);
    }, [open, onClose]);

    if (!open) return null;

    const product = order?.product || {};
    const farmer = order?.farmer || {};
    const buyer = order?.buyer || {};
    const delivery = order?.deliveryInfo || {};

    const unit = safeText(product?.unit, "unit");
    const qty = Number(order?.quantity || 0);
    const unitPrice = Number(order?.unitPrice || 0);
    const total = Number(order?.totalPrice || 0);

    const history = Array.isArray(order?.bargainHistory)
        ? order.bargainHistory.slice().sort((a, b) => new Date(b?.createdAt) - new Date(a?.createdAt))
        : [];

    const latestReply = history[0] || null;
    const latestByFarmer = latestReply && String(latestReply?.by?._id || latestReply?.by || "") === String(farmer?._id || "");

    return (
        <div className="fixed inset-0 z-[80]">
            <button type="button" className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} aria-label="Close" />

            <div className="absolute left-1/2 top-1/2 w-[min(980px,94vw)] max-h-[92vh] -translate-x-1/2 -translate-y-1/2 overflow-auto">
                <div className="card p-5 md:p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-gray-900">Order Details</p>
                            <p className="mt-1 text-xs text-gray-500">
                                Full order info including delivery & bargain history
                                {isFetching ? <span className="ml-2 text-gray-400">Updating…</span> : null}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="w-10 h-10 rounded-xl border border-gray-200 bg-white inline-flex items-center justify-center hover:bg-gray-50"
                            aria-label="Close"
                        >
                            <X className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>

                    {isLoading ? (
                        <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-6 text-sm text-gray-600 text-center">Loading order details…</div>
                    ) : isError ? (
                        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 text-center">Failed to load order details.</div>
                    ) : !order ? (
                        <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-6 text-sm text-gray-600 text-center">Order not found.</div>
                    ) : (
                        <>
                            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
                                {/* Product card */}
                                <div className="lg:col-span-5">
                                    <ProductImageGallery images={product?.images || []} name={product?.name} />

                                    <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-gray-900 truncate">{safeText(product?.name, "Product")}</p>
                                                <p className="mt-1 text-xs text-gray-500 truncate">Category: {safeText(product?.category?.name || product?.category, "—")}</p>
                                            </div>
                                            <StatusPill status={order?.status} />
                                        </div>

                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <span className="badge-soft border inline-flex items-center gap-2">
                                                Qty: <span className="font-semibold">{money(qty)}</span> {unit}
                                            </span>
                                            <span className="badge-soft border inline-flex items-center gap-2">
                                                Unit: <span className="font-semibold">Rs {money(unitPrice)}</span>/{unit}
                                            </span>
                                            <span className="badge-soft border inline-flex items-center gap-2">
                                                Total: <span className="font-semibold text-emerald-700">Rs {money(total)}</span>
                                            </span>
                                        </div>

                                        {order?.initialOfferedPrice != null && (
                                            <div className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-800">
                                                <span className="font-semibold">Initial Offered Price:</span> Rs {money(order.initialOfferedPrice)} / {unit}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Details */}
                                <div className="lg:col-span-7 space-y-4">
                                    <div className="rounded-2xl border border-gray-200 bg-white p-4">
                                        <p className="text-xs font-semibold text-gray-700 mb-3">Buyer & Farmer</p>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                                                <p className="text-[11px] font-semibold text-gray-500 mb-3">Buyer</p>
                                                <div className="space-y-3">
                                                    <InfoRow label="Name" value={buyer?.username || buyer?.name} icon={User2} />
                                                    <InfoRow label="Phone" value={buyer?.phone} icon={Phone} />
                                                    <InfoRow label="Location" value={locationToText(buyer?.location)} icon={MapPin} />
                                                </div>
                                            </div>

                                            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                                                <p className="text-[11px] font-semibold text-gray-500 mb-3">Farmer</p>
                                                <div className="space-y-3">
                                                    <InfoRow label="Name" value={farmer?.username || farmer?.name} icon={User2} />
                                                    <InfoRow label="Phone" value={farmer?.phone} icon={Phone} />
                                                    <InfoRow label="Location" value={locationToText(farmer?.location)} icon={MapPin} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-gray-200 bg-white p-4">
                                        <p className="text-xs font-semibold text-gray-700 mb-3">Delivery Information</p>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <InfoRow label="Contact Name" value={delivery?.contactName} icon={User2} />
                                            <InfoRow label="Contact Phone" value={delivery?.contactPhone} icon={Phone} />
                                            <div className="md:col-span-2">
                                                <InfoRow label="Address" value={delivery?.address} icon={MapPin} />
                                            </div>
                                            <InfoRow label="Preferred Delivery Date" value={formatDateTime(delivery?.preferredDeliveryDate)} icon={Calendar} />
                                            <InfoRow label="Created At" value={formatDateTime(order?.createdAt)} icon={Calendar} />
                                            {order?.acceptedAt ? <InfoRow label="Accepted At" value={formatDateTime(order?.acceptedAt)} icon={BadgeCheck} /> : null}
                                            {order?.deliveredAt ? <InfoRow label="Delivered At" value={formatDateTime(order?.deliveredAt)} icon={CheckCircle2} /> : null}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {order?.notes ? (
                                <div className="mt-5 rounded-2xl border border-amber-100 bg-amber-50 p-4">
                                    <p className="text-xs font-semibold text-amber-800">Order Notes</p>
                                    <p className="mt-1 text-sm text-amber-900">{order.notes}</p>
                                </div>
                            ) : null}

                            {latestReply ? (
                                <div className={cls("mt-5 rounded-2xl border p-4", latestByFarmer ? "border-emerald-200 bg-emerald-50" : "border-blue-200 bg-blue-50")}>
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={cls(
                                                    "w-10 h-10 rounded-2xl border inline-flex items-center justify-center",
                                                    latestByFarmer ? "border-emerald-200 bg-white text-emerald-700" : "border-blue-200 bg-white text-blue-700"
                                                )}
                                            >
                                                <Handshake className="w-5 h-5" />
                                            </span>
                                            <div>
                                                <p className={cls("text-xs font-semibold", latestByFarmer ? "text-emerald-800" : "text-blue-800")}>
                                                    Latest Bargain Reply {latestByFarmer ? "(Farmer)" : "(Buyer)"}
                                                </p>
                                                <p className="text-[11px] text-gray-600">{formatDateTime(latestReply?.createdAt)}</p>
                                            </div>
                                        </div>

                                        <span
                                            className={cls(
                                                "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border bg-white",
                                                latestByFarmer ? "border-emerald-200 text-emerald-700" : "border-blue-200 text-blue-700"
                                            )}
                                        >
                                            Rs {money(latestReply?.pricePerUnit)} / {unit}
                                        </span>
                                    </div>

                                    {latestReply?.message ? (
                                        <p className={cls("mt-3 text-sm", latestByFarmer ? "text-emerald-900" : "text-blue-900")}>{latestReply.message}</p>
                                    ) : (
                                        <p className="mt-3 text-sm text-gray-700">—</p>
                                    )}
                                </div>
                            ) : (
                                <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">No bargain history for this order.</div>
                            )}

                            {history.length > 0 ? (
                                <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-4">
                                    <p className="text-xs font-semibold text-gray-700 mb-3">Bargain History</p>

                                    <div className="space-y-3">
                                        {history.map((h, i) => {
                                            const byFarmer = String(h?.by?._id || h?.by || "") === String(farmer?._id || "");
                                            return (
                                                <div
                                                    key={`${h?.createdAt || i}-${i}`}
                                                    className={cls("rounded-2xl border p-4", byFarmer ? "border-emerald-100 bg-emerald-50/60" : "border-blue-100 bg-blue-50/60")}
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <p className="text-xs font-semibold text-gray-700">
                                                            {byFarmer ? "Farmer" : "Buyer"} • {formatDateTime(h?.createdAt)}
                                                        </p>
                                                        <span className="text-xs font-semibold text-gray-800">
                                                            Rs {money(h?.pricePerUnit)} / {unit}
                                                        </span>
                                                    </div>
                                                    {h?.message ? <p className="mt-2 text-sm text-gray-800">{h.message}</p> : <p className="mt-2 text-sm text-gray-600">—</p>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : null}

                            <div className="mt-6 flex items-center justify-end gap-2">
                                <button type="button" onClick={onClose} className="btn-outline !px-4 !py-2">
                                    Close
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
