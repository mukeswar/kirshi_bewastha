// src/pages/Farmer/FarmerEarnings.jsx
import React, { useMemo, useState } from "react";
import {
    FileText,
    Box,
    DollarSign,
    TrendingUp,
    Search,
    X,
} from "lucide-react";
import Footer from "../../layouts/Footer";
import { useFarmerOrdersQuery } from "../../hooks/Farmer/useFarmerOrder";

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

const monthKey = (d) => {
    if (!d) return null;
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return null;
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
};

const monthLabel = (ym) => {
    // ym: "2025-11"
    if (!ym) return "";
    const [y, m] = ym.split("-");
    const dt = new Date(Number(y), Number(m) - 1, 1);
    return dt.toLocaleString("en-US", { month: "short" }); // Jun, Jul...
};

export default function FarmerEarnings() {
    // ✅ delivered-only earnings
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    // fetch delivered orders; keep a higher limit so stats feel accurate
    const LIMIT = 200;
    const [page, setPage] = useState(1);

    const { items, currentPage, totalPages, totalItems, isLoading, isError, isFetching } =
        useFarmerOrdersQuery({
            page,
            limit: LIMIT,
            status: "delivered",
            search,
        });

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
        setPage(1);
    };

    const deliveredOrders = useMemo(() => {
        // backend already filtered delivered, but keep safe
        return (items || []).filter((o) => o?.status === "delivered");
    }, [items]);

    const stats = useMemo(() => {
        const totalSales = deliveredOrders.reduce((sum, o) => sum + Number(o?.totalPrice || 0), 0);
        const deliveredCount = deliveredOrders.length;

        // weighted avg unit price by quantity
        const qtySum = deliveredOrders.reduce((sum, o) => sum + Number(o?.quantity || 0), 0);
        const totalUnitValue = deliveredOrders.reduce(
            (sum, o) => sum + Number(o?.unitPrice || 0) * Number(o?.quantity || 0),
            0
        );
        const avgPrice = qtySum > 0 ? totalUnitValue / qtySum : 0;

        // For now: earnings = delivered sales (you can subtract fees later)
        const totalEarnings = totalSales;

        return { totalSales, deliveredCount, avgPrice, totalEarnings };
    }, [deliveredOrders]);

    // last 6 months income line
    const chart = useMemo(() => {
        const map = new Map(); // ym -> income
        for (const o of deliveredOrders) {
            const d = o?.deliveredAt || o?.updatedAt || o?.createdAt;
            const k = monthKey(d);
            if (!k) continue;
            map.set(k, (map.get(k) || 0) + Number(o?.totalPrice || 0));
        }

        // build last 6 months keys
        const now = new Date();
        const keys = [];
        for (let i = 5; i >= 0; i--) {
            const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
            keys.push(monthKey(dt));
        }

        const data = keys.map((k) => ({
            k,
            label: monthLabel(k),
            value: Number(map.get(k) || 0),
        }));

        const max = Math.max(...data.map((d) => d.value), 1);

        // svg points in [40..760]x[30..220]
        const W = 860;
        const H = 250;
        const padL = 50;
        const padR = 30;
        const padT = 25;
        const padB = 45;

        const innerW = W - padL - padR;
        const innerH = H - padT - padB;

        const x = (i) => padL + (innerW * i) / Math.max(data.length - 1, 1);
        const y = (v) => padT + innerH - (innerH * v) / max;

        const pts = data.map((d, i) => ({ x: x(i), y: y(d.value) }));

        const linePath =
            pts.length > 0
                ? pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ")
                : "";

        const areaPath =
            pts.length > 0
                ? `${linePath} L${pts[pts.length - 1].x} ${padT + innerH} L${pts[0].x} ${padT + innerH
                } Z`
                : "";

        return { data, max, W, H, padL, padT, innerW, innerH, pts, linePath, areaPath };
    }, [deliveredOrders]);

    if (isLoading) {
        return <div className="py-10 text-center text-sm text-gray-500">Loading earnings…</div>;
    }
    if (isError) {
        return <div className="py-10 text-center text-sm text-red-500">Failed to load earnings.</div>;
    }

    return (
        <>
        <div className="space-y-5">
            {/* Title (same alignment style like Market Prices) */}
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Earnings</h1>
                    <p className="text-xs md:text-sm text-gray-500">
                        आम्दानी - Your earnings histories and overview are here
                        {isFetching ? <span className="ml-2">• Updating…</span> : null}
                    </p>
                </div>
            </div>

            {/* Search card (optional but consistent with other pages) */}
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

                <div className="text-xs text-gray-500">
                    {search ? `Showing results for "${search}"` : "Showing delivered orders"}
                </div>
            </div>

            {/* Stat cards row */}
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {/* Total Sales */}
                <div className="card card-hover px-4 py-3 md:px-5 md:py-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-gray-500">Total Sales</p>
                        <p className="text-[11px] text-gray-400">कुल बिक्री</p>
                        <p className="mt-2 text-lg md:text-xl font-semibold text-gray-900">
                            NPR {money(stats.totalSales)}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-sm">
                        <FileText className="w-5 h-5" />
                    </div>
                </div>

                {/* Delivered Orders */}
                <div className="card card-hover px-4 py-3 md:px-5 md:py-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-gray-500">Total Delivered Orders</p>
                        <p className="text-[11px] text-gray-400">कुल डेलिभरी अर्डर</p>
                        <p className="mt-2 text-lg md:text-xl font-semibold text-gray-900">
                            {stats.deliveredCount}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center shadow-sm">
                        <Box className="w-5 h-5" />
                    </div>
                </div>

                {/* Average Price */}
                <div className="card card-hover px-4 py-3 md:px-5 md:py-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-gray-500">Average Price per KG</p>
                        <p className="text-[11px] text-gray-400">औसत मूल्य</p>
                        <p className="mt-2 text-lg md:text-xl font-semibold text-gray-900">
                            NPR {money(stats.avgPrice.toFixed(0))}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-purple-500 text-white flex items-center justify-center shadow-sm">
                        <DollarSign className="w-5 h-5" />
                    </div>
                </div>

                {/* Total Earnings */}
                <div className="card card-hover px-4 py-3 md:px-5 md:py-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-gray-500">Total Earnings</p>
                        <p className="text-[11px] text-gray-400">कुल आम्दानी</p>
                        <p className="mt-2 text-lg md:text-xl font-semibold text-gray-900">
                            NPR {money(stats.totalEarnings)}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-sm">
                        <TrendingUp className="w-5 h-5" />
                    </div>
                </div>
            </section>

            {/* Chart Card */}
            <div className="card overflow-hidden">
                <div className="px-4 md:px-6 py-3 border-b border-gray-100 flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-800">Monthly Income Growth</p>
                    <p className="text-xs text-gray-500">मासिक आम्दानी वृद्धि</p>
                </div>

                <div className="px-3 md:px-6 py-4">
                    <div className="rounded-2xl border border-gray-100 bg-white">
                        <div className="w-full overflow-x-auto">
                            <svg
                                viewBox={`0 0 ${chart.W} ${chart.H}`}
                                className="w-full h-[240px] md:h-[280px]"
                                preserveAspectRatio="none"
                            >
                                {/* grid */}
                                <rect x="0" y="0" width={chart.W} height={chart.H} fill="white" />
                                {[0.25, 0.5, 0.75, 1].map((p) => {
                                    const y = chart.padT + chart.innerH - chart.innerH * p;
                                    return (
                                        <line
                                            key={p}
                                            x1={chart.padL}
                                            y1={y}
                                            x2={chart.padL + chart.innerW}
                                            y2={y}
                                            stroke="#e5e7eb"
                                            strokeWidth="1"
                                        />
                                    );
                                })}

                                {/* area */}
                                <defs>
                                    <linearGradient id="earnFill" x1="0" x2="0" y1="0" y2="1">
                                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                                        <stop offset="100%" stopColor="#10b981" stopOpacity="0.05" />
                                    </linearGradient>
                                </defs>

                                {chart.areaPath ? (
                                    <path d={chart.areaPath} fill="url(#earnFill)" stroke="none" />
                                ) : null}

                                {/* line */}
                                {chart.linePath ? (
                                    <path
                                        d={chart.linePath}
                                        fill="none"
                                        stroke="#10b981"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                ) : null}

                                {/* points */}
                                {chart.pts.map((p, i) => (
                                    <circle
                                        key={i}
                                        cx={p.x}
                                        cy={p.y}
                                        r="5"
                                        fill="#10b981"
                                        stroke="white"
                                        strokeWidth="2"
                                    />
                                ))}

                                {/* x labels */}
                                {chart.data.map((d, i) => (
                                    <text
                                        key={d.k}
                                        x={chart.padL + (chart.innerW * i) / Math.max(chart.data.length - 1, 1)}
                                        y={chart.padT + chart.innerH + 28}
                                        textAnchor="middle"
                                        fontSize="11"
                                        fill="#6b7280"
                                    >
                                        {d.label}
                                    </text>
                                ))}

                                {/* y max label */}
                                <text x={chart.padL} y={18} textAnchor="start" fontSize="11" fill="#9ca3af">
                                    NPR {money(chart.max)}
                                </text>
                            </svg>
                        </div>

                        <div className="px-4 pb-4 flex items-center justify-center gap-2 text-xs text-gray-600">
                            <span className="w-3 h-3 rounded-full bg-emerald-500" />
                            <span>Income (NPR)</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Transaction History (Delivered Orders) */}
            <div className="card overflow-hidden">
                <div className="px-4 md:px-6 py-3 border-b border-gray-100 flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-800">Transaction History</p>
                    <p className="text-xs text-gray-500">कारोबार इतिहास</p>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead>
                            <tr className="text-xs text-gray-500 border-b border-gray-100 bg-gray-50/60">
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Crop</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Quantity Sold</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Price per KG</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Total Amount</th>
                                <th className="text-left px-4 md:px-6 py-3 font-medium">Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {deliveredOrders.map((o, index) => {
                                const product = o?.product || {};
                                const unit = product?.unit || "kg";

                                const qty = Number(o?.quantity || 0);
                                const pricePerUnit = Number(o?.unitPrice || 0);
                                const totalAmount = Number(o?.totalPrice || qty * pricePerUnit || 0);

                                const d = o?.deliveredAt || o?.updatedAt || o?.createdAt;

                                return (
                                    <tr
                                        key={o?._id || index}
                                        className={`border-t border-gray-100 ${index % 2 === 1 ? "bg-gray-50/40" : "bg-white"
                                            }`}
                                    >
                                        <td className="px-4 md:px-6 py-3">
                                            <p className="text-sm font-medium text-gray-900">
                                                {product?.name || "—"}
                                            </p>
                                            <p className="text-[11px] text-gray-500">
                                                Buyer: {o?.buyer?.username || o?.buyer?.name || "—"}
                                            </p>
                                        </td>

                                        <td className="px-4 md:px-6 py-3 text-gray-700">
                                            {money(qty)} {unit}
                                        </td>

                                        <td className="px-4 md:px-6 py-3 text-gray-700">
                                            NPR {money(pricePerUnit)}/{unit}
                                        </td>

                                        <td className="px-4 md:px-6 py-3 font-semibold text-emerald-700">
                                            NPR {money(totalAmount)}
                                        </td>

                                        <td className="px-4 md:px-6 py-3 text-gray-500">
                                            {formatDate(d)}
                                        </td>
                                    </tr>
                                );
                            })}

                            {deliveredOrders.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-4 md:px-6 py-10 text-center text-sm text-gray-500">
                                        No delivered transactions yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination (uses backend pagination) */}
                {totalItems > LIMIT && (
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
        <Footer />
        </>
    );
}
