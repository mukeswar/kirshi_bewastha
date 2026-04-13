import React from "react";
import { X, AlertTriangle } from "lucide-react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

export default function CancelOrderModal({
    title = "Cancel Order",
    subtitle = "Please provide a note for cancellation. This will be saved as order notes.",
    initialNote = "",
    onClose,
    onSubmit, // ({ note }) => Promise|void
    isSubmitting = false,
    confirmLabel = "Cancel Order",
    cancelLabel = "Close",
}) {
    const Schema = Yup.object().shape({
        note: Yup.string().trim().min(5, "Please write at least 5 characters").required("Note is required"),
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            {/* backdrop */}
            <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

            <div className="relative z-10 w-full max-w-md rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-start justify-between px-5 pt-4 pb-2 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center">
                            <AlertTriangle className="w-4 h-4 text-red-600" />
                        </div>
                        <div>
                            <h2 className="text-base md:text-lg font-semibold text-gray-900">{title}</h2>
                            {subtitle ? <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p> : null}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1 rounded-full hover:bg-gray-100 text-gray-500"
                        aria-label="Close"
                        disabled={isSubmitting}
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-5 py-4">
                    <Formik
                        initialValues={{ note: initialNote || "" }}
                        validationSchema={Schema}
                        onSubmit={async (values) => {
                            await onSubmit?.({ note: values.note.trim() });
                        }}
                        enableReinitialize
                    >
                        {({ isValid, dirty }) => (
                            <Form className="space-y-3">
                                <div className="form-group">
                                    <label className="form-label">Cancellation Note</label>
                                    <Field
                                        as="textarea"
                                        name="note"
                                        placeholder="e.g., I want to cancel because..."
                                        className="textarea-base"
                                        disabled={isSubmitting}
                                    />
                                    <p className="mt-1 text-xs text-red-600">
                                        <ErrorMessage name="note" />
                                    </p>
                                </div>

                                <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-70 disabled:cursor-not-allowed"
                                        disabled={isSubmitting}
                                    >
                                        {cancelLabel}
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting || !isValid || !dirty}
                                        className={[
                                            "px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center justify-center",
                                            isSubmitting || !isValid || !dirty ? "opacity-70 cursor-not-allowed" : "",
                                            "bg-red-600 text-white hover:bg-red-700",
                                        ].join(" ")}
                                    >
                                        {isSubmitting ? "Cancelling..." : confirmLabel}
                                    </button>
                                </div>
                            </Form>
                        )}
                    </Formik>
                </div>
            </div>
        </div>
    );
}