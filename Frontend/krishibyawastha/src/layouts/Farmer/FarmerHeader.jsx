// src/layouts/FarmerHeader.jsx
import React, { useContext, useEffect, useRef, useState } from "react";
import { Bell, User2, ChevronDown, LogOut, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/logo/krishilogo.png";

import { AuthContext } from "../../auth/AuthProvider";
import ConfirmModal from "../../components/common/ConfirmModal";

export default function FarmerHeader() {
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

    const displayName =
        user?.name || user?.fullName || user?.username || "Farmer";

    const handleProfileClick = () => setIsMenuOpen((p) => !p);

    const handleGoToSettings = () => {
        setIsMenuOpen(false);
        // ✅ change this route to your farmer settings page
        navigate("/farmer/dashboard/settings");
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

    const handleCancelLogout = () => setShowLogoutConfirm(false);

    return (
        <>
            <header className="h-16 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 lg:px-8">
                {/* Left: logo + title */}
                <div className="flex items-center gap-3">
                    <img
                        src={logo}
                        alt="KrishiByawastha"
                        className="h-8 w-auto object-contain"
                    />
                    <div className="flex flex-col leading-tight">
                        <span className="text-sm sm:text-base font-semibold text-gray-900">
                            KrishiByawastha
                        </span>
                        <span className="text-[11px] sm:text-xs text-gray-500">
                            Farmers Portal
                        </span>
                    </div>
                </div>

                {/* Right: notifications + profile dropdown */}
                <div className="flex items-center gap-3">
                    {/* Notification bell */}
                    <button
                        type="button"
                        className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl border border-gray-300 bg-white hover:bg-gray-50 transition-colors"
                        aria-label="Notifications"
                    >
                        <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                        {/* Optional count */}
                        {/* <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-semibold flex items-center justify-center">
              3
            </span> */}
                    </button>

                    {/* Profile chip + dropdown */}
                    <div className="relative" ref={profileRef}>
                        <button
                            type="button"
                            onClick={handleProfileClick}
                            className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 transition-colors px-3 py-2"
                            aria-label="Profile menu"
                        >
                            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-sm">
                                <User2 className="w-4 h-4" />
                            </div>

                            <div className="hidden sm:flex flex-col leading-tight text-left">
                                <span className="text-sm font-medium text-gray-800 max-w-[160px] truncate">
                                    {displayName}
                                </span>
                                <span className="text-[11px] text-gray-500 -mt-0.5">
                                    Farmer
                                </span>
                            </div>

                            <ChevronDown
                                className={`w-4 h-4 text-gray-500 transition-transform ${isMenuOpen ? "rotate-180" : ""
                                    }`}
                            />
                        </button>

                        {isMenuOpen && (
                            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-gray-100 bg-white shadow-lg shadow-gray-200/70 py-2 z-20">
                                <div className="px-4 pb-2 border-b border-gray-100">
                                    <p className="text-xs text-gray-500">Signed in as</p>
                                    <p className="text-sm font-semibold text-gray-800 truncate">
                                        {displayName}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleGoToSettings}
                                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                                >
                                    <Settings className="w-4 h-4 text-gray-500" />
                                    <span>Profile Settings</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={handleLogoutClick}
                                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                                >
                                    <LogOut className="w-4 h-4" />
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
                    message="Are you sure you want to logout from the farmers portal?"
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
