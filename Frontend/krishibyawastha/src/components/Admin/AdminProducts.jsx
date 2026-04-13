// src/pages/Admin/AdminProducts.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Search, Filter, ChevronDown, Eye, Check, X } from "lucide-react";

import ConfirmModal from "../../components/common/ConfirmModal";
import RejectReasonModal from "../../components/Admin/Modal/RejectionReasonModal";
import AdminProductViewModal from "../../components/Admin/Modal/AdminProductViewModal";

import {
    useAdminProducts,
    useApproveAdminProduct,
    useRejectAdminProduct,
} from "../../hooks/Admin/useProductTan";

/* ------------------------------
   Helpers
--------------------------------- */
function formatDate(value) {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toISOString().slice(0, 10);
}

function safeText(val, fallback = "—") {
    if (val === null || val === undefined) return fallback;
    if (typeof val === "string") return val.trim() ? val : fallback;
    return String(val);
}

function locationToText(location) {
    if (!location) return "-";
    if (typeof location === "string") return location || "-";
    if (typeof location === "object") {
        const parts = [location?.district, location?.municipality].filter(Boolean);
        return parts.length ? parts.join(", ") : "-";
    }
    return "-";
}

function getStatusBadgeClass(status) {
    const s = String(status || "").toLowerCase();
    if (s === "approved") return "bg-emerald-100 text-emerald-700";
    if (s === "rejected") return "bg-red-100 text-red-700";
    return "bg-orange-100 text-orange-700"; // pending/default
}

/**
 * Supports:
 * - HEX like "#22c55e"
 * - Tailwind-ish strings or names like "emerald", "bg-emerald-500"
 * - empty -> default blue theme
 */
function getDynamicBadgeStyle(color) {
    if (!color) {
        return {
            className: "bg-blue-50 text-blue-700 border border-blue-200",
            style: {},
        };
    }

    const c = String(color).trim();

    // HEX case
    if (c.startsWith("#") && (c.length === 7 || c.length === 4)) {
        return {
            className: "",
            style: {
                backgroundColor: c + "1A",
                border: `1px solid ${c}55`,
                color: c,
            },
        };
    }

    const map = {
        emerald: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        green: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        blue: "bg-blue-50 text-blue-700 border border-blue-200",
        indigo: "bg-indigo-50 text-indigo-700 border border-indigo-200",
        purple: "bg-purple-50 text-purple-700 border border-purple-200",
        rose: "bg-rose-50 text-rose-700 border border-rose-200",
        red: "bg-red-50 text-red-700 border border-red-200",
        orange: "bg-orange-50 text-orange-700 border border-orange-200",
        amber: "bg-amber-50 text-amber-700 border border-amber-200",
        teal: "bg-teal-50 text-teal-700 border border-teal-200",
        cyan: "bg-cyan-50 text-cyan-700 border border-cyan-200",
    };

    const key = c.toLowerCase().replace("bg-", "").split("-")[0];
    return {
        className: map[key] || "bg-blue-50 text-blue-700 border border-blue-200",
        style: {},
    };
}

