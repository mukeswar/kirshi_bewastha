import React from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { X } from "lucide-react";

const Schema = Yup.object().shape({
    reason: Yup.string()
        .trim()
        .min(5, "Reason must be at least 5 characters")
        .required("Reason is required"),
});

export default function RejectReasonModal({
    title = "Reject Order",
    subtitle = "Please provide a reason for rejecting this order.",
    initialReason = "",
    onClose,
    onSubmit,
    isSubmitting = false,
}) {
    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/40">
            {/* backdrop */}
            <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

            <div className="relative z-10 w-full max-w-md rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-start justify-between px-5 pt-4 pb-2 border-b border-gray-100">
                    <div>
                        <h2 className="text-base md:text-lg font-semibold text-gray-900">
                            {title}
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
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
                <Formik
                    initialValues={{ reason: initialReason || "" }}
                    validationSchema={Schema}
                    onSubmit={(values) => onSubmit(values)}
                >
                    {({ values, errors, touched, handleChange, handleBlur, isValid }) => (
                        <Form>
                            <div className="px-5 py-4">
                                <label className="form-label">Reason</label>
                                <textarea
                                    name="reason"
                                    value={values.reason}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    placeholder="e.g., Stock issue, cannot fulfill on time…"
                                    className="textarea-base"
                                />
                                {touched.reason && errors.reason ? (
                                    <p className="mt-1 text-xs text-red-600">{errors.reason}</p>
                                ) : null}
                            </div>

                            {/* Footer */}
                            <div className="flex justify-end gap-3 px-5 pb-4 pt-2 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSubmitting || !isValid}
                                    className={[
                                        "px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center justify-center",
                                        isSubmitting || !isValid ? "opacity-70 cursor-not-allowed" : "",
                                        "bg-red-600 text-white hover:bg-red-700",
                                    ].join(" ")}
                                >
                                    {isSubmitting ? "Rejecting..." : "Reject"}
                                </button>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    );
}