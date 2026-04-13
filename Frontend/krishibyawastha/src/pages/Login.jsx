// src/pages/Login.jsx
import React, { useContext, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Leaf,
    Mail,
    Lock,
    LogOut,
    Eye,
    EyeOff,
} from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";

import loginImg from "../assets/image/loginimg.png";
import { useLoginUserTan } from "../hooks/useLoginUserTan";
import { AuthContext } from "../auth/AuthProvider";

// ---- Validation schema ----
const loginSchema = Yup.object({
    identifier: Yup.string().required("Email or username is required"),
    password: Yup.string().required("Password is required"),
});

// ---- Password strength helper ----
const getPasswordStrength = (password) => {
    if (!password) {
        return {
            label: "Too short",
            barClass: "bg-gray-300",
            textClass: "text-gray-400",
            width: "0%",
        };
    }

    let score = 0;

    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;

    // Clamp 0–5
    if (score > 5) score = 5;

    let label = "Very weak";
    let barClass = "bg-red-400";
    let textClass = "text-red-500";

    if (score === 2) {
        label = "Weak";
        barClass = "bg-orange-400";
        textClass = "text-orange-500";
    } else if (score === 3) {
        label = "Medium";
        barClass = "bg-yellow-400";
        textClass = "text-yellow-600";
    } else if (score === 4) {
        label = "Strong";
        barClass = "bg-emerald-500";
        textClass = "text-emerald-600";
    } else if (score === 5) {
        label = "Very strong";
        barClass = "bg-emerald-600";
        textClass = "text-emerald-700";
    }

    const width = `${Math.max(score * 20, 10)}%`; // small bar even for weak

    return { label, barClass, textClass, width };
};

