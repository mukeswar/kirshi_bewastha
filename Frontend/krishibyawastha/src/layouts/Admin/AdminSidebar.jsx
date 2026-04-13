// src/components/AdminSidebar.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    CheckCircle2,
    LineChart,
    ClipboardList,
    Users,
    MessageSquare,
    Bell,
    Tags,
    Settings as SettingsIcon,
} from "lucide-react";

export default function AdminSidebar() {
    const menuItems = [
        {
            label: "Dashboard",
            np: "ड्यासबोर्ड",
            to: "/admin/dashboard",
            icon: LayoutDashboard,
        },
        {
            label: "Product Approvals",
            np: "उत्पादन स्वीकृति",
            to: "/admin/dashboard/approvals",
            icon: CheckCircle2,
        },
        {
            label: "Market Prices",
            np: "बजार मूल्य",
            to: "/admin/dashboard/prices",
            icon: LineChart,
        },
        {
            label: "Orders Monitoring",
            np: "अर्डर निगरानी",
            to: "/admin/dashboard/orders",
            icon: ClipboardList,
        },
        {
            label: "User Management",
            np: "प्रयोगकर्ता व्यवस्थापन",
            to: "/admin/dashboard/users",
            icon: Users,
        },
        {
            label: "Feedback & Complaints",
            np: "प्रतिक्रिया र गुनासो",
            to: "/admin/dashboard/feedback",
            icon: MessageSquare,
        },
        {
            label: "Notifications",
            np: "सूचना",
            to: "/admin/dashboard/notifications",
            icon: Bell,
        },
        {
            label: "Categories & Tags",
            np: "वर्ग र ट्याग",
            to: "/admin/dashboard/categories",
            icon: Tags,
        },
        {
            label: "Settings",
            np: "सेटिङ्स",
            to: "/admin/dashboard/settings",
            icon: SettingsIcon,
        },
    ];

    return (
        <aside className="h-screen w-64 bg-white border-r border-gray-100 px-4 py-6 flex flex-col">
            <nav className="flex-1 flex flex-col gap-2 mt-2">
                {menuItems.map((item, index) => {
                    const Icon = item.icon;
                    const extraTopMargin = index === 0 ? "mt-2" : ""; // 🔧 removed mb-4

                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === "/admin/dashboard"}
                        >
                            {({ isActive }) => (
                                <div
                                    className={[
                                        "group flex items-center gap-3 rounded-2xl px-4 py-3 transition-all cursor-pointer",
                                        extraTopMargin,
                                        isActive
                                            ? "bg-red-600 text-white shadow-md hover:bg-red-600"
                                            : "bg-white text-black hover:bg-red-50 hover:text-red-600",
                                    ].join(" ")}
                                >
                                    {/* Icon */}
                                    <div
                                        className={[
                                            "flex items-center justify-center",
                                            isActive
                                                ? "text-white group-hover:text-black"
                                                : "text-black group-hover:text-red-600",
                                        ].join(" ")}
                                    >
                                        <Icon className="w-5 h-5" />
                                    </div>

                                    {/* Labels */}
                                    <div className="flex flex-col leading-tight">
                                        <span className="text-sm font-semibold">
                                            {item.label}
                                        </span>
                                        <span
                                            className={
                                                isActive
                                                    ? "text-[11px] text-red-50"
                                                    : "text-[11px] text-gray-500 group-hover:text-gray-700"
                                            }
                                        >
                                            {item.np}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
}
