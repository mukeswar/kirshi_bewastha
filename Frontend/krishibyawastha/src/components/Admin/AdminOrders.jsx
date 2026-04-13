// src/pages/Admin/AdminOrders.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
    Search,
    Package,
    Hourglass,
    Truck,
    CheckCircle2,
    Ban,
    ChevronLeft,
    ChevronRight,
    Eye,
} from "lucide-react";

import { useAdminOrdersQuery } from "../../hooks/Admin/useAdminOrderTan";
import { getBackendImageUrl } from "../../utils/backend_image";
import ViewAdminOrderModal from "./Modal/AdminViewOrderModal";

const cls = (...c) => c.filter(Boolean).join(" ");
const safeText = (v, f = "—") => (v === null || v === undefined || v === "" ? f : v);

const money = (n) => {
    const v = Number(n || 0);
    if (!Number.isFinite(v)) return "0";
    return v.toLocaleString("en-NP");
};

const formatDate = (d) => {
    if (!d) return "—";
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return "—";
    return dt.toISOString().slice(0, 10);
};

const statusMeta = {
    pending: { label: "Pending", pill: "bg-amber-50 text-amber-700 border-amber-200", icon: Hourglass },
    accepted: { label: "Accepted", pill: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 },
    processing: { label: "Processing", pill: "bg-blue-50 text-blue-700 border-blue-200", icon: Truck },
    delivered: { label: "Delivered", pill: "bg-green-50 text-green-700 border-green-200", icon: CheckCircle2 },
    cancelled: { label: "Cancelled", pill: "bg-gray-50 text-gray-700 border-gray-200", icon: Ban },
    rejected: { label: "Rejected", pill: "bg-red-50 text-red-700 border-red-200", icon: Ban },
};

