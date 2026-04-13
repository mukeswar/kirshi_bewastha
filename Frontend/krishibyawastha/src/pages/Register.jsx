// src/pages/Register.jsx
import React, { useState, useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Leaf,
    User,
    Phone,
    Mail,
    Lock,
    IdCard,
    LogOut,
    Eye,
    EyeOff,
} from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";

import { useRegisterUserTan } from "../hooks/useRegisterUserTan";
import { AuthContext } from "../auth/AuthProvider";

// Role-specific images
import farmerImg from "../assets/image/farmer.png";
import customerImg from "../assets/image/customer.png";

// ---------- Validation ----------
const getValidationSchema = (role) =>
    Yup.object({
        name: Yup.string().required("Full name is required"),
        email: Yup.string().email("Enter a valid email").required("Email is required"),
        phone: Yup.string()
            .matches(/^[0-9]{7,15}$/, "Enter a valid phone number")
            .required("Phone number is required"),
        password: Yup.string()
            .min(6, "Password must be at least 6 characters")
            .required("Password is required"),
        confirmPassword: Yup.string()
            .oneOf([Yup.ref("password"), null], "Passwords must match")
            .required("Confirm password is required"),
        citizenship:
            role === "farmer"
                ? Yup.string().required("Citizenship document is required")
                : Yup.string().nullable(),
    });

// ---------- Password strength helper ----------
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

    const width = `${Math.max(score * 20, 10)}%`;

    return { label, barClass, textClass, width };
};