export default function Login() {
    const navigate = useNavigate();
    const { user, isAuthenticated, loading, logout } = useContext(AuthContext);
    const { mutate: loginUser, isLoading } = useLoginUserTan();
    const [showPassword, setShowPassword] = useState(false);

    // ---------- Formik ----------
    const formik = useFormik({
        initialValues: {
            identifier: "",
            password: "",
        },
        validationSchema: loginSchema,
        onSubmit: (values) => {
            const payload = values.identifier.includes("@")
                ? { email: values.identifier, password: values.password }
                : { username: values.identifier, password: values.password };

            loginUser(payload, {
                onSuccess: (data) => {
                    const role = data?.data?.role;

                    if (role === "farmer") {
                        navigate("/farmer/dashboard");
                    } else if (role === "admin") {
                        navigate("/admin/dashboard");
                    } else if (role === "customer") {
                        navigate("/customer");
                    } else {
                        navigate("/");
                    }
                },
            });
        },
    });

    const fieldError = (name) =>
        formik.touched[name] && formik.errors[name] ? formik.errors[name] : null;

    const errorClass = (name) =>
        fieldError(name) ? "border-red-400 focus:border-red-500" : "";

    const handleLogoutAndStayOnLogin = () => {
        logout();
        navigate("/login");
    };

    const strength = getPasswordStrength(formik.values.password);

    if (loading) {
        return (
            <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-[var(--bg-normal)]">
                <p className="text-sm text-gray-600">Loading...</p>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-80px)] bg-gradient-to-br from-emerald-50 via-white to-emerald-50 flex flex-col">
            <div className="max-w-[1100px] mx-auto w-full px-4 md:px-6 lg:px-10 py-6 md:py-10 flex-1 flex flex-col">
                {/* Back to home */}
                <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="inline-flex items-center gap-2 text-sm text-[var(--primary)] hover:text-[var(--secondary)] mb-6"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Home</span>
                </button>

                {/* CENTER the whole pair and keep equal height */}
                <div className="flex-1 flex items-center justify-center">
                    <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 lg:gap-10 items-stretch">
                        {/* Left: image panel with 3D hover */}
                        <div className="hidden md:block [perspective:1200px]">
                            <div className="h-full rounded-3xl overflow-hidden shadow-xl bg-black/10 transform-gpu transition-all duration-500 hover:-translate-y-3 hover:-rotate-1 hover:shadow-2xl">
                                <div className="relative w-full h-full min-h-[320px]">
                                    <img
                                        src={loginImg}
                                        alt="Krishi marketplace"
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-transparent" />
                                    <div className="absolute bottom-6 left-6 right-6 text-white">
                                        <p className="text-lg font-semibold">
                                            {isAuthenticated ? "Welcome!" : "Welcome Back!"}
                                        </p>
                                        <p className="text-sm text-gray-100">
                                            {isAuthenticated
                                                ? "You are already logged into KrishiByawastha."
                                                : "Access your agricultural marketplace account."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right: card with 3D hover, same height as image */}
                        <div className="[perspective:1200px]">
                            <div className="h-full bg-white rounded-3xl shadow-xl px-6 py-8 md:px-8 md:py-10 flex flex-col transform-gpu transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:-rotate-1">
                                {/* Icon */}
                                <div className="flex justify-center mb-4">
                                    <div className="w-12 h-12 rounded-2xl bg-[var(--primary)] text-white flex items-center justify-center shadow-md">
                                        <Leaf className="w-6 h-6" />
                                    </div>
                                </div>

                                {/* If already logged in: show info & logout */}
                                {isAuthenticated ? (
                                    <>
                                        <h1 className="text-center text-lg md:text-xl font-semibold">
                                            You are already logged in
                                        </h1>
                                        <p className="text-center text-xs md:text-sm text-gray-500 mt-2 mb-6">
                                            {user?.name
                                                ? `Currently logged in as ${user.name}.`
                                                : "You already have an active session."}{" "}
                                            To log in with a different account, please log out first.
                                        </p>

                                        <div className="flex flex-col items-center gap-4 mt-4">
                                            <button
                                                type="button"
                                                onClick={handleLogoutAndStayOnLogin}
                                                className="btn-outline !px-6 !py-2.5 inline-flex items-center gap-2"
                                            >
                                                <LogOut className="w-4 h-4" />
                                                <span>Logout</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const role = user?.role;
                                                    if (role === "farmer") navigate("/farmer/dashboard");
                                                    else if (role === "admin") navigate("/admin/dashboard");
                                                    else if (role === "customer") navigate("/customer");
                                                    else navigate("/");
                                                }}
                                                className="text-xs md:text-sm text-[var(--secondary)] hover:text-[var(--primary)]"
                                            >
                                                Go to your dashboard
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        {/* Normal login form */}
                                        <h1 className="text-center text-lg md:text-xl font-semibold">
                                            Login to KrishiByawastha
                                        </h1>
                                        <p className="text-center text-xs md:text-sm text-gray-500 mt-1 mb-6">
                                            Enter your email or username to continue
                                        </p>

                                        <form
                                            onSubmit={formik.handleSubmit}
                                            className="space-y-4 flex-1"
                                        >
                                            {/* Email or username */}
                                            <div className="form-group">
                                                <label className="form-label">Email or Username</label>
                                                <div className="relative">
                                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                                        <Mail className="w-4 h-4" />
                                                    </span>
                                                    <input
                                                        id="identifier"
                                                        name="identifier"
                                                        type="text"
                                                        className={`input-base pl-10 ${errorClass(
                                                            "identifier"
                                                        )}`}
                                                        placeholder="farmer@example.com or ram_bahadur"
                                                        value={formik.values.identifier}
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                    />
                                                </div>
                                                {fieldError("identifier") && (
                                                    <p className="mt-1 text-xs text-red-500">
                                                        {fieldError("identifier")}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Password with eye toggle + strength bar */}
                                            <div className="form-group">
                                                <label className="form-label">Password</label>
                                                <div className="relative">
                                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                                        <Lock className="w-4 h-4" />
                                                    </span>
                                                    <input
                                                        id="password"
                                                        name="password"
                                                        type={showPassword ? "text" : "password"}
                                                        className={`input-base pl-10 pr-10 ${errorClass(
                                                            "password"
                                                        )}`}
                                                        placeholder="Enter your password"
                                                        value={formik.values.password}
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPassword((prev) => !prev)}
                                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                                    >
                                                        {showPassword ? (
                                                            <EyeOff className="w-4 h-4" />
                                                        ) : (
                                                            <Eye className="w-4 h-4" />
                                                        )}
                                                    </button>
                                                </div>
                                                {fieldError("password") && (
                                                    <p className="mt-1 text-xs text-red-500">
                                                        {fieldError("password")}
                                                    </p>
                                                )}

                                                {/* Password strength bar */}
                                                {formik.values.password && (
                                                    <div className="mt-2">
                                                        <div className="flex items-center justify-between text-[11px] mb-1">
                                                            <span className="text-gray-500">
                                                                Password strength
                                                            </span>
                                                            <span
                                                                className={`font-medium ${strength.textClass}`}
                                                            >
                                                                {strength.label}
                                                            </span>
                                                        </div>
                                                        <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                                                            <div
                                                                className={`h-full transition-all duration-300 ${strength.barClass}`}
                                                                style={{ width: strength.width }}
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Forgot password */}
                                            <div className="flex justify-end">
                                                <button
                                                    type="button"
                                                    className="text-xs sm:text-sm text-[var(--secondary)] hover:text-[var(--primary)]"
                                                >
                                                    Forgot Password?
                                                </button>
                                            </div>

                                            {/* Login button */}
                                            <button
                                                type="submit"
                                                disabled={isLoading}
                                                className={`btn-primary w-full justify-center mt-1 py-2.5 ${isLoading ? "opacity-60 cursor-not-allowed" : ""
                                                    }`}
                                            >
                                                {isLoading ? "Logging in..." : "Login"}
                                            </button>
                                        </form>

                                        {/* Register link */}
                                        <div className="pt-6 text-center text-xs md:text-sm text-gray-600">
                                            <span>Don&apos;t have an account? </span>
                                            <NavLink
                                                to="/register"
                                                className="font-medium text-[var(--primary)] hover:text-[var(--secondary)]"
                                            >
                                                Register here
                                            </NavLink>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Optional help button bottom-right */}
                <div className="fixed bottom-4 right-4 hidden md:block">
                    <button
                        type="button"
                        className="w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center text-lg"
                    >
                        ?
                    </button>
                </div>
            </div>
        </div>
    );
}
