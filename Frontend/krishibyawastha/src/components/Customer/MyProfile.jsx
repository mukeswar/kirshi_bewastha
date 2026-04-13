// src/pages/MyProfile.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    User,
    MapPin,
    Mail,
    Phone,
    Calendar,
    Save,
    Upload,
    Sparkles,
    ArrowLeft,
    Package,
} from "lucide-react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";

import ConfirmModal from "../../components/common/ConfirmModal";
import { getBackendImageUrl } from "../../utils/backend_image";

// hooks you already have
import { useMyProfileQuery } from "../../hooks/useProfileTan";
import { useSuggestedProductsQuery } from "../../hooks/Customer/useSuggestedTan";
import { useUpdateCustomerProfileMutation } from "../../hooks/Customer/useCustomerProfileTan";

const cls = (...c) => c.filter(Boolean).join(" ");
const safeText = (v, f = "—") => (v === null || v === undefined || v === "" ? f : v);

// ✅ Fix: backend stores "/uploads/xxx.jpg" or "uploads/xxx.jpg" in profilePic
// so normalize into "uploads/xxx.jpg" and pass to getBackendImageUrl
const buildUploadImg = (raw) => {
    if (!raw) return "";
    const s = String(raw).trim();
    if (!s) return "";
    if (s.startsWith("http")) return s;

    // normalize slashes
    let p = s.replace(/\\/g, "/");

    // if it starts with "/uploads/" -> remove leading slash
    if (p.startsWith("/")) p = p.slice(1);

    // if it already includes uploads -> ok, else prefix (rare)
    if (!p.startsWith("uploads/")) p = `uploads/${p.replace(/^\/+/, "")}`;

    return getBackendImageUrl(p);
};

const buildProductImg = (raw) => {
    if (!raw) return "";
    const s = String(raw).trim();
    if (!s) return "";
    if (s.startsWith("http")) return s;
    return getBackendImageUrl(s.replace(/\\/g, "/"));
};

