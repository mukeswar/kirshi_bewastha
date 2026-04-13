// src/components/Admin/Modal/RejectReasonModal.jsx
import React from "react";
import { X } from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";

/**
 * Reusable RejectReasonModal
 *
 * Props:
 * - open: boolean
 * - title?: string
 * - subtitle?: string
 * - placeholder?: string
 * - confirmLabel?: string
 * - cancelLabel?: string
 * - initialReason?: string
 * - isSubmitting?: boolean
 * - minChars?: number (default 5)
 * - onClose: () => void
 * - onSubmit: ({ reason }) => void
 */
export default function RejectReasonModal({
    open,
    title = "Reject Product",
    subtitle = "Provide a reason for rejection.",
    placeholder = "e.g. Incomplete details, wrong category, low quality images…",
    confirmLabel = "Reject",
    cancelLabel = "Cancel",
    initialReason = "",
    isSubmitting = false,
    minChars = 5,
    onClose,
    onSubmit,
}) {
    const formik = useFormik({
        initialValues: { reason: initialReason || "" },
        validationSchema: Yup.object({
            reason: Yup.string()
                .trim()
                .min(minChars, `Reason must be at least ${minChars} characters`)
                .required("Rejection reason is required"),
        }),
        onSubmit: (values) => {
            onSubmit?.({ reason: values.reason.trim() });
        },
        enableReinitialize: true,
    });

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3">
            <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

            <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-start justify-between px-5 pt-4 pb-2 border-b border-gray-100">
                    <div>
                        <h2 className="text-base md:text-lg font-semibold text-gray-900">
                            {title}
                        </h2>
                        {subtitle ? (
                            <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
                        ) : null}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1 rounded-full hover:bg-gray-100 text-gray-500"
                        aria-label="Close"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={formik.handleSubmit} className="px-5 py-4 space-y-3">
                    <div className="form-group">
                        <label className="form-label">Rejection reason</label>
                        <textarea
                            className="textarea-base !min-h-[110px] !bg-white"
                            name="reason"
                            value={formik.values.reason}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            placeholder={placeholder}
                        />
                        {formik.touched.reason && formik.errors.reason ? (
                            <p className="mt-1 text-xs text-red-600">{formik.errors.reason}</p>
                        ) : null}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                        >
                            {cancelLabel}
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={[
                                "px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center justify-center bg-red-600 text-white hover:bg-red-700",
                                isSubmitting ? "opacity-70 cursor-not-allowed" : "",
                            ].join(" ")}
                        >
                            {isSubmitting ? "Submitting..." : confirmLabel}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
