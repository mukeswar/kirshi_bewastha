// src/components/AdminHeader.jsx
import React, { useContext, useState, useEffect, useRef } from "react";
import { Bell, Layers, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../auth/AuthProvider";
import ConfirmModal from "../../components/common/ConfirmModal";

export default function AdminHeader() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const profileRef = useRef(null);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleProfileClick = () => {
        setIsMenuOpen((prev) => !prev);
    };

    const handleGoToSettings = () => {
        setIsMenuOpen(false);
        navigate("/admin/dashboard/settings"); // same as sidebar route
    };

    const handleLogoutClick = () => {
        setIsMenuOpen(false);
        setShowLogoutConfirm(true);
    };

    const handleConfirmLogout = () => {
        logout();
        setShowLogoutConfirm(false);
        navigate("/login");
    };

    const handleCancelLogout = () => {
        setShowLogoutConfirm(false);
    };

    const displayName = user?.name || user?.fullName || "Admin";

    return (
        <>
            <header className="w-full bg-white border-b border-gray-200 px-4 md:px-6 lg:px-10 py-3 flex items-center justify-between">
                {/* Left: App logo + title */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center shadow-sm">
                        <Layers className="w-5 h-5 text-white" />
                    </div>

                    <div className="leading-tight">
                        <h1 className="text-sm md:text-base font-semibold text-gray-900">
                            KrishiByawastha – Admin Portal
                        </h1>
                        <p className="text-[11px] text-gray-500">
                            Ministry of Agriculture, Nepal
                        </p>
                    </div>
                </div>

                {/* Right: notifications + profile */}
                <div className="flex items-center gap-6">
                    {/* Notification bell */}
                    <button
                        type="button"
                        className="relative inline-flex items-center justify-center"
                        aria-label="Notifications"
                    >
                        <Bell className="w-5 h-5 text-gray-700" />
                        <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-red-700 text-white text-[10px] font-semibold flex items-center justify-center">
                            3
                        </span>
                    </button>

                    {/* Profile chip + dropdown */}
                    <div className="relative" ref={profileRef}>
                        <button
                            type="button"
                            onClick={handleProfileClick}
                            className="flex items-center gap-2"
                        >
                            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-sm">
                                <User className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-medium text-gray-800">
                                {displayName}
                            </span>
                        </button>

                        {/* Dropdown menu */}
                        {isMenuOpen && (
                            <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-gray-100 bg-white shadow-lg shadow-gray-200/70 py-2 z-20">
                                <div className="px-4 pb-2 border-b border-gray-100">
                                    <p className="text-xs text-gray-500">Signed in as</p>
                                    <p className="text-sm font-semibold text-gray-800 truncate">
                                        {displayName}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleGoToSettings}
                                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                                >
                                    <span>Profile Settings</span>
                                    {/* small hint text */}
                                    <span className="text-[10px] text-gray-400 uppercase tracking-wide">
                                        Admin
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={handleLogoutClick}
                                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                                >
                                    <span>Logout</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Logout confirmation modal */}
            {showLogoutConfirm && (
                <ConfirmModal
                    title="Logout"
                    message="Are you sure you want to logout from the admin portal?"
                    confirmLabel="Yes, logout"
                    cancelLabel="Cancel"
                    onConfirm={handleConfirmLogout}
                    onCancel={handleCancelLogout}
                    variant="danger"
                />
            )}
        </>
    );
}
