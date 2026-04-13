// ✅ Update your FarmerOrders.jsx to USE the existing modal:
// path: ./modal/OrderDetailsModal.jsx

// src/pages/Farmer/FarmerOrders.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Search, X, Eye } from "lucide-react";
import Footer from "../../layouts/Footer";

import { getBackendImageUrl } from "../../utils/backend_image";
import ConfirmModal from "../../components/common/ConfirmModal";
import RejectReasonModal from "./modal/RejectReasonModal";
import BargainModal from "../common/BargainModal";

// ✅ USE THIS MODAL (your existing one)
import OrderDetailsModal from "./modal/OrderDetailsModal";

import {
    useFarmerOrdersQuery,
    useAcceptFarmerOrderMutation,
    useRejectFarmerOrderMutation,
    useCounterBargainFarmerOrderMutation,
    useMarkProcessingFarmerOrderMutation,
    useMarkDeliveredFarmerOrderMutation,
    useCancelFarmerOrderMutation,
    useFarmerOrderDetailQuery,
} from "../../hooks/Farmer/useFarmerOrder";

/* ---------------- helpers ---------------- */
const cls = (...c) => c.filter(Boolean).join(" ");
const money = (n) => {
    const v = Number(n || 0);
    if (!Number.isFinite(v)) return "0";
    return v.toLocaleString("en-NP");
};
const formatDate = (d) => {
    if (!d) return "—";
    try {
        return new Date(d).toISOString().slice(0, 10);
    } catch {
        return "—";
    }
};
const safe = (v, fb = "—") => (v === null || v === undefined || v === "" ? fb : v);

const statusBadge = (s) => {
    const base = "badge-soft";
    if (s === "pending") return `${base} bg-orange-100 text-orange-700`;
    if (s === "accepted") return `${base} bg-blue-100 text-blue-700`;
    if (s === "processing") return `${base} bg-purple-100 text-purple-700`;
    if (s === "delivered") return `${base} bg-emerald-100 text-emerald-700`;
    if (s === "rejected") return `${base} bg-red-100 text-red-700`;
    if (s === "cancelled") return `${base} bg-gray-100 text-gray-700`;
    return `${base} bg-gray-100 text-gray-700`;
};
const statusLabel = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "—");

const getLatestBargain = (order) => {
    const hist = Array.isArray(order?.bargainHistory) ? order.bargainHistory : [];
    if (!hist.length) return null;
    return hist[hist.length - 1];
};
const getCurrentUnitPrice = (order) => {
    const last = getLatestBargain(order);
    return last?.pricePerUnit ?? order?.unitPrice ?? 0;
};

const currencyPerUnit = (n, unit = "kg") => {
    if (n == null || Number.isNaN(Number(n))) return "—";
    return `NPR ${Number(n).toLocaleString("en-NP")}/${unit || "kg"}`;
};

const quantityLabel = (qty, unit = "kg") => {
    if (qty == null || Number.isNaN(Number(qty))) return "—";
    return `${Number(qty).toLocaleString("en-NP")} ${unit || ""}`.trim();
};

