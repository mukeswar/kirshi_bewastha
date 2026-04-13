// src/components/FarmerSidebar.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Box,
    LineChart,
    ShoppingBag,
    Wallet,
    CircleHelp,
    Settings as SettingsIcon,
} from "lucide-react";

export default function FarmerSidebar() {
    const menuItems = [
        {
            label: "DashBoard",
            np: "ड्यासबोर्ड",
            to: "/farmer/dashboard",
            icon: LayoutDashboard,
        },
        {
            label: "My Product",
            np: "मेरो उत्पादनहरू",
            to: "/farmer/dashboard/products",
            icon: Box,
        },
        {
            label: "Market Prices",
            np: "बजार मूल्य",
            to: "/farmer/dashboard/prices",
            icon: LineChart,
        },
        {
            label: "Orders",
            np: "अर्डरहरू",
            to: "/farmer/dashboard/orders",
            icon: ShoppingBag,
        },
        {
            label: "Earnings",
            np: "आम्दानी",
            to: "/farmer/dashboard/earnings",
            icon: Wallet,
        },
        {
            label: "Help & Support",
            np: "सहयोग र समर्थन",
            to: "/farmer/dashboard/support",
            icon: CircleHelp,
        },
        {
            label: "Settings",
            np: "सेटिङहरू",
            to: "/farmer/dashboard/settings",
            icon: SettingsIcon,
        },
    ];

    return (
        <aside className="h-screen w-64 bg-white border-r border-gray-100 px-4 py-6 flex flex-col">
            <nav className="flex-1 flex flex-col gap-2 mt-2">
                {menuItems.map((item, index) => {
                    const Icon = item.icon;
                    const extraTopMargin = index === 0 ? "mt-0" : "mt-1";
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === "/farmer/dashboard"}
                            className={({ isActive }) =>
                                [
                                    "group flex items-center gap-3 rounded-2xl px-4 py-3 transition-all cursor-pointer",
                                    extraTopMargin,
                                    isActive
                                        ? "bg-[var(--primary)] shadow-md"
                                        : "hover:bg-emerald-50",
                                ].join(" ")
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    {/* Icon */}
                                    <div
                                        className={[
                                            "flex items-center justify-center",
                                            isActive
                                                ? // active: default white, on hover -> black
                                                "text-white group-hover:text-black"
                                                : // inactive: default black, hover -> primary
                                                "text-black group-hover:text-[var(--primary)]",
                                        ].join(" ")}
                                    >
                                        <Icon className="w-5 h-5" />
                                    </div>

                                    {/* Labels */}
                                    <div className="flex flex-col leading-tight">
                                        <span
                                            className={[
                                                "text-sm font-semibold",
                                                isActive
                                                    ? "text-white group-hover:text-black"
                                                    : "text-black group-hover:text-[var(--primary)]",
                                            ].join(" ")}
                                        >
                                            {item.label}
                                        </span>
                                        <span
                                            className={[
                                                "text-[11px]",
                                                isActive
                                                    ? "text-emerald-50 group-hover:text-black/80"
                                                    : "text-gray-500 group-hover:text-gray-700",
                                            ].join(" ")}
                                        >
                                            {item.np}
                                        </span>
                                    </div>
                                </>
                            )}
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
}