const money = (n) => {
    const v = Number(n || 0);
    if (Number.isNaN(v)) return "0";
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

const ProfileSchema = Yup.object().shape({
    name: Yup.string().trim().max(60, "Too long"),
    username: Yup.string().trim().min(3, "Min 3 chars").max(30, "Max 30 chars"),
    password: Yup.string()
        .nullable()
        .test("len", "Password must be at least 6 characters", (v) => {
            if (!v) return true;
            return String(v).length >= 6;
        }),
    district: Yup.string().trim().max(60, "Too long"),
    municipality: Yup.string().trim().max(60, "Too long"),
});

function TabButton({ active, icon: Icon, title, subtitle, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cls(
                "w-full sm:w-auto rounded-2xl border px-4 py-3 text-left transition-all",
                active
                    ? "bg-white border-emerald-200 shadow-sm"
                    : "bg-gray-50 border-gray-200 hover:bg-white"
            )}
        >
            <div className="flex items-start gap-3">
                <span
                    className={cls(
                        "w-10 h-10 rounded-xl inline-flex items-center justify-center border",
                        active
                            ? "bg-emerald-50 border-emerald-200 text-[var(--primary)]"
                            : "bg-white border-gray-200 text-gray-700"
                    )}
                >
                    <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                    <p
                        className={cls(
                            "text-sm font-semibold",
                            active ? "text-gray-900" : "text-gray-800"
                        )}
                    >
                        {title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-gray-500">{subtitle}</p>
                </div>
            </div>
        </button>
    );
}

function SuggestedCard({ item, onOpen }) {
    const img = buildProductImg(item?.images?.[0]);
    const name = safeText(item?.name, "Product");
    const price =
        item?.pricePerUnit != null ? `Rs. ${money(item.pricePerUnit)}` : "Rs. —";
    const unit = safeText(item?.unit, "unit");
    const category = safeText(item?.category?.name || item?.category, "—");

    return (
        <button
            type="button"
            onClick={onOpen}
            className="card card-hover overflow-hidden text-left"
            title="Open product"
        >
            <div className="relative">
                <div
                    className="h-44 w-full bg-gray-100"
                    style={{
                        backgroundImage: img ? `url(${img})` : undefined,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                    }}
                />
                <div className="absolute top-3 left-3">
                    <span className="badge-soft border border-emerald-200 bg-emerald-50 text-emerald-700">
                        Suggested
                    </span>
                </div>
            </div>

            <div className="p-4">
                <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                    {name}
                </p>
                <p className="mt-1 text-xs text-gray-500 line-clamp-1">{category}</p>

                <div className="mt-3 flex items-end justify-between gap-2">
                    <div>
                        <p className="text-xs text-gray-500">Price</p>
                        <p className="text-sm font-semibold text-[var(--primary)]">
                            {price}{" "}
                            <span className="text-xs font-medium text-gray-500">/{unit}</span>
                        </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                        <Package className="w-4 h-4 text-gray-400" />
                        View
                    </span>
                </div>
            </div>
        </button>
    );
}

export default function MyProfile() {
    const navigate = useNavigate();

    const [tab, setTab] = useState("profile"); // "profile" | "suggested"
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [pendingPayload, setPendingPayload] = useState(null); // { formData, actions }
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");

    const { user, isLoading, isError, refetch } = useMyProfileQuery(true);
    const suggestedQ = useSuggestedProductsQuery(tab === "suggested");
    const updateMut = useUpdateCustomerProfileMutation();

    // ✅ server preview
    useEffect(() => {
        if (user?.profilePic) setPreviewUrl(buildUploadImg(user.profilePic));
        else setPreviewUrl("");
    }, [user?.profilePic]);

    // ✅ local preview
    useEffect(() => {
        if (!selectedFile) return;
        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [selectedFile]);

    const initialValues = useMemo(() => {
        return {
            name: user?.name || "",
            username: user?.username || "",
            password: "",
            district: user?.location?.district || "",
            municipality: user?.location?.municipality || "",
        };
    }, [user]);

    const handleSubmitRequest = async (values, actions) => {
        const fd = new FormData();

        if (values.name?.trim()) fd.append("name", values.name.trim());
        if (values.username?.trim()) fd.append("username", values.username.trim());
        if (values.password) fd.append("password", values.password);

        // location nested
        fd.append("location[district]", values.district || "");
        fd.append("location[municipality]", values.municipality || "");

        // ✅ multer field (must match backend)
        if (selectedFile) fd.append("profilePic", selectedFile);

        setPendingPayload({ formData: fd, actions });
        setConfirmOpen(true);
    };

    const handleConfirmUpdate = async () => {
        if (!pendingPayload?.formData) return;

        try {
            await updateMut.mutateAsync(pendingPayload.formData);
            setConfirmOpen(false);
            setPendingPayload(null);
            setSelectedFile(null);
            await refetch();
        } catch {
            // toast handled in hook
        } finally {
            pendingPayload?.actions?.setSubmitting(false);
        }
    };

    const loadingBlock = (
        <div className="card p-10 text-center text-gray-500">Loading profile…</div>
    );

    const errorBlock = (
        <div className="card p-10 text-center text-red-500">
            Failed to load profile.
        </div>
    );

    return (
        <div className="min-h-[calc(100vh-80px)]">
            <div
                className="fixed inset-0 -z-10"
                style={{
                    background:
                        "linear-gradient(180deg, rgba(0,174,66,0.16) 0%, rgba(255,255,255,0.92) 40%, rgba(255,255,255,1) 100%)",
                }}
            />
            <div className="fixed inset-0 -z-10 opacity-[0.55] pointer-events-none">
                <div
                    className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full blur-3xl"
                    style={{ backgroundColor: "rgba(0,174,66,0.16)" }}
                />
                <div
                    className="absolute top-48 -left-40 w-[520px] h-[520px] rounded-full blur-3xl"
                    style={{ backgroundColor: "rgba(0,174,66,0.10)" }}
                />
            </div>

            {confirmOpen && (
                <ConfirmModal
                    title="Update profile?"
                    message="Are you sure you want to save these changes to your profile?"
                    confirmLabel={updateMut.isPending ? "Updating..." : "Yes, Update"}
                    cancelLabel="Cancel"
                    disableConfirm={updateMut.isPending}
                    onCancel={() => {
                        if (updateMut.isPending) return;
                        setConfirmOpen(false);
                        setPendingPayload(null);
                    }}
                    onConfirm={handleConfirmUpdate}
                />
            )}

            <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-6 md:py-8 space-y-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center gap-2 text-sm font-semibold"
                            style={{ color: "var(--primary)" }}
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back</span>
                        </button>

                        <h1 className="mt-3 text-xl md:text-2xl font-semibold text-gray-900">
                            My Profile
                        </h1>
                        <p className="text-xs md:text-sm text-gray-500">
                            आफ्नो प्रोफाइल र सिफारिस गरिएका उत्पादनहरू
                        </p>
                    </div>

                    <div className="hidden sm:flex items-center gap-2">
                        <span className="badge-soft border border-emerald-200 bg-emerald-50 text-emerald-700 inline-flex items-center gap-2">
                            <Sparkles className="w-4 h-4" />
                            Profile Center
                        </span>
                    </div>
                </div>

                {/* Tabs */}
                <div className="card px-4 py-3 md:px-5 md:py-3.5">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <TabButton
                            active={tab === "profile"}
                            icon={User}
                            title="Profile"
                            subtitle="Edit your details & password"
                            onClick={() => setTab("profile")}
                        />
                        <TabButton
                            active={tab === "suggested"}
                            icon={Sparkles}
                            title="Suggested Products"
                            subtitle="Based on your favorites"
                            onClick={() => setTab("suggested")}
                        />
                    </div>
                </div>

                {/* Content */}
                {isLoading && loadingBlock}
                {!isLoading && isError && errorBlock}

                {!isLoading && !isError && tab === "profile" && (
                    <div className="grid gap-6 lg:grid-cols-[minmax(0,2.2fr)_minmax(300px,1fr)]">
                        {/* Form */}
                        <div className="card p-5 md:p-6">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm font-semibold text-gray-900">
                                        Profile Information
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Update your name, username, location and password.
                                    </p>
                                </div>
                                <span className="badge-soft border border-gray-200 bg-gray-50 text-gray-700 inline-flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-gray-400" />
                                    Joined: {formatDate(user?.createdAt)}
                                </span>
                            </div>

                            <Formik
                                enableReinitialize
                                initialValues={initialValues}
                                validationSchema={ProfileSchema}
                                onSubmit={handleSubmitRequest}
                            >
                                {({ errors, touched, isSubmitting, setFieldValue }) => (
                                    <Form className="mt-6 space-y-5">
                                        {/* Photo */}
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-16 rounded-2xl border border-gray-200 bg-white overflow-hidden flex items-center justify-center">
                                                {previewUrl ? (
                                                    <img
                                                        src={previewUrl}
                                                        alt="Profile"
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            // fallback if path is weird
                                                            e.currentTarget.style.display = "none";
                                                        }}
                                                    />
                                                ) : (
                                                    <User className="w-7 h-7 text-gray-400" />
                                                )}
                                            </div>

                                            <div className="flex-1">
                                                <p className="text-xs font-semibold text-gray-700">
                                                    Profile picture
                                                </p>
                                                <p className="text-[11px] text-gray-500 mt-0.5">
                                                    Upload a clear photo (jpg/png). Optional.
                                                </p>

                                                <div className="mt-2 flex items-center gap-2 flex-wrap">
                                                    <label className="btn-outline !px-4 !py-2 cursor-pointer inline-flex items-center gap-2">
                                                        <Upload className="w-4 h-4" />
                                                        <span>Choose file</span>
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={(e) => {
                                                                const f = e.target.files?.[0] || null;
                                                                setSelectedFile(f);
                                                            }}
                                                        />
                                                    </label>

                                                    {selectedFile ? (
                                                        <button
                                                            type="button"
                                                            className="px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm hover:bg-gray-50"
                                                            onClick={() => setSelectedFile(null)}
                                                        >
                                                            Remove
                                                        </button>
                                                    ) : null}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Fields */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="form-group">
                                                <label className="form-label">Full name</label>
                                                <Field
                                                    name="name"
                                                    className="input-base"
                                                    placeholder="Your name"
                                                />
                                                {touched.name && errors.name ? (
                                                    <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                                                ) : null}
                                            </div>

                                            <div className="form-group">
                                                <label className="form-label">Username</label>
                                                <Field
                                                    name="username"
                                                    className="input-base"
                                                    placeholder="Username"
                                                />
                                                {touched.username && errors.username ? (
                                                    <p className="mt-1 text-xs text-red-600">
                                                        {errors.username}
                                                    </p>
                                                ) : null}
                                            </div>

                                            <div className="form-group">
                                                <label className="form-label">District</label>
                                                <Field
                                                    name="district"
                                                    className="input-base"
                                                    placeholder="जिल्ला (District)"
                                                />
                                                {touched.district && errors.district ? (
                                                    <p className="mt-1 text-xs text-red-600">
                                                        {errors.district}
                                                    </p>
                                                ) : null}
                                            </div>

                                            <div className="form-group">
                                                <label className="form-label">Municipality</label>
                                                <Field
                                                    name="municipality"
                                                    className="input-base"
                                                    placeholder="नगरपालिका (Municipality)"
                                                />
                                                {touched.municipality && errors.municipality ? (
                                                    <p className="mt-1 text-xs text-red-600">
                                                        {errors.municipality}
                                                    </p>
                                                ) : null}
                                            </div>

                                            <div className="form-group md:col-span-2">
                                                <label className="form-label">New password (optional)</label>
                                                <Field
                                                    name="password"
                                                    type="password"
                                                    className="input-base"
                                                    placeholder="••••••••"
                                                />
                                                {touched.password && errors.password ? (
                                                    <p className="mt-1 text-xs text-red-600">
                                                        {errors.password}
                                                    </p>
                                                ) : (
                                                    <p className="mt-1 text-[11px] text-gray-500">
                                                        Leave empty if you don’t want to change password.
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                className="btn-outline"
                                                onClick={() => {
                                                    setSelectedFile(null);
                                                    setFieldValue("name", user?.name || "");
                                                    setFieldValue("username", user?.username || "");
                                                    setFieldValue("password", "");
                                                    setFieldValue("district", user?.location?.district || "");
                                                    setFieldValue(
                                                        "municipality",
                                                        user?.location?.municipality || ""
                                                    );
                                                    if (user?.profilePic)
                                                        setPreviewUrl(buildUploadImg(user.profilePic));
                                                    else setPreviewUrl("");
                                                }}
                                                disabled={updateMut.isPending || isSubmitting}
                                            >
                                                Reset
                                            </button>

                                            <button
                                                type="submit"
                                                className="btn-primary inline-flex items-center gap-2"
                                                disabled={updateMut.isPending || isSubmitting}
                                            >
                                                <Save className="w-4 h-4" />
                                                {updateMut.isPending || isSubmitting ? "Saving..." : "Save Changes"}
                                            </button>
                                        </div>

                                        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-xs text-emerald-800">
                                            <span className="font-semibold">टिप:</span> “Save Changes”
                                            क्लिक गर्दा Confirm modal आउँछ।
                                        </div>
                                    </Form>
                                )}
                            </Formik>
                        </div>

                        {/* Summary (no verification) */}
                        <div className="space-y-6">
                            <div className="card p-5 md:p-6">
                                <p className="text-sm font-semibold text-gray-900">Account Summary</p>
                                <p className="mt-1 text-xs text-gray-500">Your current account details</p>

                                <div className="mt-5 space-y-3 text-sm">
                                    <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3">
                                        <User className="w-4 h-4 text-gray-400" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-500">Name</p>
                                            <p className="font-semibold text-gray-900 truncate">
                                                {safeText(user?.name)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3">
                                        <Mail className="w-4 h-4 text-gray-400" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-500">Email</p>
                                            <p className="font-semibold text-gray-900 truncate">
                                                {safeText(user?.email)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3">
                                        <Phone className="w-4 h-4 text-gray-400" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-500">Phone</p>
                                            <p className="font-semibold text-gray-900 truncate">
                                                {safeText(user?.phone)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3">
                                        <MapPin className="w-4 h-4 text-gray-400" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-500">Location</p>
                                            <p className="font-semibold text-gray-900 truncate">
                                                {safeText(user?.location?.municipality, "")}
                                                {user?.location?.municipality && user?.location?.district ? ", " : ""}
                                                {safeText(user?.location?.district, "—")}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="card p-5 md:p-6">
                                <p className="text-sm font-semibold text-gray-900">Security Note</p>
                                <p className="mt-2 text-xs text-gray-600 leading-relaxed">
                                    Use a strong password and avoid sharing your account with others.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {!isLoading && !isError && tab === "suggested" && (
                    <div className="space-y-5">
                        <div className="card px-4 md:px-6 py-4 flex items-start justify-between gap-4">
                            <div>
                                <p className="text-sm font-semibold text-gray-900">Suggested products</p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Recommendations{" "}
                                    <span className="font-semibold text-gray-900">
                                        ({suggestedQ.totalItems || 0})
                                    </span>{" "}
                                    • Source:{" "}
                                    <span className="font-semibold text-gray-900">
                                        {suggestedQ.source === "favorites" ? "Your favorites" : "Latest products"}
                                    </span>
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => suggestedQ.refetch()}
                                className="btn-outline !px-4 !py-2"
                                disabled={suggestedQ.isFetching}
                            >
                                {suggestedQ.isFetching ? "Refreshing..." : "Refresh"}
                            </button>
                        </div>

                        {suggestedQ.isLoading ? (
                            <div className="card p-10 text-center text-gray-500">
                                Loading suggestions…
                            </div>
                        ) : suggestedQ.isError ? (
                            <div className="card p-10 text-center text-red-500">
                                Failed to load suggested products.
                            </div>
                        ) : suggestedQ.products.length === 0 ? (
                            <div className="card p-10 text-center text-gray-500">
                                No suggestions found right now.
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {suggestedQ.products.map((p) => (
                                    <SuggestedCard
                                        key={p._id}
                                        item={p}
                                        onOpen={() => navigate(`/products/${p._id}`)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