/* ===================== Main Page ===================== */
export default function FarmerOrders() {
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    const [page, setPage] = useState(1);
    const LIMIT = 10;

    const [status, setStatus] = useState("all");

    // ✅ modal targets
    const [viewTarget, setViewTarget] = useState(null); // order from list
    const [confirmTarget, setConfirmTarget] = useState(null); // { type, order }
    const [rejectTarget, setRejectTarget] = useState(null);
    const [cancelTarget, setCancelTarget] = useState(null);
    const [counterTarget, setCounterTarget] = useState(null);

    const {
        items: orders,
        currentPage,
        totalPages,
        totalItems,
        isLoading,
        isError,
        isFetching,
    } = useFarmerOrdersQuery({ page, limit: LIMIT, status, search });

    const acceptMut = useAcceptFarmerOrderMutation();
    const rejectMut = useRejectFarmerOrderMutation();
    const counterMut = useCounterBargainFarmerOrderMutation();
    const processingMut = useMarkProcessingFarmerOrderMutation();
    const deliveredMut = useMarkDeliveredFarmerOrderMutation();
    const cancelMut = useCancelFarmerOrderMutation();

    const isAnyMutating =
        acceptMut.isPending ||
        rejectMut.isPending ||
        counterMut.isPending ||
        processingMut.isPending ||
        deliveredMut.isPending ||
        cancelMut.isPending;

    // ✅ load full detail for modal using your hook (fallback to list order)
    const activeOrderId = viewTarget?._id;
    const detailQ = useFarmerOrderDetailQuery(activeOrderId, !!activeOrderId);
    const modalOrder = detailQ?.data?.data || viewTarget || null;

    // ✅ If you want farmerId for whoLabel() in modal:
    // Prefer from order.farmer if exists, else pass null.
    const farmerId = modalOrder?.farmer?._id || modalOrder?.farmer || null;

    // ✅ helper: close detail first, then open next modal
    const closeDetailThen = (fn) => {
        setViewTarget(null);
        setTimeout(() => fn?.(), 0);
    };

    // search handlers
    const handleSearch = () => {
        setSearch(searchInput.trim());
        setPage(1);
    };
    const handleSearchKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleSearch();
        }
    };
    const handleClear = () => {
        setSearchInput("");
        setSearch("");
        setStatus("all");
        setPage(1);
    };

    useEffect(() => setPage(1), [status]);

    const headerRightText = useMemo(() => {
        if (isFetching) return "Updating…";
        if (search) return `Showing results for "${search}"`;
        if (status && status !== "all") return `Filtered by "${status}"`;
        return "Showing all results";
    }, [isFetching, search, status]);

    // ✅ open modals (AFTER closing detail)
    const openAcceptConfirm = (order) => closeDetailThen(() => setConfirmTarget({ type: "accept", order }));
    const openProcessingConfirm = (order) => closeDetailThen(() => setConfirmTarget({ type: "processing", order }));
    const openDeliveredConfirm = (order) => closeDetailThen(() => setConfirmTarget({ type: "delivered", order }));

    const openRejectModal = (order) => closeDetailThen(() => setRejectTarget(order));
    const openCancelModal = (order) => closeDetailThen(() => setCancelTarget(order));
    const openCounterModal = (order) => closeDetailThen(() => setCounterTarget(order));

    const onConfirmAction = async () => {
        const type = confirmTarget?.type;
        const order = confirmTarget?.order;
        if (!type || !order?._id) return;

        if (type === "accept") {
            acceptMut.mutate(order._id, { onSettled: () => setConfirmTarget(null) });
            return;
        }
        if (type === "processing") {
            processingMut.mutate(order._id, { onSettled: () => setConfirmTarget(null) });
            return;
        }
        if (type === "delivered") {
            deliveredMut.mutate(order._id, { onSettled: () => setConfirmTarget(null) });
            return;
        }
    };

    const handleSubmitReject = ({ reason }) => {
        if (!rejectTarget?._id) return;
        rejectMut.mutate({ id: rejectTarget._id, reason }, { onSuccess: () => setRejectTarget(null) });
    };

    const handleSubmitCancel = ({ reason }) => {
        if (!cancelTarget?._id) return;
        cancelMut.mutate({ id: cancelTarget._id, message: reason }, { onSuccess: () => setCancelTarget(null) });
    };

    const handleConfirmCounter = ({ offeredPricePerUnit, message }) => {
        if (!counterTarget?._id) return;
        counterMut.mutate(
            { id: counterTarget._id, pricePerUnit: Number(offeredPricePerUnit), message },
            { onSuccess: () => setCounterTarget(null) }
        );
    };

    if (isLoading) return <div className="py-10 text-center text-sm text-gray-500">Loading orders…</div>;
    if (isError) return <div className="py-10 text-center text-sm text-red-500">Failed to load orders.</div>;

    return (
        <>
            <div className="space-y-5">
                {/* Title */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Orders</h1>
                        <p className="text-xs md:text-sm text-gray-500">
                            अर्डरहरू - Manage incoming buyer orders{" "}
                            {isFetching ? <span className="ml-2">• Updating…</span> : null}
                        </p>
                    </div>
                </div>

                {/* Search + Status */}
                <div className="card px-4 py-3 md:px-5 md:py-3.5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-3 flex-1">
                        <Search className="w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by product name / buyer username (press Enter)…"
                            className="flex-1 border-none bg-transparent focus:ring-0 focus:outline-none text-sm"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            onKeyDown={handleSearchKeyDown}
                        />
                        <button
                            type="button"
                            onClick={handleSearch}
                            className="px-3 py-1.5 text-xs md:text-sm rounded-lg border border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50"
                        >
                            Search
                        </button>
                        <button
                            type="button"
                            onClick={handleClear}
                            className="px-3 py-1.5 text-xs md:text-sm rounded-lg border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 flex items-center gap-1"
                            title="Clear"
                        >
                            <X className="w-4 h-4" />
                            Clear
                        </button>
                    </div>

                    <div className="flex items-center gap-2">
                        <select
                            className="text-xs md:text-sm rounded-lg border border-gray-200 bg-white px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-400 focus:border-emerald-400"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="accepted">Accepted</option>
                            <option value="processing">Processing</option>
                            <option value="delivered">Delivered</option>
                            <option value="rejected">Rejected</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="card overflow-hidden">
                    <div className="px-4 md:px-6 py-3 border-b border-gray-100 flex items-center justify-between">
                        <p className="text-sm font-semibold text-gray-800">
                            All Orders <span className="font-normal text-gray-500">({totalItems})</span>
                        </p>
                        <p className="text-xs text-gray-500">{headerRightText}</p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="text-xs text-gray-500 border-b border-gray-100">
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">Product</th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">Buyer</th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">Quantity</th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">Posted Price</th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">Current Price</th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">Status</th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">Date</th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {orders.map((order, index) => {
                                    const product = order?.product || {};
                                    const buyer = order?.buyer || {};
                                    const unit = product?.unit || "kg";

                                    const imgPath = Array.isArray(product?.images) ? product.images[0] : null;
                                    const imgUrl = imgPath ? getBackendImageUrl(String(imgPath).replace(/\\/g, "/")) : null;

                                    const posted = Number(product?.pricePerUnit || 0);
                                    const current = Number(getCurrentUnitPrice(order) || 0);

                                    const rowDate = formatDate(order?.createdAt);

                                    return (
                                        <tr
                                            key={order?._id || index}
                                            className={cls("border-t border-gray-100", index % 2 === 1 ? "bg-gray-50/40" : "bg-white")}
                                        >
                                            <td className="px-4 md:px-6 py-3">
                                                <div className="flex items-center gap-3 min-w-[260px]">
                                                    <div className="h-10 w-10 rounded-xl border border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center shrink-0">
                                                        {imgUrl ? <img src={imgUrl} alt={safe(product?.name, "Product")} className="h-full w-full object-cover" /> : <div className="h-full w-full bg-gray-100" />}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-gray-900 truncate">{safe(product?.name, "—")}</p>
                                                        <p className="text-xs text-gray-500 truncate ">{safe(product?.category?.slug || product?.category, "Not Mentioned")}</p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-4 md:px-6 py-3">
                                                <div className="min-w-[180px]">
                                                    <p className="text-sm font-medium text-gray-900 truncate">{safe(buyer?.username || buyer?.name, "—")}</p>
                                                    <p className="text-xs text-gray-500 truncate">{safe(buyer?.email, "—")}</p>
                                                </div>
                                            </td>

                                            <td className="px-4 md:px-6 py-3 text-gray-700">{quantityLabel(order?.quantity, unit)}</td>

                                            <td className="px-4 md:px-6 py-3 text-gray-700">
                                                <span className="font-semibold">{currencyPerUnit(posted, unit)}</span>
                                            </td>

                                            <td className="px-4 md:px-6 py-3">
                                                <span className="text-emerald-700 font-semibold">{currencyPerUnit(current, unit)}</span>
                                            </td>

                                            <td className="px-4 md:px-6 py-3">
                                                <span className={statusBadge(order?.status)}>{statusLabel(order?.status)}</span>
                                            </td>

                                            <td className="px-4 md:px-6 py-3 text-gray-500">{rowDate}</td>

                                            <td className="px-4 md:px-6 py-3">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        className="h-9 w-9 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 inline-flex items-center justify-center"
                                                        title="View"
                                                        onClick={() => setViewTarget(order)}
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}

                                {orders.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="px-4 md:px-6 py-10 text-center text-sm text-gray-500">
                                            No orders found. Try searching or changing status.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {totalItems > LIMIT && (
                        <div className="flex items-center justify-between px-4 md:px-6 py-3 border-t border-gray-100 text-xs">
                            <p className="text-gray-500">
                                Showing <span className="font-semibold">{totalItems === 0 ? 0 : (currentPage - 1) * LIMIT + 1}</span> –{" "}
                                <span className="font-semibold">{Math.min(currentPage * LIMIT, totalItems)}</span> of{" "}
                                <span className="font-semibold">{totalItems}</span> entries
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={currentPage <= 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                >
                                    Prev
                                </button>
                                <span className="text-gray-500">
                                    Page <span className="font-semibold">{currentPage} / {totalPages}</span>
                                </span>
                                <button
                                    type="button"
                                    disabled={currentPage >= totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ✅ USE YOUR EXISTING OrderDetailsModal */}
            <OrderDetailsModal
                open={!!viewTarget}
                onClose={() => setViewTarget(null)}
                order={modalOrder}
                farmerId={farmerId}
                loading={detailQ?.isLoading}
                isMutating={isAnyMutating}
                onAccept={(o) => openAcceptConfirm(o)}
                onReject={(o) => openRejectModal(o)}
                onCancel={(o) => openCancelModal(o)}
                onMarkProcessing={(o) => openProcessingConfirm(o)}
                onMarkDelivered={(o) => openDeliveredConfirm(o)}
                onCounterOffer={(o) => openCounterModal(o)}
            />

            {/* Confirm Modal */}
            {confirmTarget?.order && (
                <ConfirmModal
                    title={
                        confirmTarget.type === "accept"
                            ? "Accept this order?"
                            : confirmTarget.type === "processing"
                                ? "Mark as processing?"
                                : "Mark as delivered?"
                    }
                    message={
                        confirmTarget.type === "accept"
                            ? `You are about to accept the order for "${safe(confirmTarget.order?.product?.name, "this product")}".`
                            : confirmTarget.type === "processing"
                                ? "This will move the order to Processing."
                                : "This will mark the order as Delivered."
                    }
                    confirmLabel={
                        confirmTarget.type === "accept"
                            ? acceptMut.isPending
                                ? "Accepting..."
                                : "Accept"
                            : confirmTarget.type === "processing"
                                ? processingMut.isPending
                                    ? "Updating..."
                                    : "Mark Processing"
                                : deliveredMut.isPending
                                    ? "Updating..."
                                    : "Mark Delivered"
                    }
                    cancelLabel="Cancel"
                    onCancel={() => setConfirmTarget(null)}
                    onConfirm={onConfirmAction}
                    disableConfirm={isAnyMutating}
                    variant="default"
                />
            )}

            {/* Reject Modal */}
            {rejectTarget && (
                <RejectReasonModal
                    title="Reject this order?"
                    subtitle="Please provide a reason. This will be saved in order notes."
                    onClose={() => setRejectTarget(null)}
                    onSubmit={handleSubmitReject}
                    isSubmitting={rejectMut.isPending}
                />
            )}

            {/* Cancel Modal */}
            {cancelTarget && (
                <RejectReasonModal
                    title="Cancel this order?"
                    subtitle="Provide a cancellation note. Stock will be restored."
                    onClose={() => setCancelTarget(null)}
                    onSubmit={handleSubmitCancel}
                    isSubmitting={cancelMut.isPending}
                />
            )}

            {/* Counter Offer */}
            <BargainModal
                open={!!counterTarget}
                onClose={() => setCounterTarget(null)}
                onConfirm={handleConfirmCounter}
                loading={counterMut.isPending}
                basePrice={Number(getCurrentUnitPrice(counterTarget) || counterTarget?.product?.pricePerUnit || 0)}
                unit={safe(counterTarget?.product?.unit, "unit")}
                defaultMessage=""
                minFactor={0.6}
                maxFactor={1.4}
                step={1}
            />
        <Footer />
        </>
    );
}
