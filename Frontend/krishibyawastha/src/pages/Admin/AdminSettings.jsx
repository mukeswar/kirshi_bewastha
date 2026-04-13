import React, { useMemo, useState } from "react";
import {
    User,
    Mail,
    Calendar,
    Shield,
    Lock,
    Settings,
    Save,
    AlertTriangle,
} from "lucide-react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";

import ConfirmModal from "../../components/common/ConfirmModal";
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

const ProfileSchema = Yup.object().shape({
    name: Yup.string().trim().max(60, "Too long"),
});

function TabButton({ active, icon: Icon, label, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cls(
                "px-4 py-2 rounded-lg text-xs md:text-sm border flex items-center gap-2 transition-all",
                active
                    ? "border-emerald-500 text-emerald-700 bg-white"
                    : "border-gray-200 text-gray-700 bg-white hover:bg-gray-50"
            )}
        >
            <Icon className="w-4 h-4" />
            {label}
        </button>
    );
}

export default function AdminSettings() {
    const { user, isLoading, isError, refetch } = useMyProfileQuery(true);

    const [tab, setTab] = useState("profile"); // profile | security | system
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [pendingAction, setPendingAction] = useState(null);

    const initialValues = useMemo(() => {
        return {
            name: user?.name || "",
        };
    }, [user]);

    const handleSubmitRequest = () => {
        setPendingAction("save-profile");
        setConfirmOpen(true);
    };

    const handleConfirm = async () => {
        // 🔒 static for now
        setConfirmOpen(false);
        setPendingAction(null);
        await refetch();
    };

    if (isLoading) {
        return (
            <div className="py-10 text-center text-sm text-gray-500">
                Loading admin settings…
            </div>
        );
    }

    if (isError) {
        return (
            <div className="py-10 text-center text-sm text-red-500">
                Failed to load admin profile.
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Title (same style as Help & Support screenshot) */}
            <header>
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
                    Admin Settings
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    System administration & account configuration
                </p>
            </header>

            {/* Tabs */}
            <div className="card px-4 py-3 md:px-5 md:py-3.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                    <TabButton
                        active={tab === "profile"}
                        icon={User}
                        label="Profile"
                        onClick={() => setTab("profile")}
                    />
                    <TabButton
                        active={tab === "security"}
                        icon={Lock}
                        label="Security"
                        onClick={() => setTab("security")}
                    />
                    <TabButton
                        active={tab === "system"}
                        icon={Settings}
                        label="System"
                        onClick={() => setTab("system")}
                    />
                </div>

                <span className="badge-soft border border-gray-200 bg-gray-50 text-gray-700">
                    Role: <span className="font-semibold ml-1">{safeText(user?.role)}</span>
                </span>
            </div>

            {/* Confirm Modal */}
            {confirmOpen && (
                <ConfirmModal
                    title="Confirm action"
                    message="Are you sure you want to apply this change?"
                    confirmLabel="Yes, Confirm"
                    cancelLabel="Cancel"
                    onCancel={() => {
                        setConfirmOpen(false);
                        setPendingAction(null);
                    }}
                    onConfirm={handleConfirm}
                />
            )}

            {/* CONTENT */}
            {tab === "profile" && (
                <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
                    {/* Profile form */}
                    <div className="card p-5 md:p-6">
                        <p className="text-sm font-semibold text-gray-900">
                            Admin Profile
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            Basic account information (static save UI)
                        </p>

                        <Formik
                            enableReinitialize
                            initialValues={initialValues}
                            validationSchema={ProfileSchema}
                            onSubmit={handleSubmitRequest}
                        >
                            {({ errors, touched }) => (
                                <Form className="mt-6 space-y-4">
                                    <div className="form-group">
                                        <label className="form-label">Full Name</label>
                                        <Field
                                            name="name"
                                            className="input-base"
                                            placeholder="Admin name"
                                        />
                                        {touched.name && errors.name && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-end">
                                        <button
                                            type="submit"
                                            className="btn-primary inline-flex items-center gap-2"
                                        >
                                            <Save className="w-4 h-4" />
                                            Save Changes
                                        </button>
                                    </div>
                                </Form>
                            )}
                        </Formik>
                    </div>

                    {/* Summary */}
                    <div className="card p-5 md:p-6">
                        <p className="text-sm font-semibold text-gray-900">
                            Account Summary
                        </p>

                        <div className="mt-5 space-y-3 text-sm">
                            <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3">
                                <User className="w-4 h-4 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">Name</p>
                                    <p className="font-semibold text-gray-900">
                                        {safeText(user?.name)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3">
                                <Mail className="w-4 h-4 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">Email</p>
                                    <p className="font-semibold text-gray-900">
                                        {safeText(user?.email)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">Joined</p>
                                    <p className="font-semibold text-gray-900">
                                        {formatDate(user?.createdAt)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {tab === "security" && (
                <div className="card p-5 md:p-6 space-y-4">
                    <div className="flex items-start gap-3">
                        <Shield className="w-5 h-5 text-emerald-600" />
                        <div>
                            <p className="text-sm font-semibold text-gray-900">
                                Security Settings
                            </p>
                            <p className="text-xs text-gray-500">
                                High-impact admin actions (static UI)
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm">
                        <p className="font-semibold text-gray-800">
                            Change Admin Password
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            This will sign you out from all active sessions.
                        </p>

                        <button
                            type="button"
                            className="mt-3 btn-outline"
                            onClick={() => {
                                setPendingAction("password");
                                setConfirmOpen(true);
                            }}
                        >
                            Request Password Change
                        </button>
                    </div>
                </div>
            )}

            {tab === "system" && (
                <div className="card p-5 md:p-6 space-y-4">
                    <div className="flex items-start gap-3">
                        <Settings className="w-5 h-5 text-gray-600" />
                        <div>
                            <p className="text-sm font-semibold text-gray-900">
                                System Controls
                            </p>
                            <p className="text-xs text-gray-500">
                                Platform-wide admin actions
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                        <div className="flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 mt-0.5" />
                            <div>
                                <p className="font-semibold">Maintenance Mode</p>
                                <p className="text-xs mt-1">
                                    Temporarily disable user access (static UI).
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="mt-3 px-4 py-2 rounded-lg border border-red-300 bg-white text-red-700 hover:bg-red-100"
                            onClick={() => {
                                setPendingAction("maintenance");
                                setConfirmOpen(true);
                            }}
                        >
                            Enable Maintenance Mode
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