function StatusBadge({ status }) {
    const s = String(status || "pending").toLowerCase();
    const meta =
        statusMeta[s] || {
            label: safeText(status, "—"),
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

function StatCard({ title, value, Icon, tone = "emerald" }) {
    const toneMap = {
        emerald: { ring: "ring-emerald-100", iconBg: "bg-emerald-50 border-emerald-100 text-emerald-700", value: "text-gray-900" },
        amber: { ring: "ring-amber-100", iconBg: "bg-amber-50 border-amber-100 text-amber-700", value: "text-amber-700" },
        blue: { ring: "ring-blue-100", iconBg: "bg-blue-50 border-blue-100 text-blue-700", value: "text-blue-700" },
        green: { ring: "ring-green-100", iconBg: "bg-green-50 border-green-100 text-green-700", value: "text-green-700" },
        gray: { ring: "ring-gray-100", iconBg: "bg-gray-50 border-gray-100 text-gray-700", value: "text-gray-900" },
    };
    const t = toneMap[tone] || toneMap.emerald;

    return (
        <div className={cls("card p-4 md:p-5 rounded-2xl border border-gray-100 shadow-sm ring-1", t.ring)}>
            <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs text-gray-500 font-medium truncate">{title}</p>
                    <p className={cls("mt-1 text-2xl font-semibold", t.value)}>{money(value)}</p>
                </div>
                <div className={cls("w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0", t.iconBg)}>
                    <Icon className="w-5 h-5" />
                </div>
            </div>
        </div>
    );
}

const TABS = [
    { key: "all", label: "All Status" },
    { key: "pending", label: "Pending" },
    { key: "accepted", label: "Accepted" },
    { key: "processing", label: "Processing" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
    { key: "rejected", label: "Rejected" },
];

export default function AdminOrders() {
    // server-side pagination
    const [page, setPage] = useState(1);
    const LIMIT = 10;

    // filters sent to backend
    const [status, setStatus] = useState("all");
    const [search, setSearch] = useState("");

    // local input state
    const [searchTerm, setSearchTerm] = useState("");
    const [statusUi, setStatusUi] = useState("all");

    // view modal
    const [viewOpen, setViewOpen] = useState(false);
    const [viewOrderId, setViewOrderId] = useState(null);

    useEffect(() => setPage(1), [status, search]);

    const params = useMemo(() => {
        const p = { page, limit: LIMIT };
        if (status && status !== "all") p.status = status;
        if (search && search.trim()) p.search = search.trim();
        return p;
    }, [page, status, search]);

    const listQ = useAdminOrdersQuery(params, { enabled: true });

    // ✅ stats (totals) – using backend totalItems
    const totalAllQ = useAdminOrdersQuery({ page: 1, limit: 1, search: search || undefined }, { enabled: true });
    const totalPendingQ = useAdminOrdersQuery({ page: 1, limit: 1, status: "pending", search: search || undefined }, { enabled: true });
    const totalProcessingQ = useAdminOrdersQuery({ page: 1, limit: 1, status: "processing", search: search || undefined }, { enabled: true });
    const totalDeliveredQ = useAdminOrdersQuery({ page: 1, limit: 1, status: "delivered", search: search || undefined }, { enabled: true });
    const totalCancelledQ = useAdminOrdersQuery({ page: 1, limit: 1, status: "cancelled", search: search || undefined }, { enabled: true });

    const orders = listQ.items || [];
    const currentPage = listQ.currentPage || page;
    const totalPages = listQ.totalPages || 1;
    const totalItems = listQ.totalItems || 0;

    const hasPrev = currentPage > 1 && !listQ.isFetching;
    const hasNext = currentPage < totalPages && !listQ.isFetching;

    const handleApplySearch = () => setSearch(searchTerm.trim());
    const handleSearchKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleApplySearch();
        }
    };

    const changeStatus = (k) => {
        setStatusUi(k);
        setStatus(k);
        setSearchTerm("");
        setSearch("");
    };

    const clearFilters = () => {
        setStatusUi("all");
        setStatus("all");
        setSearchTerm("");
        setSearch("");
    };

    const openView = (id) => {
        if (!id) return;
        setViewOrderId(id);
        setViewOpen(true);
    };

    const closeView = () => {
        setViewOpen(false);
        setViewOrderId(null);
    };

    const cropName = (o) => safeText(o?.product?.name, "—");
    const farmerName = (o) => safeText(o?.farmer?.username || o?.farmer?.name, "—");
    const buyerName = (o) => safeText(o?.buyer?.username || o?.buyer?.name, "—");

    const qtyText = (o) => {
        const q = Number(o?.quantity || 0);
        const unit = safeText(o?.product?.unit, "unit");
        return `${money(q)} ${unit}`;
    };

    const amountText = (o) => `NPR ${money(Number(o?.totalPrice || 0))}`;

    const subtitle = useMemo(() => {
        const s = status === "all" ? "All Status" : safeText(statusMeta[status]?.label, status);
        const q = search ? ` • Search: "${search}"` : "";
        return `${s}${q}`;
    }, [status, search]);

    return (
        <div className="space-y-6">
            <ViewAdminOrderModal open={viewOpen} orderId={viewOrderId} onClose={closeView} />

            {/* Heading */}
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Orders Monitoring</h1>
                    <p className="text-xs md:text-sm text-gray-500">अर्डर निगरानी – Track all buyer–farmer transactions</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard title="Total Orders" value={totalAllQ.totalItems || 0} Icon={Package} tone="gray" />
                <StatCard title="Pending" value={totalPendingQ.totalItems || 0} Icon={Hourglass} tone="amber" />
                <StatCard title="Processing" value={totalProcessingQ.totalItems || 0} Icon={Truck} tone="blue" />
                <StatCard title="Delivered" value={totalDeliveredQ.totalItems || 0} Icon={CheckCircle2} tone="green" />
                <StatCard title="Cancelled" value={totalCancelledQ.totalItems || 0} Icon={Ban} tone="gray" />
            </div>

            {/* Search + status */}
            <div className="w-full rounded-2xl border border-gray-100 bg-white px-4 md:px-6 py-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between shadow-sm">
                <div className="flex-1 flex items-center gap-2">
                    <div className="relative w-full">
                        <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                            <Search className="w-5 h-5 text-gray-400" />
                        </span>
                        <input
                            type="text"
                            placeholder="Search by buyer, farmer, or product…"
                            className="w-full pl-10 pr-3 py-2 text-sm md:text-base rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={handleSearchKeyDown}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleApplySearch}
                        className="hidden md:inline-flex px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
                        disabled={listQ.isFetching}
                    >
                        Search
                    </button>
                </div>

                <div className="flex items-center gap-2 md:gap-3 flex-wrap md:flex-nowrap">
                    <select
                        className="min-w-[180px] px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400"
                        value={statusUi}
                        onChange={(e) => changeStatus(e.target.value)}
                        disabled={listQ.isFetching}
                    >
                        {TABS.map((t) => (
                            <option key={t.key} value={t.key}>
                                {t.label}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        onClick={handleApplySearch}
                        className="md:hidden inline-flex px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                        disabled={listQ.isFetching}
                    >
                        Search
                    </button>

                    {(status !== "all" || search) && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs md:text-sm text-gray-600 hover:bg-gray-50"
                            disabled={listQ.isFetching}
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            </div>

            {/* Table */}
            <div className="card overflow-hidden">
                <div className="px-4 md:px-6 py-4 border-b border-gray-100">
                    <h2 className="text-sm md:text-base font-semibold text-gray-800">
                        All Orders <span className="text-gray-400 font-medium">({money(totalItems)})</span>
                    </h2>
                    <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead>
                            <tr className="text-xs text-gray-500 border-b border-gray-100 bg-gray-50/60">
                                <th className="text-left px-4 md:px-6 py-3 font-medium whitespace-nowrap">Product</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium whitespace-nowrap">Buyer Name</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium whitespace-nowrap">Farmer Name</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium whitespace-nowrap">Quantity</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium whitespace-nowrap">Amount</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium whitespace-nowrap">Status</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium whitespace-nowrap">Date</th>
                                <th className="text-center px-4 md:px-6 py-3 font-medium whitespace-nowrap">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {listQ.isLoading && (
                                <tr>
                                    <td colSpan={8} className="px-4 md:px-6 py-8 text-center text-sm text-gray-500">
                                        Loading orders…
                                    </td>
                                </tr>
                            )}

                            {!listQ.isLoading && listQ.isError && (
                                <tr>
                                    <td colSpan={8} className="px-4 md:px-6 py-8 text-center text-sm text-red-500">
                                        Failed to load orders. Please try again.
                                    </td>
                                </tr>
                            )}

                            {!listQ.isLoading &&
                                !listQ.isError &&
                                orders.map((o, idx) => {
                                    const product = o?.product || {};
                                    const imgRaw = Array.isArray(product?.images) ? product.images[0] : null;
                                    const imgSrc = imgRaw
                                        ? String(imgRaw).startsWith("http")
                                            ? String(imgRaw)
                                            : getBackendImageUrl(String(imgRaw).replace(/\\/g, "/"))
                                        : "https://via.placeholder.com/240x180?text=Product";

                                    return (
                                        <tr key={o?._id || idx} className={cls("border-t border-gray-100", idx % 2 === 1 ? "bg-gray-50/40" : "bg-white")}>
                                            <td className="px-4 md:px-6 py-3 min-w-[280px]">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-10 rounded-xl overflow-hidden border border-gray-200 bg-white shrink-0">
                                                        <img src={imgSrc} alt={safeText(product?.name, "Product")} className="w-full h-full object-cover" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-gray-900 truncate">{cropName(o)}</p>
                                                        <p className="text-xs text-gray-500 truncate">
                                                            Category: {safeText(product?.category?.name || product?.category, "—")}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                <span className="text-gray-900 font-medium">{buyerName(o)}</span>
                                            </td>

                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                <span className="text-gray-900 font-medium">{farmerName(o)}</span>
                                            </td>

                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap text-gray-700">{qtyText(o)}</td>

                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                <span className="font-semibold text-emerald-700">{amountText(o)}</span>
                                            </td>

                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                <StatusBadge status={o?.status} />
                                            </td>

                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap text-gray-600">{formatDate(o?.createdAt)}</td>

                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                <div className="flex items-center justify-center">
                                                    <button
                                                        type="button"
                                                        className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                                        onClick={() => openView(o?._id || o?.id)}
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        View
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}

                            {!listQ.isLoading && !listQ.isError && orders.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-4 md:px-6 py-10 text-center text-sm text-gray-500">
                                        No orders found. Try changing status or search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!listQ.isLoading && !listQ.isError && totalItems > 0 && (
                    <div className="flex items-center justify-between px-4 md:px-6 py-3 border-t border-gray-100 text-xs">
                        <p className="text-gray-500">
                            Showing <span className="font-semibold">{totalItems === 0 ? 0 : (currentPage - 1) * LIMIT + 1}</span> –{" "}
                            <span className="font-semibold">{Math.min(currentPage * LIMIT, totalItems)}</span> of{" "}
                            <span className="font-semibold">{money(totalItems)}</span> entries
                            {listQ.isFetching ? <span className="ml-2 text-gray-400">Updating…</span> : null}
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={!hasPrev}
                                onClick={() => hasPrev && setPage((p) => Math.max(1, p - 1))}
                                className={cls(
                                    "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-gray-700 bg-white hover:bg-gray-50",
                                    !hasPrev && "opacity-50 cursor-not-allowed"
                                )}
                            >
                                <ChevronLeft className="w-4 h-4" />
                                Prev
                            </button>

                            <span className="text-gray-500">
                                Page <span className="font-semibold">{currentPage}</span> / <span className="font-semibold">{Math.max(1, totalPages)}</span>
                            </span>

                            <button
                                type="button"
                                disabled={!hasNext}
                                onClick={() => hasNext && setPage((p) => p + 1)}
                                className={cls(
                                    "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-gray-700 bg-white hover:bg-gray-50",
                                    !hasNext && "opacity-50 cursor-not-allowed"
                                )}
                            >
                                Next
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="text-[11px] text-gray-500">Tip: Click “View” to open full order details with delivery info and bargain history.</div>
        </div>
    );
}
