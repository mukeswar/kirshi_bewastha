// src/pages/Farmer/FarmerProfile.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    ShieldCheck,
    ShieldAlert,
    BadgeCheck,
    Upload,
    Save,
    Sparkles,
} from "lucide-react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import Footer from "../../layouts/Footer";

import ConfirmModal from "../../components/common/ConfirmModal";
import { getBackendImageUrl } from "../../utils/backend_image";
import { useMyProfileQuery } from "../../hooks/useProfileTan";

const cls = (...c) => c.filter(Boolean).join(" ");
const safeText = (v, f = "—") => (v === null || v === undefined || v === "" ? f : v);

const formatDate = (d) => {
    if (!d) return "—";
    try {
        return new Date(d).toISOString().slice(0, 10);
    } catch {
        return "—";
    }
};

// ✅ normalize "/uploads/xx" / "uploads/xx" to proper backend url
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

const ProfileSchema = Yup.object().shape({
    name: Yup.string().trim().max(60, "Too long"),
    username: Yup.string().trim().min(3, "Min 3 chars").max(30, "Max 30 chars"),
    phone: Yup.string().trim().max(20, "Too long"),
    district: Yup.string().trim().max(60, "Too long"),
    municipality: Yup.string().trim().max(60, "Too long"),
});

function InfoRow({ icon: Icon, label, value }) {
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3">
            <Icon className="w-4 h-4 text-gray-400" />
            <div className="min-w-0">
                <p className="text-xs text-gray-500">{label}</p>
                <p className="font-semibold text-gray-900 truncate">{safeText(value)}</p>
            </div>
        </div>
    );
}

