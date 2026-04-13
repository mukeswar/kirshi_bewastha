// src/pages/Admin/AdminDashboard.jsx
import React from "react";
import {
    Users,
    ShoppingBag,
    Sprout,
    AlertTriangle,
    MessageCircle,
} from "lucide-react";

export default function AdminDashboard() {
    const summaryCards = [
        {
            id: 1,
            title: "Total Registered Farmers",
            np: "कुल दर्ता किसानहरू",
            value: "1,234",
            iconBg: "bg-blue-600",
            Icon: Users,
        },
        {
            id: 2,
            title: "Total Buyers",
            np: "कुल क्रेताहरू",
            value: "856",
            iconBg: "bg-emerald-600",
            Icon: ShoppingBag,
        },
        {
            id: 3,
            title: "Active Products",
            np: "सक्रिय उत्पादनहरू",
            value: "542",
            iconBg: "bg-green-600",
            Icon: Sprout,
        },
        {
            id: 4,
            title: "Pending Approvals",
            np: "बाकी स्वीकृति",
            value: "23",
            iconBg: "bg-orange-500",
            Icon: AlertTriangle,
        },
        {
            id: 5,
            title: "Active Complaints",
            np: "सक्रिय गुनासाेहरू",
            value: "7",
            iconBg: "bg-red-600",
            Icon: MessageCircle,
        },
    ];

    const cropsPerMonth = [
        { label: "Jan", value: 40 },
        { label: "Feb", value: 50 },
        { label: "Mar", value: 60 },
        { label: "Apr", value: 58 },
        { label: "May", value: 72 },
        { label: "Jun", value: 65 },
        { label: "Jul", value: 78 },
        { label: "Aug", value: 82 },
        { label: "Sep", value: 88 },
        { label: "Oct", value: 95 },
        { label: "Nov", value: 100 },
    ];

    const categoryStats = [
        { label: "Vegetables", value: 245, color: "text-emerald-600", bgDot: "bg-emerald-500" },
        { label: "Fruits", value: 98, color: "text-amber-500", bgDot: "bg-amber-400" },
        { label: "Grains", value: 156, color: "text-red-600", bgDot: "bg-red-500" },
        { label: "Legumes", value: 43, color: "text-blue-600", bgDot: "bg-blue-500" },
    ];

    const maxY = 120;

    return (
        <div className="space-y-6">
            {/* Top heading */}
            <div>
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
                    Dashboard
                </h1>
                <p className="text-xs md:text-sm text-gray-500">
                    ड्यासबोर्ड • System Overview
                </p>
            </div>

            {/* Summary cards (no % change text) */}
            <div className="grid gap-4 md:gap-5 lg:gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-5">
                {summaryCards.map((card) => (
                    <div
                        key={card.id}
                        className="card card-hover px-5 py-4 flex flex-col justify-between min-h-[120px]"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-xs text-gray-500">{card.title}</p>
                                <p className="text-[11px] text-gray-400">{card.np}</p>
                            </div>
                            <div
                                className={`w-9 h-9 rounded-xl ${card.iconBg} flex items-center justify-center text-white shadow-sm`}
                            >
                                <card.Icon className="w-4 h-4" />
                            </div>
                        </div>

                        <div className="mt-3">
                            <p className="text-2xl font-semibold text-gray-900">
                                {card.value}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Line chart card */}
                <div className="card px-5 md:px-6 py-4 md:py-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm md:text-base font-semibold text-gray-800">
                            Crops Listed Per Month
                        </h2>
                        <p className="text-[11px] text-gray-400">
                            मासिक उत्पादन सूची
                        </p>
                    </div>

                    <div className="mt-2">
                        <div className="border border-gray-100 rounded-2xl bg-white px-4 py-3">
                            <svg
                                viewBox="0 0 400 200"
                                className="w-full h-52"
                                preserveAspectRatio="none"
                            >
                                {[0, 30, 60, 90, 120].map((y) => {
                                    const yPos = 180 - (y / maxY) * 160;
                                    return (
                                        <g key={y}>
                                            <line
                                                x1="40"
                                                x2="380"
                                                y1={yPos}
                                                y2={yPos}
                                                className="stroke-gray-100"
                                                strokeWidth="1"
                                            />
                                            <text
                                                x="20"
                                                y={yPos + 4}
                                                className="fill-gray-400"
                                                fontSize="10"
                                            >
                                                {y}
                                            </text>
                                        </g>
                                    );
                                })}

                                <polyline
                                    fill="none"
                                    stroke="#10B981"
                                    strokeWidth="2.5"
                                    points={cropsPerMonth
                                        .map((p, index) => {
                                            const x = 40 + (index / (cropsPerMonth.length - 1)) * 340;
                                            const y = 180 - (p.value / maxY) * 160;
                                            return `${x},${y}`;
                                        })
                                        .join(" ")}
                                />
                                <polygon
                                    fill="rgba(16,185,129,0.15)"
                                    points={
                                        "40,180 " +
                                        cropsPerMonth
                                            .map((p, index) => {
                                                const x = 40 + (index / (cropsPerMonth.length - 1)) * 340;
                                                const y = 180 - (p.value / maxY) * 160;
                                                return `${x},${y}`;
                                            })
                                            .join(" ") +
                                        " 380,180"
                                    }
                                />
                                {cropsPerMonth.map((p, index) => {
                                    const x = 40 + (index / (cropsPerMonth.length - 1)) * 340;
                                    const y = 180 - (p.value / maxY) * 160;
                                    return (
                                        <circle
                                            key={p.label}
                                            cx={x}
                                            cy={y}
                                            r="4"
                                            className="fill-emerald-500 stroke-white"
                                            strokeWidth="1.5"
                                        />
                                    );
                                })}

                                {cropsPerMonth.map((p, index) => {
                                    const x = 40 + (index / (cropsPerMonth.length - 1)) * 340;
                                    return (
                                        <text
                                            key={p.label}
                                            x={x}
                                            y={195}
                                            textAnchor="middle"
                                            className="fill-gray-400"
                                            fontSize="10"
                                        >
                                            {p.label}
                                        </text>
                                    );
                                })}
                            </svg>

                            <div className="mt-2 flex items-center justify-center gap-2 text-xs text-emerald-600">
                                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                                <span>Crops Listed</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Pie chart card */}
                <div className="card px-5 md:px-6 py-4 md:py-5 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm md:text-base font-semibold text-gray-800">
                            Crops by Category
                        </h2>
                        <p className="text-[11px] text-gray-400">
                            वर्ग अनुसार उत्पादन
                        </p>
                    </div>

                    <div className="flex flex-col lg:flex-row items-center gap-6 flex-1">
                        <div className="flex-1 flex flex-col items-center">
                            <div
                                className="w-52 h-52 rounded-full shadow-inner"
                                style={{
                                    background:
                                        "conic-gradient(#10B981 0 45%, #F97316 45% 63%, #EF4444 63% 92%, #2563EB 92% 100%)",
                                }}
                            />
                            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                    Vegetables
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                                    Fruits
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                                    Grains
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                                    Legumes
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 w-full space-y-2">
                            {categoryStats.map((cat) => (
                                <div
                                    key={cat.label}
                                    className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm"
                                >
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2.5 h-2.5 rounded-full ${cat.bgDot}`} />
                                        <span className="text-gray-700">{cat.label}</span>
                                    </div>
                                    <span className={`font-semibold ${cat.color}`}>
                                        {cat.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