/* ------------------------------
   Page
--------------------------------- */
export default function AdminProducts() {
    // server pagination
    const [page, setPage] = useState(1);
    const LIMIT = 10;

    // backend filters applied
    const [statusFilter, setStatusFilter] = useState("");
    const [searchFilter, setSearchFilter] = useState("");

    // local input state (user types then apply)
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("");

    const {
        products,
        currentPage,
        totalPages,
        totalItems,
        isLoading,
        isError,
    } = useAdminProducts({
        page,
        limit: LIMIT,
        status: statusFilter,
        search: searchFilter,
    });

    const { mutate: approveProduct, isLoading: isApproving } =
        useApproveAdminProduct();
    const { mutate: rejectProduct, isLoading: isRejecting } =
        useRejectAdminProduct();

    // ✅ VIEW MODAL
    const [viewId, setViewId] = useState(null);

    // confirmation modal state (Approve)
    const [showApproveConfirm, setShowApproveConfirm] = useState(false);
    const [productToApprove, setProductToApprove] = useState(null);

    // confirmation modal state (Reject step 1)
    const [showRejectConfirm, setShowRejectConfirm] = useState(false);
    const [productToReject, setProductToReject] = useState(null);

    // reject reason modal (step 2)
    const [showRejectReasonModal, setShowRejectReasonModal] = useState(false);

    // reset page when backend filters change
    useEffect(() => {
        setPage(1);
    }, [statusFilter, searchFilter]);

    const shownCount = useMemo(() => products?.length || 0, [products]);

    const handleApplySearch = () => {
        setSearchFilter(searchTerm.trim());
    };

    const handleSearchKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleApplySearch();
        }
    };

    const handleStatusChange = (e) => {
        const value = e.target.value;
        setSelectedStatus(value);
        setStatusFilter(value); // hit backend immediately
    };

    const handleClearFilters = () => {
        setSearchTerm("");
        setSelectedStatus("");
        setSearchFilter("");
        setStatusFilter("");
    };

    const handleView = (product) => {
        setViewId(product?._id || null);
    };

    /* ------------------------------
       Approve flow
    --------------------------------- */
    const handleRequestApprove = (product) => {
        setProductToApprove(product);
        setShowApproveConfirm(true);
    };

    const handleConfirmApprove = () => {
        if (!productToApprove?._id) return;

        approveProduct(productToApprove._id, {
            onSuccess: () => {
                setShowApproveConfirm(false);
                setProductToApprove(null);
            },
            onError: () => {
                setShowApproveConfirm(false);
                setProductToApprove(null);
            },
        });
    };

    const handleCancelApprove = () => {
        setShowApproveConfirm(false);
        setProductToApprove(null);
    };

    /* ------------------------------
       Reject flow (Confirm -> Reason modal)
    --------------------------------- */
    const handleRequestReject = (product) => {
        setProductToReject(product);
        setShowRejectConfirm(true);
    };

    const handleConfirmReject = () => {
        setShowRejectConfirm(false);
        setShowRejectReasonModal(true);
    };

    const handleCancelReject = () => {
        setShowRejectConfirm(false);
        setProductToReject(null);
    };

    const handleCloseRejectReason = () => {
        setShowRejectReasonModal(false);
        setProductToReject(null);
    };

    const handleSubmitRejectReason = ({ reason }) => {
        if (!productToReject?._id) return;

        rejectProduct(
            { id: productToReject._id, reason },
            {
                onSuccess: () => {
                    setShowRejectReasonModal(false);
                    setProductToReject(null);
                },
                onError: () => {
                    setShowRejectReasonModal(false);
                    setProductToReject(null);
                },
            }
        );
    };

    return (
        <>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
                        Product Approvals
                    </h1>
                    <p className="text-xs md:text-sm text-gray-500">
                        उत्पादन स्वीकृति - Approve or reject farmer-listed crops
                    </p>
                </div>

                {/* Search + Status filter bar */}
                <div className="card px-4 md:px-6 py-4">
                    <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                        {/* Search */}
                        <div className="flex-1">
                            <div className="relative">
                                <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                    <Search className="w-5 h-5 text-gray-400" />
                                </span>
                                <input
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyDown={handleSearchKeyDown}
                                    placeholder="Search by product name, description or tags"
                                    className="input-base !bg-white !py-3 !pl-10"
                                    type="text"
                                />
                            </div>
                        </div>

                        {/* Status dropdown + actions */}
                        <div className="flex items-center gap-2 flex-wrap md:flex-nowrap">
                            <div className="relative">
                                <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                    <Filter className="w-4 h-4 text-gray-400" />
                                </span>

                                <select
                                    value={selectedStatus}
                                    onChange={handleStatusChange}
                                    className="input-base !bg-white !py-3 !pl-10 pr-10 min-w-[170px] cursor-pointer"
                                >
                                    <option value="">All Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="approved">Approved</option>
                                    <option value="rejected">Rejected</option>
                                </select>

                                <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                    <ChevronDown className="w-4 h-4 text-gray-400" />
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={handleApplySearch}
                                className="btn-primary !py-2.5 !px-4 text-sm hidden md:inline-flex"
                            >
                                Search
                            </button>

                            {(statusFilter || searchFilter) && (
                                <button
                                    type="button"
                                    onClick={handleClearFilters}
                                    className="btn-outline !py-2.5 !px-4 text-sm"
                                >
                                    Clear
                                </button>
                            )}
                        </div>

                        {/* Mobile search */}
                        <div className="md:hidden">
                            <button
                                type="button"
                                onClick={handleApplySearch}
                                className="btn-primary w-full !py-2.5"
                            >
                                Search
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table card */}
                <div className="card overflow-hidden">
                    {/* Card header */}
                    <div className="px-4 md:px-6 py-4 border-b border-gray-100">
                        <h2 className="text-sm md:text-base font-semibold text-gray-800">
                            Products List ({isLoading ? "…" : shownCount})
                        </h2>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="text-xs text-gray-500 border-b border-gray-100 bg-gray-50/60">
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Product Name
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Category
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Tags
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Farmer
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Location
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Date
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {isLoading && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 md:px-6 py-8 text-center text-sm text-gray-500"
                                        >
                                            Loading products…
                                        </td>
                                    </tr>
                                )}

                                {!isLoading && isError && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 md:px-6 py-8 text-center text-sm text-red-500"
                                        >
                                            Failed to load products. Please try again.
                                        </td>
                                    </tr>
                                )}

                                {!isLoading &&
                                    !isError &&
                                    products.map((p, idx) => {
                                        const name = safeText(p?.name, "—");
                                        const categoryName = safeText(p?.category?.name, "—");
                                        const categoryColor = p?.category?.color;
                                        const dynamicBadge = getDynamicBadgeStyle(categoryColor);

                                        const tags = Array.isArray(p?.tags) ? p.tags : [];
                                        const farmerName = safeText(p?.farmer?.username, "—");
                                        const farmerEmail = safeText(p?.farmer?.email, "");
                                        const locationText = locationToText(p?.location);

                                        const date = formatDate(p?.createdAt);
                                        const status = safeText(p?.status, "pending").toLowerCase();
                                        const statusLabel =
                                            status.charAt(0).toUpperCase() + status.slice(1);

                                        const isPending = status === "pending";
                                        const isActionBusy = isApproving || isRejecting;

                                        return (
                                            <tr
                                                key={p?._id || idx}
                                                className={`border-t border-gray-100 ${idx % 2 === 1 ? "bg-gray-50/40" : "bg-white"
                                                    }`}
                                            >
                                                {/* Product name */}
                                                <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                    <p className="text-sm font-semibold text-gray-900">
                                                        {name}
                                                    </p>
                                                </td>

                                                {/* Category */}
                                                <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${dynamicBadge.className || ""
                                                            }`}
                                                        style={dynamicBadge.style}
                                                    >
                                                        {categoryName}
                                                    </span>
                                                </td>

                                                {/* Tags */}
                                                <td className="px-4 md:px-6 py-3">
                                                    <div className="flex flex-wrap gap-2">
                                                        {tags.length === 0 ? (
                                                            <span className="text-xs text-gray-400">—</span>
                                                        ) : (
                                                            tags.slice(0, 3).map((t, i) => (
                                                                <span
                                                                    key={`${t}-${i}`}
                                                                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${dynamicBadge.className || ""
                                                                        }`}
                                                                    style={dynamicBadge.style}
                                                                >
                                                                    {t}
                                                                </span>
                                                            ))
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Farmer */}
                                                <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {farmerName}
                                                    </p>
                                                    {farmerEmail ? (
                                                        <p className="text-xs text-gray-500">
                                                            {farmerEmail}
                                                        </p>
                                                    ) : null}
                                                </td>

                                                {/* Location */}
                                                <td className="px-4 md:px-6 py-3 whitespace-nowrap text-gray-700">
                                                    {locationText}
                                                </td>

                                                {/* Date */}
                                                <td className="px-4 md:px-6 py-3 whitespace-nowrap text-gray-500">
                                                    {date}
                                                </td>

                                                {/* Status */}
                                                <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                    <span
                                                        className={`badge-soft ${getStatusBadgeClass(
                                                            status
                                                        )}`}
                                                    >
                                                        {statusLabel}
                                                    </span>
                                                </td>

                                                {/* Actions */}
                                                <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleView(p)}
                                                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                            View
                                                        </button>

                                                        {isPending ? (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleRequestApprove(p)}
                                                                    disabled={isActionBusy}
                                                                    className={[
                                                                        "inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700",
                                                                        isActionBusy
                                                                            ? "opacity-70 cursor-not-allowed"
                                                                            : "",
                                                                    ].join(" ")}
                                                                >
                                                                    <Check className="w-4 h-4" />
                                                                    {isApproving &&
                                                                        productToApprove?._id === p?._id
                                                                        ? "Approving..."
                                                                        : "Approve"}
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleRequestReject(p)}
                                                                    disabled={isActionBusy}
                                                                    className={[
                                                                        "inline-flex items-center gap-2 rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700",
                                                                        isActionBusy
                                                                            ? "opacity-70 cursor-not-allowed"
                                                                            : "",
                                                                    ].join(" ")}
                                                                >
                                                                    <X className="w-4 h-4" />
                                                                    Reject
                                                                </button>
                                                            </>
                                                        ) : null}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                {!isLoading && !isError && products.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 md:px-6 py-10 text-center text-sm text-gray-500"
                                        >
                                            No products found. Try changing search or status filter.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination footer */}
                    {!isLoading && !isError && totalItems > LIMIT && (
                        <div className="flex items-center justify-between px-4 md:px-6 py-3 border-t border-gray-100 text-xs">
                            <p className="text-gray-500">
                                Showing{" "}
                                <span className="font-semibold">
                                    {totalItems === 0 ? 0 : (currentPage - 1) * LIMIT + 1}
                                </span>{" "}
                                –{" "}
                                <span className="font-semibold">
                                    {Math.min(currentPage * LIMIT, totalItems)}
                                </span>{" "}
                                of <span className="font-semibold">{totalItems}</span> entries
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
                                    Page{" "}
                                    <span className="font-semibold">
                                        {currentPage} / {totalPages}
                                    </span>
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

            {/* ✅ View modal (fetches by id using useAdminProduct) */}
            {viewId && (
                <AdminProductViewModal
                    productId={viewId}
                    onClose={() => setViewId(null)}
                />
            )}

            {/* ✅ Approve confirmation */}
            {showApproveConfirm && productToApprove && (
                <ConfirmModal
                    title="Approve Product"
                    message={`Approve "${safeText(
                        productToApprove?.name,
                        "this product"
                    )}"? This will make it visible to buyers.`}
                    confirmLabel={isApproving ? "Approving..." : "Yes, approve"}
                    cancelLabel="No, cancel"
                    onConfirm={handleConfirmApprove}
                    onCancel={handleCancelApprove}
                    disableConfirm={isApproving}
                    variant="default"
                />
            )}

            {/* ✅ Reject confirmation (step 1) */}
            {showRejectConfirm && productToReject && (
                <ConfirmModal
                    title="Reject Product"
                    message={`Reject "${safeText(
                        productToReject?.name,
                        "this product"
                    )}"? You'll add a rejection reason next.`}
                    confirmLabel="Continue"
                    cancelLabel="No, cancel"
                    onConfirm={handleConfirmReject}
                    onCancel={handleCancelReject}
                    disableConfirm={false}
                    variant="danger"
                />
            )}

            {/* ✅ Reject reason modal (step 2) - reusable */}
            <RejectReasonModal
                open={showRejectReasonModal && !!productToReject}
                title="Reject Product"
                subtitle={`Provide a reason for rejecting "${safeText(
                    productToReject?.name,
                    "this product"
                )}".`}
                confirmLabel={isRejecting ? "Rejecting..." : "Reject Product"}
                cancelLabel="Cancel"
                isSubmitting={isRejecting}
                onClose={handleCloseRejectReason}
                onSubmit={handleSubmitRejectReason}
            />
        </>
    );
}
