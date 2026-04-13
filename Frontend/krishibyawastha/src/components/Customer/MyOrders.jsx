// src/pages/Customer/MyOrders.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import {
    Package,
    Calendar,
    MapPin,
    Phone,
    User2,
    BadgeCheck,
    Hourglass,
    CheckCircle2,
    XCircle,
    Ban,
    Handshake,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Search,
    ArrowLeft,
    MessageCircle,
    Sparkles,
    Info,
} from "lucide-react";

import { AuthContext } from "../../auth/AuthProvider";
import BargainModal from "../common/BargainModal";
import CancelOrderModal from "./Modal/CancelOrderModal";
import { getBackendImageUrl } from "../../utils/backend_image";

import {
    useMyOrdersQuery,
    useBargainOrderMutation,
    useCancelOrderMutation,
    useCancelAcceptedOrderMutation,
} from "../../hooks/Customer/useOrderTan"; // ✅ keep your path

const cls = (...c) => c.filter(Boolean).join(" ");
const safeText = (v, f = "—") => (v === null || v === undefined || v === "" ? f : v);

const money = (n) => {
    const v = Number(n || 0);
    if (Number.isNaN(v)) return "0";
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

const statusMeta = {
    pending: { label: "Pending", icon: Hourglass, pill: "bg-amber-50 text-amber-700 border-amber-200" },
    accepted: { label: "Accepted", icon: BadgeCheck, pill: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    processing: { label: "Processing", icon: Package, pill: "bg-blue-50 text-blue-700 border-blue-200" },
    delivered: { label: "Delivered", icon: CheckCircle2, pill: "bg-green-50 text-green-700 border-green-200" },
    cancelled: { label: "Cancelled", icon: Ban, pill: "bg-gray-50 text-gray-700 border-gray-200" },
    rejected: { label: "Rejected", icon: XCircle, pill: "bg-red-50 text-red-700 border-red-200" },
};

const TABS = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "accepted", label: "Accepted" },
    { key: "processing", label: "Processing" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
    { key: "rejected", label: "Rejected" },
];

function StatusPill({ status }) {
    const meta =
        statusMeta[status] || {
            label: safeText(status),
            icon: Package,
            pill: "bg-gray-50 text-gray-700 border-gray-200",
        };
    const Icon = meta.icon;

    return (
        <span className={cls("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border", meta.pill)}>
            <Icon className="w-4 h-4" />
            {meta.label}
        </span>
    );
}

/* ✅ Latest farmer reply from bargainHistory (pending highlight) */
const getLatestFarmerBargainReply = (order) => {
    const hist = Array.isArray(order?.bargainHistory) ? order.bargainHistory : [];
    if (!hist.length) return null;

    const farmerId = order?.farmer?._id ?? order?.farmerId;
    if (!farmerId) return null;

    for (let i = hist.length - 1; i >= 0; i--) {
        const h = hist[i];
        if (String(h?.by) === String(farmerId)) return h;
    }
    return null;
};

function SkeletonCard() {
    return (
        <div className="card p-4 md:p-5 animate-pulse">
            <div className="flex gap-4">
                <div className="w-[120px] h-[78px] rounded-2xl bg-gray-200" />
                <div className="flex-1">
                    <div className="h-4 w-56 bg-gray-200 rounded mb-2" />
                    <div className="h-3 w-40 bg-gray-200 rounded mb-3" />
                    <div className="flex gap-2">
                        <div className="h-6 w-20 bg-gray-200 rounded-full" />
                        <div className="h-6 w-28 bg-gray-200 rounded-full" />
                    </div>
                </div>
            </div>
        </div>
    );
}

function EmptyState({ title, subtitle }) {
    return (
        <div className="card p-10 text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[var(--primary)]">
                <Package className="w-6 h-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-gray-900">{title}</h3>
            <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
        </div>
    );
}

function OrderCard({ order, onOpenBargain, onCancelPending, onCancelAccepted, onViewProduct }) {
    const product = order?.product || {};
    const farmer = order?.farmer || {};

    const productId = product?._id;
    const imgRaw = Array.isArray(product?.images) ? product.images[0] : null;
    const imgSrc = imgRaw
        ? String(imgRaw).startsWith("http")
            ? String(imgRaw)
            : getBackendImageUrl(String(imgRaw).replace(/\\/g, "/"))
        : "https://via.placeholder.com/400x260?text=Product";

    const status = safeText(order?.status, "pending");
    const unit = safeText(product?.unit, "unit");
    const qty = Number(order?.quantity || 0);
    const unitPrice = Number(order?.unitPrice || 0);
    const total = Number(order?.totalPrice || 0);

    const requestedInfo = [`${money(qty)} ${unit} requested`, `Rs ${money(unitPrice)}/${unit}`].filter(Boolean);

    const hasButtons = status === "pending" || status === "accepted";
    const showCancelPending = status === "pending";
    const showBargainPending = status === "pending";
    const showCancelAccepted = status === "accepted";
    const showRejectedNote = status === "rejected" && !!order?.notes;

    // ✅ cancelled note highlight
    const showCancelledNote = status === "cancelled" && !!order?.notes;

    // ✅ processing contact farmer highlight
    const showProcessingContact = status === "processing";
    const farmerPhone = safeText(farmer?.phone, "");
    const hasFarmerPhone = !!farmerPhone && farmerPhone !== "—";

    // ✅ highlight latest farmer bargain reply ONLY on pending card
    const latestFarmerReply = status === "pending" ? getLatestFarmerBargainReply(order) : null;
    const hasFarmerReply = !!latestFarmerReply && (!!latestFarmerReply?.message || latestFarmerReply?.pricePerUnit);

    const callFarmer = () => {
        if (!hasFarmerPhone) return;
        // works on mobile, and also on some desktop apps
        window.location.href = `tel:${String(farmerPhone).replace(/\s+/g, "")}`;
    };

    return (
        <div className="card p-4 md:p-5">
            <div className="flex flex-col md:flex-row gap-4 md:items-center">
                <button
                    type="button"
                    onClick={() => productId && onViewProduct?.(productId)}
                    className="shrink-0 w-full md:w-[160px] overflow-hidden rounded-2xl border border-gray-200 bg-white hover:shadow-sm transition"
                    aria-label="View product"
                >
                    <img src={imgSrc} alt={safeText(product?.name, "Product")} className="w-full h-[130px] md:h-[100px] object-cover" />
                </button>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{safeText(product?.name, "Product")}</p>

                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                                <span className="inline-flex items-center gap-1.5">
                                    <User2 className="w-3.5 h-3.5" />
                                    {safeText(farmer?.username || farmer?.name, "Farmer")}
                                </span>

                                <span className="text-gray-300">•</span>

                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5" />
                                    {formatDateTime(order?.createdAt)}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap sm:justify-end">
                            <StatusPill status={status} />
                            <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border bg-white text-gray-700 border-gray-200">
                                Total: Rs {money(total)}
                            </span>
                        </div>
                    </div>

                    <div className="mt-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                        <div className="flex flex-wrap gap-2">
                            {requestedInfo.map((t, idx) => (
                                <span
                                    key={idx}
                                    className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border bg-emerald-50 text-emerald-700 border-emerald-100"
                                >
                                    {t}
                                </span>
                            ))}
                        </div>

                        <div className="text-xs text-gray-600 flex flex-wrap gap-3">
                            <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                                {safeText(order?.deliveryInfo?.address, "No address")}
                            </span>

                            {order?.deliveryInfo?.contactPhone ? (
                                <span className="inline-flex items-center gap-1.5">
                                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                                    {safeText(order?.deliveryInfo?.contactPhone)}
                                </span>
                            ) : null}
                        </div>
                    </div>

                    {/* ✅ Pending: Latest farmer reply highlight */}
                    {hasFarmerReply ? (
                        <div className="mt-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-2">
                                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-2xl bg-white border border-emerald-100">
                                            <MessageCircle className="w-4 h-4 text-emerald-700" />
                                        </span>
                                        Latest reply from farmer
                                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-[11px] text-emerald-700">
                                            <Sparkles className="w-3.5 h-3.5" />
                                            New
                                        </span>
                                    </p>

                                    {latestFarmerReply?.message ? (
                                        <p className="mt-2 text-sm text-gray-800 leading-relaxed">{latestFarmerReply.message}</p>
                                    ) : (
                                        <p className="mt-2 text-sm text-gray-600">No message, price offer only.</p>
                                    )}
                                </div>

                                <div className="shrink-0 text-right">
                                    {latestFarmerReply?.pricePerUnit != null ? (
                                        <div className="inline-flex flex-col items-end">
                                            <span className="text-[11px] font-semibold text-gray-500">Offer</span>
                                            <span className="mt-1 inline-flex items-center rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-emerald-700">
                                                Rs {money(latestFarmerReply.pricePerUnit)}/{unit}
                                            </span>
                                        </div>
                                    ) : null}
                                    <p className="mt-2 text-[11px] text-gray-500">{formatDateTime(latestFarmerReply?.createdAt)}</p>
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {/* ✅ Cancelled: show cancellation note from order.notes */}
                    {showCancelledNote ? (
                        <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
                            <p className="text-xs font-semibold text-gray-700 inline-flex items-center gap-2">
                                <Ban className="w-4 h-4 text-gray-500" />
                                Cancellation note
                            </p>
                            <p className="mt-2 text-sm text-gray-800 leading-relaxed">{order?.notes}</p>
                        </div>
                    ) : null}

                    {/* ✅ Processing: show contact farmer note + highlight number */}
                    {showProcessingContact ? (
                        <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 p-4">
                            <p className="text-xs font-semibold text-blue-800 inline-flex items-center gap-2">
                                <Info className="w-4 h-4" />
                                Want to cancel this processing order?
                            </p>
                            <p className="mt-2 text-sm text-blue-900">
                                Please contact the farmer directly by calling{" "}
                                {hasFarmerPhone ? (
                                    <button
                                        type="button"
                                        onClick={callFarmer}
                                        className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3 py-1 font-semibold text-blue-700 hover:bg-blue-100/60 transition"
                                        title="Call farmer"
                                    >
                                        <Phone className="w-4 h-4" />
                                        {farmerPhone}
                                    </button>
                                ) : (
                                    <span className="font-semibold text-blue-900">No phone available</span>
                                )}
                                .
                            </p>
                            <p className="mt-1 text-[11px] text-blue-700/90">
                                Tip: Processing orders can’t be cancelled from your side in the app. Calling Farmer is the fastest.
                            </p>
                        </div>
                    ) : null}

                    {/* ✅ Rejected: show reason */}
                    {showRejectedNote ? (
                        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4">
                            <p className="text-xs font-semibold text-red-700">Rejection reason</p>
                            <p className="mt-1 text-sm text-red-800">{order?.notes}</p>
                        </div>
                    ) : null}

                    {/* Buttons */}
                    {hasButtons && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {showBargainPending && (
                                <button type="button" className="btn-outline inline-flex items-center gap-2" onClick={() => onOpenBargain?.(order)}>
                                    <Handshake className="w-4 h-4" />
                                    Bargain
                                </button>
                            )}

                            {(showCancelPending || showCancelAccepted) && (
                                <button
                                    type="button"
                                    className="btn-outline inline-flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50"
                                    onClick={() => (showCancelPending ? onCancelPending?.(order) : onCancelAccepted?.(order))}
                                >
                                    <Trash2 className="w-4 h-4" />
                                    {showCancelAccepted ? "Cancel (Accepted)" : "Cancel"}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function MyOrders() {
    const navigate = useNavigate();
    const { user, isAuthenticated } = React.useContext(AuthContext);

    const role = user?.role;

    const [tab, setTab] = React.useState("all");
    const [page, setPage] = React.useState(1);
    const [limit] = React.useState(6);
    const [search, setSearch] = React.useState("");

    // ✅ Cancel modal target (note required)
    const [cancelTarget, setCancelTarget] = React.useState(null); // { type: "pending"|"accepted", order }

    const [bargainOpen, setBargainOpen] = React.useState(false);
    const [bargainOrder, setBargainOrder] = React.useState(null);

    const bargainMut = useBargainOrderMutation();
    const cancelPendingMut = useCancelOrderMutation();
    const cancelAcceptedMut = useCancelAcceptedOrderMutation();

    const params = React.useMemo(() => {
        const p = { page, limit };
        if (tab !== "all") p.status = tab;
        return p;
    }, [page, limit, tab]);

    const ordersQ = useMyOrdersQuery(params, { enabled: isAuthenticated && role === "customer" });

    const orders = Array.isArray(ordersQ?.data?.data) ? ordersQ.data.data : [];
    const currentPage = Number(ordersQ?.data?.currentPage || page);

    const hasNext = orders.length === limit && !ordersQ.isFetching;
    const hasPrev = currentPage > 1 && !ordersQ.isFetching;

    const filteredOrders = React.useMemo(() => {
        if (!search.trim()) return orders;
        const q = search.trim().toLowerCase();
        return orders.filter((o) => {
            const pn = String(o?.product?.name || "").toLowerCase();
            const fn = String(o?.farmer?.username || o?.farmer?.name || "").toLowerCase();
            return pn.includes(q) || fn.includes(q);
        });
    }, [orders, search]);

    const changeTab = (k) => {
        setTab(k);
        setPage(1);
        setSearch("");
    };

    const openBargain = (order) => {
        setBargainOrder(order);
        setBargainOpen(true);
    };

    const closeBargain = () => {
        if (bargainMut.isPending) return;
        setBargainOpen(false);
        setBargainOrder(null);
    };

    const openCancelWithNote = (order, type) => setCancelTarget({ type, order });

    const isCancelling = cancelPendingMut.isPending || cancelAcceptedMut.isPending;

    const closeCancelModal = () => {
        if (isCancelling) return;
        setCancelTarget(null);
    };

    const submitCancel = async ({ note }) => {
        if (!cancelTarget?.order) return;
        const orderId = cancelTarget.order?._id || cancelTarget.order?.id;

        try {
            if (cancelTarget.type === "pending") {
                // ✅ MUST send `note` key (backend reads req.body.note)
                await cancelPendingMut.mutateAsync({ orderId, payload: { note } });
            } else if (cancelTarget.type === "accepted") {
                // ✅ MUST send `note` key (backend reads req.body.note)
                await cancelAcceptedMut.mutateAsync({ orderId, payload: { note } });
            }
            setCancelTarget(null);
        } catch {
            // hook handles toast
        }
    };

    const handleBargainSubmit = async ({ offeredPricePerUnit, message }) => {
        if (!bargainOrder?._id) return;

        try {
            await bargainMut.mutateAsync({
                orderId: bargainOrder._id,
                payload: {
                    pricePerUnit: Number(offeredPricePerUnit),
                    message: message || "Offer from buyer",
                    orderId: bargainOrder._id,
                },
            });
            closeBargain();
        } catch {
            // hook handles toast
        }
    };

    const goToProduct = (productId) => {
        if (!productId) return;
        navigate(`/products/${productId}`);
    };

    const handleBack = () => {
        if (window.history.length > 1) navigate(-1);
        else navigate("/customer");
    };

    if (!isAuthenticated) {
        return (
            <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-8">
                <EmptyState title="Please login to view your orders" subtitle="You must be logged in as a customer to manage orders." />
            </div>
        );
    }

    if (role !== "customer") {
        return (
            <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-8">
                <EmptyState title="Customer account required" subtitle="Orders management is available only for customer accounts." />
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-80px)]">
            <div
                className="fixed inset-0 -z-10"
                style={{
                    background: "linear-gradient(180deg, rgba(0,174,66,0.14) 0%, rgba(255,255,255,0.9) 40%, rgba(255,255,255,1) 100%)",
                }}
            />

            {/* ✅ Cancel Order Note Modal */}
            {cancelTarget && (
                <CancelOrderModal
                    title={cancelTarget.type === "accepted" ? "Cancel accepted order?" : "Cancel pending order?"}
                    subtitle="Write a note for cancellation (min 5 chars). This will be saved as order notes."
                    onClose={closeCancelModal}
                    onSubmit={submitCancel}
                    isSubmitting={isCancelling}
                    confirmLabel="Yes, cancel"
                    cancelLabel="No"
                />
            )}

            <BargainModal
                open={bargainOpen}
                onClose={closeBargain}
                onConfirm={handleBargainSubmit}
                loading={bargainMut.isPending}
                basePrice={Number(bargainOrder?.unitPrice || bargainOrder?.product?.pricePerUnit || 0)}
                unit={safeText(bargainOrder?.product?.unit, "unit")}
                minFactor={0.5}
                maxFactor={1.5}
                step={1}
            />

            <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-7 md:py-9">
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={handleBack}
                            className="inline-flex items-center gap-2 text-sm font-semibold"
                            style={{ color: "var(--primary)" }}
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back to Home
                        </button>

                        <div className="hidden sm:block text-right">
                            <p className="text-xs text-gray-500">Customer</p>
                            <p className="text-sm font-semibold text-gray-900">{safeText(user?.username, "User")}</p>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                        <div>
                            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">My Orders</h1>
                            <p className="mt-1 text-sm text-gray-600">Track, bargain, and manage your orders by status.</p>
                        </div>

                        <div className="w-full md:w-[360px]">
                            <div className="relative">
                                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                                <input
                                    className="input-base pl-9 !bg-white"
                                    placeholder="Search by product or farmer..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-5 card p-2">
                    <div className="flex flex-wrap gap-2">
                        {TABS.map((t) => {
                            const active = tab === t.key;
                            return (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => changeTab(t.key)}
                                    className={cls(
                                        "px-4 py-2 rounded-2xl text-xs font-semibold border transition-all",
                                        active ? "bg-white shadow-sm border-emerald-200 text-[var(--primary)]" : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-white"
                                    )}
                                >
                                    {t.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="mt-5 space-y-4">
                    {ordersQ.isLoading ? (
                        <>
                            <SkeletonCard />
                            <SkeletonCard />
                            <SkeletonCard />
                        </>
                    ) : ordersQ.isError ? (
                        <EmptyState title="Failed to load orders" subtitle="Please try again." />
                    ) : filteredOrders.length === 0 ? (
                        <EmptyState
                            title="No orders found"
                            subtitle={
                                search.trim()
                                    ? "Try a different search term."
                                    : tab === "all"
                                        ? "You haven’t placed any orders yet."
                                        : `No orders in "${tab}" status.`
                            }
                        />
                    ) : (
                        <>
                            {filteredOrders.map((o) => (
                                <OrderCard
                                    key={o?._id}
                                    order={o}
                                    onOpenBargain={openBargain}
                                    onCancelPending={(order) => openCancelWithNote(order, "pending")}
                                    onCancelAccepted={(order) => openCancelWithNote(order, "accepted")}
                                    onViewProduct={goToProduct}
                                />
                            ))}

                            <div className="card p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div className="text-xs text-gray-600">
                                    Page <span className="font-semibold text-gray-900">{currentPage}</span>
                                    {ordersQ.isFetching ? <span className="ml-2 text-gray-500">Updating…</span> : null}
                                </div>

                                <div className="flex items-center gap-2 justify-end">
                                    <button
                                        type="button"
                                        className={cls(
                                            "inline-flex items-center gap-2 px-4 py-2 rounded-2xl border text-sm font-semibold transition-all",
                                            hasPrev ? "bg-white border-gray-200 hover:bg-gray-50 text-gray-800" : "bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed"
                                        )}
                                        onClick={() => hasPrev && setPage((p) => Math.max(1, p - 1))}
                                        disabled={!hasPrev}
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                        Prev
                                    </button>

                                    <button
                                        type="button"
                                        className={cls(
                                            "inline-flex items-center gap-2 px-4 py-2 rounded-2xl border text-sm font-semibold transition-all",
                                            hasNext ? "bg-white border-gray-200 hover:bg-gray-50 text-gray-800" : "bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed"
                                        )}
                                        onClick={() => hasNext && setPage((p) => p + 1)}
                                        disabled={!hasNext}
                                    >
                                        Next
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="mt-4 text-[11px] text-gray-500">
                    Tip: Pending orders can be cancelled or bargained. Accepted orders can be cancelled. Processing/Delivered have no actions.
                </div>
            </div>
        </div>
    );
}
