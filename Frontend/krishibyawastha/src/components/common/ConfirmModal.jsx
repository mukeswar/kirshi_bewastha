// src/components/common/ConfirmModal.jsx
import React from "react";
import { X, AlertTriangle } from "lucide-react";

export default function ConfirmModal({
    title = "Are you sure?",
    message = "Do you really want to perform this action?",
    confirmLabel = "Yes",
    cancelLabel = "No",
    onConfirm,
    onCancel,
    disableConfirm = false,
    variant = "default", // "default" | "danger"
}) {
    const isDanger = variant === "danger";

    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/40">
            {/* backdrop */}
            <div className="absolute inset-0" onClick={onCancel} aria-hidden="true" />

            <div className="relative z-10 w-full max-w-md rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-start justify-between px-5 pt-4 pb-2 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        {isDanger && (
                            <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center">
                                <AlertTriangle className="w-4 h-4 text-red-600" />
                            </div>
                        )}
                        <h2 className="text-base md:text-lg font-semibold text-gray-900">
                            {title}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="p-1 rounded-full hover:bg-gray-100 text-gray-500"
                        aria-label="Close"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-5 py-4 text-sm text-gray-700">
                    <p>{message}</p>
                </div>

                {/* Footer buttons */}
                <div className="flex justify-end gap-3 px-5 pb-4 pt-2 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                        {cancelLabel}
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={disableConfirm}
                        className={[
                            "px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center justify-center",
                            disableConfirm ? "opacity-70 cursor-not-allowed" : "",
                            isDanger
                                ? "bg-red-600 text-white hover:bg-red-700"
                                : "btn-primary !px-4 !py-2",
                        ].join(" ")}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