export default function Register() {
    const navigate = useNavigate();
    const [role, setRole] = useState("customer"); // "customer" | "farmer"
    const [citizenshipFile, setCitizenshipFile] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { user, isAuthenticated, loading, logout } = useContext(AuthContext);
    const { mutate: registerUser, isLoading } = useRegisterUserTan();

    const formik = useFormik({
        initialValues: {
            name: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: "",
            citizenship: "",
        },
        validationSchema: getValidationSchema(role),
        enableReinitialize: true,
        onSubmit: (values) => {
            const formData = new FormData();
            formData.append("name", values.name);
            formData.append("email", values.email);
            formData.append("phone", values.phone);
            formData.append("password", values.password);
            formData.append("role", role);
            formData.append("citizenship", role === "farmer" ? values.citizenship : "");

            // Multer field name: upload.single("citizenship_pic")
            if (role === "farmer" && citizenshipFile) {
                formData.append("citizenship_pic", citizenshipFile);
            }

            registerUser(formData, {
                onSuccess: () => {
                    navigate("/login");
                },
            });
        },
    });

    const handleCitizenshipChange = (e) => {
        const file = e.target.files?.[0];
        setCitizenshipFile(file || null);
        formik.setFieldValue("citizenship", file ? file.name : "");
    };

    const activeImage = role === "farmer" ? farmerImg : customerImg;
    const roleLabel = role === "farmer" ? "Farmer Account" : "Customer Account";

    // Helpers for error UI
    const fieldError = (name) =>
        formik.touched[name] && formik.errors[name] ? formik.errors[name] : null;

    const errorClass = (name) =>
        fieldError(name) ? "border-red-400 focus:border-red-500" : "";

    const handleLogoutAndStayOnRegister = () => {
        logout();
        navigate("/register");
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
                    <span>Back To Home</span>
                </button>

                <div className="flex-1 flex flex-col lg:flex-row gap-8 lg:gap-10 items-stretch">
                    {/* LEFT: Why Join card + image */}
                    <div className="flex-1 flex flex-col gap-4 [perspective:1200px]">
                        {/* Image card with 3D hover */}
                        <div className="rounded-3xl overflow-hidden shadow-xl bg-black/10 transform-gpu transition-all duration-500 hover:-translate-y-3 hover:-rotate-1 hover:shadow-2xl">
                            <div className="relative w-full h-full min-h-[220px]">
                                <img
                                    src={activeImage}
                                    alt={role === "farmer" ? "Farmer" : "Customer"}
                                    className="w-full h-full object-cover"
                                />
                                {/* Role pill */}
                                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/90 text-xs font-medium text-[var(--primary)] shadow">
                                    {roleLabel}
                                </div>
                            </div>
                        </div>

                        {/* Why Join card with hover */}
                        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-5 md:p-6 transform-gpu transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
                            <h2 className="text-sm md:text-base font-semibold text-[var(--primary)] mb-3">
                                Why Join KrishiByawastha?
                            </h2>

                            <ul className="space-y-3 text-xs md:text-sm text-gray-700">
                                <li>
                                    <span className="text-[var(--primary)] mr-2">•</span>
                                    <span className="font-semibold">For Farmers</span>
                                    <br />
                                    <span className="ml-4 text-gray-500">
                                        Sell directly to customers and set your own price.
                                    </span>
                                </li>
                                <li>
                                    <span className="text-[var(--primary)] mr-2">•</span>
                                    <span className="font-semibold">For Customers</span>
                                    <br />
                                    <span className="ml-4 text-gray-500">
                                        Get fresh produce straight from verified farms.
                                    </span>
                                </li>
                                <li>
                                    <span className="text-[var(--primary)] mr-2">•</span>
                                    <span className="font-semibold">Fair Pricing</span>
                                    <br />
                                    <span className="ml-4 text-gray-500">
                                        Transparent pricing and bargaining tools.
                                    </span>
                                </li>
                                <li>
                                    <span className="text-[var(--primary)] mr-2">•</span>
                                    <span className="font-semibold">Secured Platform</span>
                                    <br />
                                    <span className="ml-4 text-gray-500">
                                        Government monitored and verified marketplace.
                                    </span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* RIGHT: Card – either "already logged in" or form */}
                    <div className="flex-1 [perspective:1200px]">
                        <div className="bg-white rounded-3xl shadow-xl px-6 py-8 md:px-8 md:py-10 h-full flex flex-col transform-gpu transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:-rotate-1">
                            {/* Logo + heading */}
                            <div className="flex items-center justify-center gap-2 mb-3">
                                <div className="w-9 h-9 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center shadow">
                                    <Leaf className="w-5 h-5" />
                                </div>
                                <span className="text-lg font-semibold">KrishiByawastha</span>
                            </div>

                            {isAuthenticated ? (
                                <>
                                    <div className="text-center mb-6">
                                        <h1 className="text-base md:text-lg font-semibold">
                                            You are already logged in
                                        </h1>
                                        <p className="text-xs md:text-sm text-gray-500 mt-2">
                                            {user?.name
                                                ? `Currently logged in as ${user.name}.`
                                                : "You already have an active account session."}{" "}
                                            To create a new account, please log out first.
                                        </p>
                                    </div>

                                    <div className="flex flex-col items-center gap-4 mt-4">
                                        <button
                                            type="button"
                                            onClick={handleLogoutAndStayOnRegister}
                                            className="btn-outline !px-6 !py-2.5 inline-flex items-center gap-2"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            <span>Logout</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                const roleNow = user?.role;
                                                if (roleNow === "farmer") navigate("/farmer/dashboard");
                                                else if (roleNow === "admin") navigate("/admin/dashboard");
                                                else if (roleNow === "customer") navigate("/customer");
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
                                    <div className="text-center mb-6">
                                        <h1 className="text-base md:text-lg font-semibold">
                                            Create An Account
                                        </h1>
                                        <p className="text-xs md:text-sm text-gray-500">
                                            Join our Agricultural Marketplace
                                        </p>
                                    </div>

                                    {/* Role toggle */}
                                    <div className="flex mb-5 rounded-full border border-gray-200 overflow-hidden text-xs md:text-sm bg-gray-50">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setRole("customer");
                                                formik.setFieldValue("citizenship", "");
                                                setCitizenshipFile(null);
                                            }}
                                            className={`flex-1 flex items-center justify-center gap-2 py-2 transition-all ${role === "customer"
                                                ? "bg-[var(--primary)] text-white shadow-inner"
                                                : "bg-gray-50 text-gray-700"
                                                }`}
                                        >
                                            <User className="w-4 h-4" />
                                            <span>Customer</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setRole("farmer")}
                                            className={`flex-1 flex items-center justify-center gap-2 py-2 border-l border-gray-200 transition-all ${role === "farmer"
                                                ? "bg-[var(--primary)] text-white shadow-inner"
                                                : "bg-gray-50 text-gray-700"
                                                }`}
                                        >
                                            <Leaf className="w-4 h-4" />
                                            <span>Farmer</span>
                                        </button>
                                    </div>

                                    <form
                                        onSubmit={formik.handleSubmit}
                                        className="space-y-4 flex-1"
                                        encType="multipart/form-data"
                                    >
                                        {/* Name */}
                                        <div className="form-group">
                                            <label className="form-label">Full Name</label>
                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                                    <User className="w-4 h-4" />
                                                </span>
                                                <input
                                                    id="name"
                                                    name="name"
                                                    type="text"
                                                    className={`input-base pl-10 ${errorClass("name")}`}
                                                    placeholder="Ram Bahadur"
                                                    value={formik.values.name}
                                                    onChange={formik.handleChange}
                                                    onBlur={formik.handleBlur}
                                                />
                                            </div>
                                            {fieldError("name") && (
                                                <p className="mt-1 text-xs text-red-500">
                                                    {fieldError("name")}
                                                </p>
                                            )}
                                        </div>

                                        {/* Email */}
                                        <div className="form-group">
                                            <label className="form-label">Email</label>
                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                                    <Mail className="w-4 h-4" />
                                                </span>
                                                <input
                                                    id="email"
                                                    name="email"
                                                    type="email"
                                                    className={`input-base pl-10 ${errorClass("email")}`}
                                                    placeholder="customer@gmail.com"
                                                    value={formik.values.email}
                                                    onChange={formik.handleChange}
                                                    onBlur={formik.handleBlur}
                                                />
                                            </div>
                                            {fieldError("email") && (
                                                <p className="mt-1 text-xs text-red-500">
                                                    {fieldError("email")}
                                                </p>
                                            )}
                                        </div>

                                        {/* Phone */}
                                        <div className="form-group">
                                            <label className="form-label">Phone Number</label>
                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                                    <Phone className="w-4 h-4" />
                                                </span>
                                                <input
                                                    id="phone"
                                                    name="phone"
                                                    type="tel"
                                                    className={`input-base pl-10 ${errorClass("phone")}`}
                                                    placeholder="9810******"
                                                    value={formik.values.phone}
                                                    onChange={formik.handleChange}
                                                    onBlur={formik.handleBlur}
                                                />
                                            </div>
                                            {fieldError("phone") && (
                                                <p className="mt-1 text-xs text-red-500">
                                                    {fieldError("phone")}
                                                </p>
                                            )}
                                        </div>

                                        {/* Password */}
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
                                                    className={`input-base pl-10 pr-10 ${errorClass("password")}`}
                                                    placeholder="Enter Your Password"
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
                                                        <span className="text-gray-500">Password strength</span>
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

                                        {/* Confirm Password */}
                                        <div className="form-group">
                                            <label className="form-label">Confirm Password</label>
                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                                    <Lock className="w-4 h-4" />
                                                </span>
                                                <input
                                                    id="confirmPassword"
                                                    name="confirmPassword"
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    className={`input-base pl-10 pr-10 ${errorClass(
                                                        "confirmPassword"
                                                    )}`}
                                                    placeholder="Enter Your Password"
                                                    value={formik.values.confirmPassword}
                                                    onChange={formik.handleChange}
                                                    onBlur={formik.handleBlur}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowConfirmPassword((prev) => !prev)
                                                    }
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                                >
                                                    {showConfirmPassword ? (
                                                        <EyeOff className="w-4 h-4" />
                                                    ) : (
                                                        <Eye className="w-4 h-4" />
                                                    )}
                                                </button>
                                            </div>
                                            {fieldError("confirmPassword") && (
                                                <p className="mt-1 text-xs text-red-500">
                                                    {fieldError("confirmPassword")}
                                                </p>
                                            )}
                                        </div>

                                        {/* Citizenship upload – only for Farmer */}
                                        {role === "farmer" && (
                                            <div className="form-group">
                                                <label className="form-label">
                                                    Citizenship Document (Farmer verification)
                                                </label>
                                                <label
                                                    className={`flex items-center gap-3 cursor-pointer border border-dashed border-emerald-300 rounded-xl px-4 py-3 bg-emerald-50/40 hover:bg-emerald-50 transition-colors transform-gpu hover:-translate-y-1 hover:shadow-md ${errorClass(
                                                        "citizenship"
                                                    )}`}
                                                >
                                                    <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                                                        <IdCard className="w-5 h-5 text-[var(--primary)]" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-xs md:text-sm font-medium text-gray-700">
                                                            {citizenshipFile
                                                                ? citizenshipFile.name
                                                                : "Upload scanned citizenship (PDF/JPG/PNG)"}
                                                        </p>
                                                        <p className="text-[11px] text-gray-500">
                                                            Max size 5 MB • Used only for verification.
                                                        </p>
                                                    </div>
                                                    <span className="text-xs font-semibold text-[var(--primary)]">
                                                        Browse
                                                    </span>
                                                    <input
                                                        type="file"
                                                        accept=".pdf,image/*"
                                                        className="hidden"
                                                        onChange={handleCitizenshipChange}
                                                    />
                                                </label>
                                                {fieldError("citizenship") && (
                                                    <p className="mt-1 text-xs text-red-500">
                                                        {fieldError("citizenship")}
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {/* Create account button */}
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className={`btn-primary w-full justify-center mt-2 py-2.5 shadow-lg hover:shadow-[0_18px_40px_rgba(0,174,66,0.35)] transform-gpu hover:-translate-y-1 transition-all ${isLoading ? "opacity-60 cursor-not-allowed" : ""
                                                }`}
                                        >
                                            {isLoading ? "Creating Account..." : "Create Account"}
                                        </button>
                                    </form>

                                    {/* Already have account */}
                                    <div className="pt-5 text-center text-xs md:text-sm text-gray-600">
                                        <span>Already have an account? </span>
                                        <NavLink
                                            to="/login"
                                            className="font-medium text-[var(--primary)] hover:text-[var(--secondary)]"
                                        >
                                            Log In
                                        </NavLink>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
