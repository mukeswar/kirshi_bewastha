// src/pages/Admin/Modal/EditCropModal.jsx
import React, { useState } from "react";
import { X } from "lucide-react";

const UNIT_OPTIONS = [
    { value: "kg", label: "Kilogram (kg)" },
    { value: "g", label: "Gram (g)" },
    { value: "quintal", label: "Quintal" },
    { value: "ton", label: "Ton" },
    { value: "liter", label: "Liter (L)" },
    { value: "ml", label: "Milliliter (ml)" },
    { value: "piece", label: "Piece" },
    { value: "dozen", label: "Dozen" },
    { value: "bundle", label: "Bundle" },
    { value: "muri", label: "Muri" },
    { value: "pathi", label: "Pathi" },
    { value: "mana", label: "Mana" },
    { value: "dharni", label: "Dharni" },
    { value: "sack", label: "Sack" },
    { value: "bag", label: "Bag" },
    { value: "crate", label: "Crate" },
    { value: "box", label: "Box" },
    { value: "packet", label: "Packet" },
];

export default function EditCropModal({
    initialData,
    onClose,
    onSubmit,
    isSubmitting,
}) {
    const [form, setForm] = useState({
        cropName: initialData?.cropName || "",
        pricePerUnit: initialData?.pricePerUnit ?? "",
        unit: initialData?.unit || "kg",
        region: initialData?.region || "",
        sourceNote: initialData?.sourceNote || "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const payload = {
            id: initialData?._id || initialData?.id, // support both shapes
            cropName: form.cropName.trim(),
            pricePerUnit: Number(form.pricePerUnit),
            unit: form.unit,
            region: form.region.trim() || undefined,
            sourceNote: form.sourceNote.trim() || undefined,
        };

        if (!payload.cropName || !payload.pricePerUnit) return;

        onSubmit?.(payload);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            {/* backdrop click to close */}
            <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

            <div className="relative z-10 w-full max-w-xl rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-start justify-between px-6 pt-5 pb-2 border-b border-gray-100">
                    <div>
                        <h2 className="text-base md:text-lg font-semibold text-gray-900">
                            Update Crop Market Price
                        </h2>
                        <p className="text-xs md:text-sm text-gray-500 mt-1">
                            Modify the current market price details for this crop.
                        </p>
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

                {/* Form */}
                <form onSubmit={handleSubmit} className="px-6 pb-5 pt-4 space-y-4">
                    {/* Crop name + Region */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="form-group">
                            <label className="form-label">
                                Crop Name (English) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="cropName"
                                value={form.cropName}
                                onChange={handleChange}
                                required
                                placeholder="e.g., Rice"
                                className="input-base"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Region (Optional)</label>
                            <input
                                type="text"
                                name="region"
                                value={form.region}
                                onChange={handleChange}
                                placeholder="e.g., National, Kathmandu Valley"
                                className="input-base"
                            />
                        </div>
                    </div>

                    {/* Price + Unit */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="form-group">
                            <label className="form-label">
                                Market Price (NPR) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                name="pricePerUnit"
                                value={form.pricePerUnit}
                                onChange={handleChange}
                                required
                                placeholder="e.g., 120"
                                className="input-base"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Unit</label>
                            <select
                                name="unit"
                                value={form.unit}
                                onChange={handleChange}
                                className="input-base bg-white border-red-300 text-red-700 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                            >
                                {UNIT_OPTIONS.map((u) => (
                                    <option key={u.value} value={u.value}>
                                        {u.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Source Note */}
                    <div className="form-group">
                        <label className="form-label">Source Note (Optional)</label>
                        <textarea
                            name="sourceNote"
                            value={form.sourceNote}
                            onChange={handleChange}
                            placeholder="e.g., Ministry published rate, weekly update"
                            className="textarea-base"
                        />
                    </div>

                    {/* Footer buttons */}
                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`btn-primary !py-2 !px-5 text-sm flex items-center gap-2 ${isSubmitting ? "opacity-70 cursor-not-allowed" : ""
                                }`}
                        >
                            <span>{isSubmitting ? "Saving..." : "Save Changes"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