export default function FarmerProfile() {
    // ✅ Only fetching hook (as requested)
    const { user, isLoading, isError, refetch } = useMyProfileQuery(true);

    // UI state (static save/verify)
    const [tab, setTab] = useState("profile"); // profile | verification
    const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
    const [confirmVerifyOpen, setConfirmVerifyOpen] = useState(false);
    const [pendingValues, setPendingValues] = useState(null);

    // photo preview (static)
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");

    useEffect(() => {
        if (user?.profilePic) setPreviewUrl(buildUploadImg(user.profilePic));
        else setPreviewUrl("");
    }, [user?.profilePic]);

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
            phone: user?.phone || "",
            district: user?.location?.district || "",
            municipality: user?.location?.municipality || "",
        };
    }, [user]);

    const handleSubmitRequest = (values, actions) => {
        setPendingValues({ values, actions });
        setConfirmSaveOpen(true);
    };

    const handleConfirmSave = async () => {
        // ✅ Static "save" (no mutation). Still feels realistic.
        pendingValues?.actions?.setSubmitting(false);
        setConfirmSaveOpen(false);
        setPendingValues(null);
        await refetch();
    };

    const isVerified = Boolean(user?.isVerified);

    if (isLoading) {
        return (
            <div className="py-10 text-center text-sm text-gray-500">
                Loading profile…
            </div>
        );
    }

    if (isError) {
        return (
            <div className="py-10 text-center text-sm text-red-500">
                Failed to load profile. Please try again.
            </div>
        );
    }

    return (
        <>
        <div className="space-y-6">
            {/* Title like your reference (no back button) */}
            <header>
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
                    Farmer Profile
                </h1>
                <p className="mt-1 text-sm md:text-base text-gray-500">
                    किसान प्रोफाइल – Manage your details and verification
                </p>
            </header>

            {/* Tabs card (same vibe as your filter card) */}
            <div className="card px-4 py-3 md:px-5 md:py-3.5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setTab("profile")}
                        className={cls(
                            "px-3 py-1.5 text-xs md:text-sm rounded-lg border transition-all",
                            tab === "profile"
                                ? "border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50"
                                : "border-gray-200 text-gray-700 bg-white hover:bg-gray-50"
                        )}
                    >
                        Profile
                    </button>

                    <button
                        type="button"
                        onClick={() => setTab("verification")}
                        className={cls(
                            "px-3 py-1.5 text-xs md:text-sm rounded-lg border transition-all",
                            tab === "verification"
                                ? "border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50"
                                : "border-gray-200 text-gray-700 bg-white hover:bg-gray-50"
                        )}
                    >
                        Verification
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <span
                        className={cls(
                            "badge-soft border inline-flex items-center gap-2",
                            isVerified
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-gray-200 bg-gray-50 text-gray-700"
                        )}
                    >
                        {isVerified ? <BadgeCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                        {isVerified ? "Verified Farmer" : "Not Verified"}
                    </span>

                    <span className="hidden sm:inline-flex text-xs text-gray-500">
                        Joined: <span className="ml-1 font-semibold text-gray-700">{formatDate(user?.createdAt)}</span>
                    </span>
                </div>
            </div>

            {/* Confirm save modal */}
            {confirmSaveOpen && (
                <ConfirmModal
                    title="Save profile changes?"
                    message="Are you sure you want to update your profile information?"
                    confirmLabel="Yes, Save"
                    cancelLabel="Cancel"
                    disableConfirm={false}
                    onCancel={() => {
                        setConfirmSaveOpen(false);
                        setPendingValues(null);
                        pendingValues?.actions?.setSubmitting(false);
                    }}
                    onConfirm={handleConfirmSave}
                />
            )}

            {/* Confirm verification modal */}
            {confirmVerifyOpen && (
                <ConfirmModal
                    title="Apply for verification?"
                    message="We will review your farmer details. Continue?"
                    confirmLabel="Yes, Apply"
                    cancelLabel="Cancel"
                    disableConfirm={false}
                    onCancel={() => setConfirmVerifyOpen(false)}
                    onConfirm={() => setConfirmVerifyOpen(false)} // static
                />
            )}

            {/* CONTENT */}
            {tab === "profile" ? (
                <div className="grid gap-6 lg:grid-cols-[minmax(0,2.2fr)_minmax(300px,1fr)]">
                    {/* Form card */}
                    <div className="card p-5 md:p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-sm font-semibold text-gray-900">Update Profile</p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Edit your public info (static save UI for now).
                                </p>
                            </div>

                            <span className="badge-soft border border-gray-200 bg-gray-50 text-gray-700 inline-flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                {formatDate(user?.createdAt)}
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
                                                        e.currentTarget.style.display = "none";
                                                    }}
                                                />
                                            ) : (
                                                <User className="w-7 h-7 text-gray-400" />
                                            )}
                                        </div>

                                        <div className="flex-1">
                                            <p className="text-xs font-semibold text-gray-700">Profile picture</p>
                                            <p className="text-[11px] text-gray-500 mt-0.5">
                                                Upload a clear photo (jpg/png). (Static)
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
                                            <Field name="name" className="input-base" placeholder="Your name" />
                                            {touched.name && errors.name ? (
                                                <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                                            ) : null}
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Username</label>
                                            <Field name="username" className="input-base" placeholder="Username" />
                                            {touched.username && errors.username ? (
                                                <p className="mt-1 text-xs text-red-600">{errors.username}</p>
                                            ) : null}
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Phone</label>
                                            <Field name="phone" className="input-base" placeholder="98XXXXXXXX" />
                                            {touched.phone && errors.phone ? (
                                                <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                                            ) : null}
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">District</label>
                                            <Field name="district" className="input-base" placeholder="जिल्ला (District)" />
                                            {touched.district && errors.district ? (
                                                <p className="mt-1 text-xs text-red-600">{errors.district}</p>
                                            ) : null}
                                        </div>

                                        <div className="form-group md:col-span-2">
                                            <label className="form-label">Municipality</label>
                                            <Field
                                                name="municipality"
                                                className="input-base"
                                                placeholder="नगरपालिका (Municipality)"
                                            />
                                            {touched.municipality && errors.municipality ? (
                                                <p className="mt-1 text-xs text-red-600">{errors.municipality}</p>
                                            ) : null}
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
                                                setFieldValue("phone", user?.phone || "");
                                                setFieldValue("district", user?.location?.district || "");
                                                setFieldValue("municipality", user?.location?.municipality || "");
                                                if (user?.profilePic) setPreviewUrl(buildUploadImg(user.profilePic));
                                                else setPreviewUrl("");
                                            }}
                                            disabled={isSubmitting}
                                        >
                                            Reset
                                        </button>

                                        <button
                                            type="submit"
                                            className="btn-primary inline-flex items-center gap-2"
                                            disabled={isSubmitting}
                                        >
                                            <Save className="w-4 h-4" />
                                            {isSubmitting ? "Saving..." : "Save Changes"}
                                        </button>
                                    </div>


                                </Form>
                            )}
                        </Formik>
                    </div>

                    {/* Summary card */}
                    <div className="space-y-6">
                        <div className="card p-5 md:p-6">
                            <p className="text-sm font-semibold text-gray-900">Account Summary</p>
                            <p className="mt-1 text-xs text-gray-500">Fetched from your profile</p>

                            <div className="mt-5 space-y-3 text-sm">
                                <InfoRow icon={User} label="Name" value={user?.name} />
                                <InfoRow icon={Mail} label="Email" value={user?.email} />
                                <InfoRow icon={Phone} label="Phone" value={user?.phone} />
                                <InfoRow icon={User} label="Username" value={user?.username} />
                                <InfoRow
                                    icon={MapPin}
                                    label="Location"
                                    value={
                                        [user?.location?.municipality, user?.location?.district]
                                            .filter(Boolean)
                                            .join(", ") || "—"
                                    }
                                />

                                <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-3">
                                    <div className="flex items-center gap-3">
                                        {isVerified ? (
                                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                        ) : (
                                            <ShieldAlert className="w-4 h-4 text-gray-500" />
                                        )}
                                        <div>
                                            <p className="text-xs text-gray-500">Verification</p>
                                            <p className="text-sm font-semibold text-gray-900">
                                                {isVerified ? "Verified" : "Not verified"}
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={cls(
                                            "badge-soft border",
                                            isVerified
                                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                : "border-gray-200 bg-gray-50 text-gray-700"
                                        )}
                                    >
                                        {isVerified ? "✅" : "⏳"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="card p-5 md:p-6">
                            <p className="text-sm font-semibold text-gray-900">Security Note</p>
                            <p className="mt-2 text-xs text-gray-600 leading-relaxed">
                                Keep your phone & location accurate so customers can reach you easily.
                                Verified farmers build more trust.
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                // VERIFICATION TAB
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
                    <div className="card p-5 md:p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-sm font-semibold text-gray-900">Verification Status</p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Verified farmers get higher trust & better conversion.
                                </p>
                            </div>

                            <span
                                className={cls(
                                    "badge-soft border inline-flex items-center gap-2",
                                    isVerified
                                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                        : "border-gray-200 bg-gray-50 text-gray-700"
                                )}
                            >
                                {isVerified ? <BadgeCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                                {isVerified ? "Verified" : "Not Verified"}
                            </span>
                        </div>

                        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
                            {[
                                {
                                    title: "Identity Check",
                                    desc: "We verify your citizenship/ID document.",
                                    done: isVerified,
                                },
                                {
                                    title: "Farm Ownership",
                                    desc: "Proof of farm or business registration.",
                                    done: isVerified,
                                },
                                {
                                    title: "Contact Proof",
                                    desc: "Phone & address confirmation.",
                                    done: isVerified,
                                },
                            ].map((s) => (
                                <div key={s.title} className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                    <p className="text-xs font-semibold text-gray-700">{s.title}</p>
                                    <p className="mt-1 text-[11px] text-gray-500">{s.desc}</p>
                                    <div className="mt-3">
                                        <span
                                            className={cls(
                                                "badge-soft border",
                                                s.done
                                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                    : "border-gray-200 bg-white text-gray-700"
                                            )}
                                        >
                                            {s.done ? "Completed" : "Pending"}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-xs text-emerald-800">
                            <span className="font-semibold">Note:</span> Verification improves buyer confidence and
                            may boost your sales.
                        </div>

                        <div className="mt-5 flex items-center justify-end gap-2">
                            <button type="button" className="btn-outline" onClick={() => refetch()}>
                                Refresh
                            </button>

                            <button
                                type="button"
                                className="btn-primary inline-flex items-center gap-2"
                                disabled={isVerified}
                                onClick={() => setConfirmVerifyOpen(true)}
                                title={isVerified ? "You are already verified" : "Apply for verification"}
                            >
                                <ShieldCheck className="w-4 h-4" />
                                {isVerified ? "Already Verified" : "Apply for Verification"}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="card p-5 md:p-6">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-gray-900">Need Help?</p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Support can guide you through verification requirements.
                                    </p>
                                </div>
                                <span className="badge-soft border border-emerald-200 bg-emerald-50 text-emerald-700 inline-flex items-center gap-2">
                                    <Sparkles className="w-4 h-4" />
                                    Verified Boost
                                </span>
                            </div>

                            <div className="mt-4 space-y-3 text-xs text-gray-600">
                                <div className="flex items-start gap-3">
                                    <span className="w-7 h-7 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 inline-flex items-center justify-center font-semibold">
                                        1
                                    </span>
                                    <p>Submit verification request (static UI now).</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="w-7 h-7 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 inline-flex items-center justify-center font-semibold">
                                        2
                                    </span>
                                    <p>Admin reviews your documents & contact details.</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="w-7 h-7 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 inline-flex items-center justify-center font-semibold">
                                        3
                                    </span>
                                    <p>Once approved, your profile shows a verified badge.</p>
                                </div>
                            </div>
                        </div>

                        <div className="card p-5 md:p-6">
                            <p className="text-sm font-semibold text-gray-900">Your current details</p>
                            <p className="mt-1 text-xs text-gray-500">Used for verification review</p>

                            <div className="mt-5 space-y-3 text-sm">
                                <InfoRow icon={User} label="Name" value={user?.name} />
                                <InfoRow icon={Mail} label="Email" value={user?.email} />
                                <InfoRow icon={Phone} label="Phone" value={user?.phone} />
                                <InfoRow
                                    icon={MapPin}
                                    label="Location"
                                    value={
                                        [user?.location?.municipality, user?.location?.district]
                                            .filter(Boolean)
                                            .join(", ") || "—"
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <Footer />
        </div>
        </>
    );
}
