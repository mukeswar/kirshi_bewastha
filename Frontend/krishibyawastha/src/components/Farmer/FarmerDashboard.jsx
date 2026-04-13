// src/pages/FarmerDashboard.jsx
import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Package,
    CheckCircle2,
    ShoppingCart,
    Wallet,
    BellRing,
    Bell,
    Plus,
    LineChart,
} from "lucide-react";
import Footer from "../../layouts/Footer";

import { useFarmerProducts } from "../../hooks/Farmer/useFarmerProduct";
import { useFarmerOrdersQuery } from "../../hooks/Farmer/useFarmerOrder"; // <-- adjust path if yours differs

/* ---------------- helpers ---------------- */
const money = (n) => {
    const v = Number(n || 0);
    if (!Number.isFinite(v)) return "0";
    return v.toLocaleString("en-NP");
};

const monthKey = (d) => {
    if (!d) return null;
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return null;
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`; // YYYY-MM
};

const monthLabel = (ym) => {
    if (!ym) return "";
    const [y, m] = ym.split("-");
    const dt = new Date(Number(y), Number(m) - 1, 1);
    return dt.toLocaleString("en-US", { month: "short" }); // Jun, Jul...
};

function buildLineChart(orders, monthsBack = 6) {
    // build last N month keys
    const now = new Date();
    const keys = [];
    for (let i = monthsBack - 1; i >= 0; i--) {
        const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
        keys.push(monthKey(dt));
    }

    // count incoming orders per month
    const counts = new Map(); // ym -> count
    (orders || []).forEach((o) => {
        const d = o?.createdAt || o?.updatedAt;
        const k = monthKey(d);
        if (!k) return;
        counts.set(k, (counts.get(k) || 0) + 1);
    });

    const data = keys.map((k) => ({
        k,
        label: monthLabel(k),
        value: Number(counts.get(k) || 0),
    }));

    const max = Math.max(...data.map((d) => d.value), 1);

    // SVG metrics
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
}

export default function FarmerDashboard() {
    const navigate = useNavigate();

    // ✅ Products (for Total + Approved)
    // Use higher limit so dashboard stats aren't just current page.
    const prodQ = useFarmerProducts({ page: 1, limit: 500, search: "", status: "" });

    const products = prodQ.products || [];
    const totalProducts = products.length;

    const approvedProducts = useMemo(() => {
        // try common fields: status, isApproved, approvalStatus
        return products.filter((p) => {
            const s = String(p?.status || p?.approvalStatus || "").toLowerCase();
            if (typeof p?.isApproved === "boolean") return p.isApproved === true;
            return s === "approved" || s === "active" || s === "accepted";
        }).length;
    }, [products]);

    // ✅ Orders (for Active Orders + Earnings + Alerts counts)
    // Active orders: pending/accepted/processing
    const pendingQ = useFarmerOrdersQuery({ page: 1, limit: 500, status: "pending", search: "" });
    const acceptedQ = useFarmerOrdersQuery({ page: 1, limit: 500, status: "accepted", search: "" });
    const processingQ = useFarmerOrdersQuery({ page: 1, limit: 500, status: "processing", search: "" });
    const deliveredQ = useFarmerOrdersQuery({ page: 1, limit: 500, status: "delivered", search: "" });

    const activeOrdersCount =
        Number(pendingQ.totalItems || pendingQ.items?.length || 0) +
        Number(acceptedQ.totalItems || acceptedQ.items?.length || 0) +
        Number(processingQ.totalItems || processingQ.items?.length || 0);

    // Earnings from delivered orders (sum totalPrice)
    const deliveredItems = deliveredQ.items || [];
    const totalEarnings = useMemo(() => {
        return deliveredItems.reduce((sum, o) => sum + Number(o?.totalPrice || 0), 0);
    }, [deliveredItems]);

    // Pending notifications: treat pending orders as "needs action"
    const pendingNotifications = Number(pendingQ.totalItems || pendingQ.items?.length || 0);

    // New alerts: you can map to something else later, keep accepted as example
    const newAlerts = Number(acceptedQ.totalItems || acceptedQ.items?.length || 0);

    // ✅ Incoming order trend: use ALL orders (any status) or just incoming statuses
    // Best: all orders, counted by createdAt.
    const allOrdersQ = useFarmerOrdersQuery({ page: 1, limit: 1000, status: "all", search: "" });
    const chart = useMemo(() => buildLineChart(allOrdersQ.items || [], 6), [allOrdersQ.items]);

    const isLoading =
        prodQ.isLoading ||
        pendingQ.isLoading ||
        acceptedQ.isLoading ||
        processingQ.isLoading ||
        deliveredQ.isLoading ||
        allOrdersQ.isLoading;

    const isFetching =
        prodQ.isFetching ||
        pendingQ.isFetching ||
        acceptedQ.isFetching ||
        processingQ.isFetching ||
        deliveredQ.isFetching ||
        allOrdersQ.isFetching;

    // ✅ Dynamic stats
    const stats = [
        {
            id: "totalProducts",
            label: "Total Product Listed",
            np: "कुल सूचीबद्ध उत्पादनहरू",
            value: totalProducts,
            icon: Package,
            highlight: true,
        },
        {
            id: "approvedProducts",
            label: "Approved Products",
            np: "स्वीकृत उत्पादन",
            value: approvedProducts,
            icon: CheckCircle2,
        },
        {
            id: "activeOrders",
            label: "Active Orders",
            np: "सक्रिय अर्डरहरू",
            value: activeOrdersCount,
            icon: ShoppingCart,
        },
        {
            id: "totalEarnings",
            label: "Total Earnings",
            np: "कुल आम्दानी",
            valuePrefix: "NPR",
            value: money(totalEarnings),
            icon: Wallet,
        },
        {
            id: "pendingNotifications",
            label: "Pending Notifications",
            np: "विचाराधीन सूचनाहरू",
            value: pendingNotifications,
            icon: BellRing,
        },
        {
            id: "other",
            label: "New Alerts",
            np: "नयाँ सन्देशहरू",
            value: newAlerts,
            icon: Bell,
        },
    ];

    // ✅ Quick Actions navigate
    const quickActions = [
        {
            id: "addProduct",
            label: "Add New Product",
            icon: Plus,
            variant: "primary",
            onClick: () => navigate("/farmer/dashboard/products"),
        },
        {
            id: "viewPrices",
            label: "View Market Prices",
            icon: LineChart,
            variant: "outline",
            onClick: () => navigate("/farmer/dashboard/prices"),
        },
        {
            id: "checkOrders",
            label: "Check Orders",
            icon: ShoppingCart,
            variant: "outline",
            onClick: () => navigate("/farmer/dashboard/orders"),
        },
    ];

    if (isLoading) {
        return <div className="py-10 text-center text-sm text-gray-500">Loading dashboard…</div>;
    }

    return (
        <>
        <div className="space-y-6">
            {/* Page heading */}
            <header className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">Dashboard</h1>
                    <p className="mt-1 text-sm md:text-base text-gray-500">
                        ड्यासबोर्ड - Overview of your farming business
                        {isFetching ? <span className="ml-2">• Updating…</span> : null}
                    </p>
                </div>
            </header>

            {/* Top statistic cards */}
            <section className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
                {stats.map((item) => {
                    const Icon = item.icon;
                    const isPrimary = item.highlight;

                    return (
                        <div
                            key={item.id}
                            className={`card card-hover flex flex-col justify-between px-4 py-3 md:px-5 md:py-4 min-h-[110px]
                ${isPrimary ? "border-[1.5px] border-blue-400" : "border-transparent"}`}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="text-xs md:text-sm font-semibold text-gray-800">{item.label}</p>
                                    <p className="mt-0.5 text-[11px] text-gray-500">{item.np}</p>
                                </div>

                                <div
                                    className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-sm
                    ${isPrimary ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-700"}`}
                                >
                                    <Icon className="w-4 h-4" />
                                </div>
                            </div>

                            <div className="mt-3 flex items-end gap-1">
                                {item.valuePrefix && (
                                    <span className="text-xs md:text-sm font-medium text-gray-500">{item.valuePrefix}</span>
                                )}
                                <span className="text-xl md:text-2xl font-semibold text-gray-900">{item.value}</span>
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* Trend + Quick actions */}
            <section className="grid gap-6 lg:grid-cols-[minmax(0,2.6fr)_minmax(260px,1fr)] mt-2">
                {/* Trend card */}
                <div className="card card-hover px-4 py-4 md:px-6 md:py-5 flex flex-col">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="text-sm md:text-base font-semibold text-gray-800">
                                Incoming Orders Trend
                            </h2>
                            <p className="text-[11px] text-gray-500">आउने अर्डरहरूको ट्रेन्ड (Last 6 months)</p>
                        </div>
                        <div className="text-xs text-gray-500">
                            Total orders: <span className="font-semibold text-gray-800">{allOrdersQ.totalItems || (allOrdersQ.items || []).length}</span>
                        </div>
                    </div>

                    <div className="mt-3 flex-1 rounded-2xl border border-gray-100 bg-white px-3 py-3 md:px-4 md:py-4">
                        <div className="w-full overflow-x-auto">
                            <svg
                                viewBox={`0 0 ${chart.W} ${chart.H}`}
                                className="w-full h-64 md:h-72"
                                preserveAspectRatio="none"
                            >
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

                                <defs>
                                    <linearGradient id="ordersFill" x1="0" x2="0" y1="0" y2="1">
                                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                                        <stop offset="100%" stopColor="#10b981" stopOpacity="0.05" />
                                    </linearGradient>
                                </defs>

                                {chart.areaPath ? <path d={chart.areaPath} fill="url(#ordersFill)" stroke="none" /> : null}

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

                                {/* X labels */}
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

                                {/* Y max label */}
                                <text x={chart.padL} y={18} textAnchor="start" fontSize="11" fill="#9ca3af">
                                    {chart.max} orders
                                </text>
                            </svg>
                        </div>

                        <div className="mt-2 flex items-center justify-center gap-2 text-xs text-gray-600">
                            <span className="w-3 h-3 rounded-full bg-emerald-500" />
                            <span>Orders</span>
                        </div>
                    </div>
                </div>

                {/* Quick actions card */}
                <div className="card card-hover px-4 py-4 md:px-6 md:py-5 flex flex-col">
                    <h2 className="text-sm md:text-base font-semibold text-gray-800">Quick Actions</h2>

                    <div className="mt-4 space-y-3">
                        {quickActions.map((action) => {
                            const Icon = action.icon;
                            const isPrimary = action.variant === "primary";

                            return (
                                <button
                                    key={action.id}
                                    type="button"
                                    onClick={action.onClick}
                                    className={`w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-sm md:text-[15px] border transition-all
                    ${isPrimary
                                            ? "bg-[var(--primary)] border-[var(--primary)] text-white hover:bg-[var(--secondary)]"
                                            : "bg-white border-gray-300 text-gray-800 hover:bg-gray-50"
                                        }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`flex items-center justify-center w-7 h-7 rounded-full border text-xs
                        ${isPrimary ? "border-white/70 bg-white/10" : "border-gray-300 bg-white"}`}
                                        >
                                            <Icon className={`w-4 h-4 ${isPrimary ? "text-white" : "text-gray-800"}`} />
                                        </span>
                                        <span>{action.label}</span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>
        </div>
        <Footer />
        </>
    );
}
