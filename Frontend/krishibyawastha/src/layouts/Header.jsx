// src/components/Header.jsx
import { useState, useContext, useMemo } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    ChevronDown,
    User as UserIcon,
    LogOut,
    LayoutDashboard,
    Heart,
    Package,
} from "lucide-react";

import logo from "../assets/logo/krishilogo.png";
import nepalLogo from "../assets/logo/nepal.png";
import { AuthContext } from "../auth/AuthProvider";
import ConfirmModal from "../components/common/ConfirmModal";
import CartCountButton from "../components/Customer/Button/CartCountButton";
import { getBackendImageUrl } from "../utils/backend_image";
import { useMyProfileQuery } from "../hooks/useProfileTan";

/* ---------------- helpers ---------------- */
// ✅ SAME LOGIC AS MyProfile.jsx (uploads normalization)
const buildUploadImg = (raw) => {
    if (!raw) return "";
    const s = String(raw).trim();
    if (!s) return "";
    if (s.startsWith("http")) return s;

    let p = s.replace(/\\/g, "/");
    if (p.startsWith("/")) p = p.slice(1);
    if (!p.startsWith("uploads/")) p = `uploads/${p.replace(/^\/+/, "")}`;

    return getBackendImageUrl(p);
};

const Header = () => {
    const [open, setOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const navigate = useNavigate();
    const { user, isAuthenticated, logout } = useContext(AuthContext);

    // ✅ fetch profile from backend (profilePic is in /uploads)
    const { user: me } = useMyProfileQuery(Boolean(isAuthenticated));

    const navItems = [
        { to: "/", label: "Home" },
        { to: "/latest", label: "Latest" },
        { to: "/about", label: "About us" },
        { to: "/contact", label: "Contact us" },
    ];

    const role = user?.role;
    const isPrivileged = role === "admin" || role === "farmer";
    const showCart = role === "customer";

    const userName = user?.username || "User";
    const firstLetter = userName.charAt(0).toUpperCase();

    // ✅ Use fetched profilePic first; fallback to AuthContext user.profilePic
    const profilePicUrl = useMemo(() => {
        const raw = me?.profilePic || user?.profilePic || "";
        return raw ? buildUploadImg(raw) : "";
    }, [me?.profilePic, user?.profilePic]);

    const handleDashboardNavigate = () => {
        if (role === "farmer") navigate("/farmer/dashboard");
        else if (role === "admin") navigate("/admin/dashboard");
        else if (role === "customer") navigate("/customer");
        else navigate("/");
        setUserMenuOpen(false);
    };

    const requestLogout = () => {
        setShowLogoutConfirm(true);
        setUserMenuOpen(false);
        setOpen(false);
    };

    const handleConfirmLogout = () => {
        logout();
        setShowLogoutConfirm(false);
        navigate("/login");
    };

    return (
        <>
            <header className="w-full bg-white/90 backdrop-blur shadow-md sticky top-0 z-50">
                <div className="max-w-[1400px] mx-auto flex items-center justify-between py-3 px-4 md:px-6 lg:px-10">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <img src={logo} alt="Krishi Logo" className="h-10 w-auto" />
                    </div>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center space-x-10 text-[16px] font-medium">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.to === "/"}
                                className={({ isActive }) =>
                                    `nav-link ${isActive ? "active-nav" : ""}`
                                }
                            >
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Desktop actions */}
                    <div className="hidden md:flex items-center space-x-5">
                        {!isAuthenticated ? (
                            <>
                                <NavLink to="/login" className="btn-outline !py-1.5 !px-5">
                                    Login
                                </NavLink>
                                <NavLink to="/register" className="btn-primary !py-1.5 !px-6">
                                    Register
                                </NavLink>
                                <img src={nepalLogo} alt="Nepal" className="w-9 h-9" />
                            </>
                        ) : (
                            <>
                                {showCart && <CartCountButton />}

                                {/* Profile dropdown */}
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setUserMenuOpen((p) => !p)}
                                        className="flex items-center gap-2 rounded-full px-2 py-1.5 hover:bg-emerald-50 border border-emerald-100"
                                    >
                                        <div className="w-9 h-9 rounded-full overflow-hidden bg-emerald-100 flex items-center justify-center">
                                            {profilePicUrl ? (
                                                <img
                                                    src={profilePicUrl}
                                                    alt={userName}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        // fallback if image fails
                                                        e.currentTarget.style.display = "none";
                                                    }}
                                                />
                                            ) : (
                                                <span className="text-sm font-semibold text-[var(--primary)]">
                                                    {firstLetter}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-col items-start leading-tight">
                                            <span className="text-[11px] text-gray-500">Hello,</span>
                                            <span className="text-sm font-semibold text-[var(--primary)]">
                                                {userName.split(" ")[0]}
                                            </span>
                                        </div>

                                        <ChevronDown className="w-4 h-4 text-gray-500" />
                                    </button>

                                    {userMenuOpen && (
                                        <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-100 rounded-2xl shadow-lg py-2 text-sm z-50">
                                            <button
                                                type="button"
                                                onClick={handleDashboardNavigate}
                                                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-emerald-50"
                                            >
                                                <LayoutDashboard className="w-4 h-4 text-[var(--primary)]" />
                                                Go to Dashboard
                                            </button>

                                            {showCart && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            navigate("/customer/favorites");
                                                            setUserMenuOpen(false);
                                                        }}
                                                        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-emerald-50"
                                                    >
                                                        <Heart className="w-4 h-4 text-[var(--primary)]" />
                                                        Favourites
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            navigate("/customer/orders");
                                                            setUserMenuOpen(false);
                                                        }}
                                                        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-emerald-50"
                                                    >
                                                        <Package className="w-4 h-4 text-[var(--primary)]" />
                                                        My Orders
                                                    </button>
                                                </>
                                            )}

                                            {!isPrivileged && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        navigate("/customer/profile");
                                                        setUserMenuOpen(false);
                                                    }}
                                                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-emerald-50"
                                                >
                                                    <UserIcon className="w-4 h-4 text-[var(--primary)]" />
                                                    Profile
                                                </button>
                                            )}

                                            <div className="my-1 border-t border-gray-100" />

                                            <button
                                                type="button"
                                                onClick={requestLogout}
                                                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-red-50 text-red-600"
                                            >
                                                <LogOut className="w-4 h-4" />
                                                Logout
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>

                    {/* Mobile */}
                    <div className="flex items-center gap-3 md:hidden">
                        {!isAuthenticated ? (
                            <img src={nepalLogo} alt="Nepal" className="w-8 h-8" />
                        ) : (
                            <div className="w-8 h-8 rounded-full overflow-hidden bg-emerald-100 flex items-center justify-center">
                                {profilePicUrl ? (
                                    <img
                                        src={profilePicUrl}
                                        alt={userName}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                    />
                                ) : (
                                    <span className="text-xs font-semibold text-[var(--primary)]">
                                        {firstLetter}
                                    </span>
                                )}
                            </div>
                        )}

                        <button
                            onClick={() => setOpen((p) => !p)}
                            className="p-2 rounded-full border border-gray-200"
                        >
                            <span className="block w-5 h-[2px] bg-black mb-1" />
                            <span className="block w-5 h-[2px] bg-black mb-1" />
                            <span className="block w-5 h-[2px] bg-black" />
                        </button>
                    </div>
                </div>

                {/* Mobile dropdown */}
                {open && (
                    <div className="md:hidden border-t border-gray-100 bg-white">
                        <div className="px-4 py-3 space-y-3">
                            {navItems.map((item) => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    end={item.to === "/"}
                                    onClick={() => setOpen(false)}
                                    className={({ isActive }) =>
                                        `block nav-link ${isActive ? "active-nav" : ""}`
                                    }
                                >
                                    {item.label}
                                </NavLink>
                            ))}

                            {!isAuthenticated ? (
                                <div className="flex gap-3 pt-2">
                                    <NavLink to="/login" className="btn-outline flex-1">
                                        Login
                                    </NavLink>
                                    <NavLink to="/register" className="btn-primary flex-1">
                                        Register
                                    </NavLink>
                                </div>
                            ) : (
                                <div className="pt-2 space-y-2 text-sm">
                                    <p className="text-xs text-gray-500">
                                        Logged in as{" "}
                                        <span className="font-medium text-gray-700">{userName}</span>
                                    </p>

                                    <button
                                        onClick={() => {
                                            handleDashboardNavigate();
                                            setOpen(false);
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-emerald-200 text-[var(--primary)]"
                                    >
                                        <LayoutDashboard className="w-4 h-4" />
                                        Go to Dashboard
                                    </button>

                                    <button
                                        onClick={requestLogout}
                                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-red-200 text-red-600"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </header>

            {showLogoutConfirm && (
                <ConfirmModal
                    title="Logout"
                    message="Are you sure you want to logout from KrishiByawastha?"
                    confirmLabel="Yes, logout"
                    cancelLabel="Cancel"
                    onConfirm={handleConfirmLogout}
                    onCancel={() => setShowLogoutConfirm(false)}
                    variant="danger"
                />
            )}
        </>
    );
};

export default Header;
