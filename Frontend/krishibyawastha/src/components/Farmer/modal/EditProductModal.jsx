// src/components/Farmer/modal/EditProductModal.jsx
import React, { useState, useMemo, useEffect } from "react";
import { X, Upload, Tag as TagIcon, AlertTriangle } from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";

import {
    useUpdateFarmerProduct,
} from "../../../hooks/Farmer/useFarmerProduct";
import { useFarmerCategory } from "../../../hooks/Farmer/useFarmerCategory";
import { useFarmerMarketPrices } from "../../../hooks/Farmer/useFarmerMarket";
import { getBackendImageUrl } from "../../../utils/backend_image";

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

const validationSchema = Yup.object({
    cropName: Yup.string().required("Crop name is required"),
    categoryId: Yup.string().required("Category is required"),
    unit: Yup.string().required("Unit is required"),
    quantityAvailable: Yup.number()
        .min(0, "Must be >= 0")
        .required("Quantity is required"),
    minOrderQty: Yup.number()
        .min(0, "Must be >= 0")
        .required("Minimum order quantity is required"),
    price: Yup.number()
        .min(0, "Must be >= 0")
        .required("Price is required"),
    description: Yup.string().required("Description is required"),
});

export default function EditProductModal({ product, onClose }) {
    const { mutate: updateProduct, isLoading } = useUpdateFarmerProduct();
    const { categories, isLoading: isCatLoading } = useFarmerCategory();

    const [tags, setTags] = useState(product.tags || []);
    const [tagInput, setTagInput] = useState("");

    const [lockedTags, setLockedTags] = useState([]);

    const [newImages, setNewImages] = useState([]); // File[]
    const [imageError, setImageError] = useState("");

    const existingImages = useMemo(() => {
        if (!product.images || product.images.length === 0) return [];
        return product.images
            .map((p) => (p ? p.replace(/\\/g, "/") : ""))
            .filter(Boolean)
            .map((p) => getBackendImageUrl(p));
    }, [product]);

    const formik = useFormik({
        initialValues: {
            cropName: product.name || "",
            categoryId: product.category?._id || product.category || "",
            unit: product.unit || "kg",
            quantityAvailable: product.quantityAvailable || 0,
            minOrderQty: product.minQuantity || 1,
            price: product.pricePerUnit || 0,
            description: product.description || "",
            region: product.location?.district || "",
            municipality: product.location?.municipality || "",
            tags: product.tags || [],
        },
        validationSchema,
        onSubmit: (values) => {
            setImageError("");

            if (newImages.length > 5) {
                setImageError("You can upload a maximum of 5 images.");
                return;
            }

            const formData = new FormData();

            formData.append("name", values.cropName);
            formData.append("description", values.description || "");
            formData.append("unit", values.unit);
            formData.append(
                "quantityAvailable",
                String(values.quantityAvailable || 0)
            );
            formData.append("minQuantity", String(values.minOrderQty || 1));
            formData.append("pricePerUnit", String(values.price || 0));

            if (values.categoryId) {
                formData.append("category", values.categoryId); // category id
            }

            if (values.region) {
                formData.append("location[district]", values.region);
            }
            if (values.municipality) {
                formData.append("location[municipality]", values.municipality);
            }

            values.tags.forEach((tag) => {
                formData.append("tags", tag);
            });

            newImages.forEach((file) => {
                formData.append("images", file);
            });

            // ✅ marketPriceReference internal field
            const marketPriceReference = govEntry
                ? String(govEntry.pricePerUnit)
                : undefined;

            if (marketPriceReference) {
                formData.append("marketPriceReference", marketPriceReference);
            }

            updateProduct(
                { id: product._id, formData },
                {
                    onSuccess: () => {
                        onClose?.();
                    },
                }
            );
        },
    });

    const {
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        handleSubmit,
        setFieldValue,
    } = formik;

    // 🔍 Market prices (same as Add)
    const { prices, isLoading: isMarketLoading } = useFarmerMarketPrices({
        cropName: values.cropName,
    });

    const uniqueCropNames = useMemo(() => {
        const set = new Set();
        prices.forEach((p) => {
            if (p.cropName) set.add(p.cropName);
        });
        return Array.from(set);
    }, [prices]);

    const cropSuggestions = useMemo(() => {
        if (!values.cropName) return uniqueCropNames.slice(0, 8);
        const lower = values.cropName.toLowerCase();
        const filtered = uniqueCropNames.filter((name) =>
            name.toLowerCase().includes(lower)
        );
        return filtered.slice(0, 8);
    }, [uniqueCropNames, values.cropName]);

    const [showSuggestions, setShowSuggestions] = useState(false);

    const regionsForSelectedCrop = useMemo(() => {
        if (!values.cropName) return [];
        const set = new Set();
        const lowerName = values.cropName.trim().toLowerCase();

        prices.forEach((p) => {
            if (
                p.cropName &&
                p.cropName.trim().toLowerCase() === lowerName &&
                p.region
            ) {
                set.add(p.region);
            }
        });

        return Array.from(set);
    }, [prices, values.cropName]);

    const govEntry = useMemo(() => {
        if (!values.cropName || !values.region) return null;

        const lowerName = values.cropName.trim().toLowerCase();
        const lowerRegion = values.region.trim().toLowerCase();

        return (
            prices.find(
                (p) =>
                    p.cropName &&
                    p.cropName.trim().toLowerCase() === lowerName &&
                    (p.region || "").trim().toLowerCase() === lowerRegion
            ) || null
        );
    }, [prices, values.cropName, values.region]);

    useEffect(() => {
        if (govEntry?.unit) {
            setFieldValue("unit", govEntry.unit);
        }
    }, [govEntry, setFieldValue]);

    const selectedCategory = useMemo(
        () => categories.find((cat) => cat._id === values.categoryId) || null,
        [categories, values.categoryId]
    );

    useEffect(() => {
        // Take nutritionTags from selected category or empty array
        const baseTags = selectedCategory?.meta?.nutritionTags || [];

        // These are your locked tags (cannot be removed)
        setLockedTags(baseTags);

        // 🚀 Replace ALL current tags with category tags
        setFieldValue("tags", baseTags);

        // Optional: clear the input when category changes
        setTagInput("");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedCategory]);

    const handleAddTag = () => {
        const value = tagInput.trim();
        if (!value) return;
        if (values.tags.includes(value)) return;
        const newTags = [...values.tags, value];
        setFieldValue("tags", newTags);
        setTags(newTags);
        setTagInput("");
    };

    const handleTagKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAddTag();
        }
    };

    const handleRemoveTag = (tag) => {
        if (lockedTags.includes(tag)) return;
        const newTags = values.tags.filter((t) => t !== tag);
        setFieldValue("tags", newTags);
        setTags(newTags);
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length > 5) {
            setImageError("You can upload a maximum of 5 images.");
            setNewImages(files.slice(0, 5));
            return;
        }
        setImageError("");
        setNewImages(files);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3">
            <div
                className="absolute inset-0"
                onClick={onClose}
                aria-hidden="true"
            />
            <div className="relative max-w-3xl w-full max-h-[92vh]">
                <div className="relative bg-white rounded-3xl shadow-2xl p-5 md:p-7 overflow-y-auto max-h-[92vh]">
                    {/* Close */}
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100"
                    >
                        <X className="w-4 h-4 text-gray-600" />
                    </button>

                    <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-1 pr-8">
                        Update Product Details
                    </h2>
                    <p className="text-xs text-gray-500 mb-3">
                        Any changes will be sent for admin re-approval.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                        {/* Crop name + suggestions */}
                        <div className="form-group relative">
                            <label className="form-label">
                                Crop Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="cropName"
                                className="input-base bg-gray-100"
                                placeholder="e.g. Tomato"
                                value={values.cropName}
                                onChange={(e) => {
                                    handleChange(e);
                                    setFieldValue("region", "");
                                    setShowSuggestions(true);
                                }}
                                onBlur={handleBlur}
                                onFocus={() => {
                                    if (cropSuggestions.length > 0) {
                                        setShowSuggestions(true);
                                    }
                                }}
                            />
                            {touched.cropName && errors.cropName && (
                                <p className="text-[11px] text-red-500 mt-1">
                                    {errors.cropName}
                                </p>
                            )}

                            {showSuggestions &&
                                cropSuggestions.length > 0 &&
                                values.cropName && (
                                    <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-52 overflow-auto text-sm">
                                        {isMarketLoading && (
                                            <div className="px-3 py-2 text-xs text-gray-400">
                                                Loading suggestions…
                                            </div>
                                        )}
                                        {cropSuggestions.map((name) => (
                                            <button
                                                type="button"
                                                key={name}
                                                onClick={() => {
                                                    setFieldValue("cropName", name);
                                                    setFieldValue("region", "");
                                                    setShowSuggestions(false);
                                                }}
                                                className="w-full text-left px-3 py-2 hover:bg-gray-50"
                                            >
                                                {name}
                                            </button>
                                        ))}
                                    </div>
                                )}
                        </div>

                        {/* Region + municipality */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="form-group">
                                <label className="form-label">
                                    Region{" "}
                                    <span className="text-gray-400 text-[11px]">
                                        (for reference)
                                    </span>
                                </label>

                                {regionsForSelectedCrop.length > 0 ? (
                                    <select
                                        name="region"
                                        className="input-base bg-gray-100"
                                        value={values.region}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Region</option>
                                        {regionsForSelectedCrop.map((r) => (
                                            <option key={r} value={r}>
                                                {r}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        type="text"
                                        name="region"
                                        className="input-base bg-gray-100"
                                        placeholder="e.g. Kathmandu"
                                        value={values.region}
                                        onChange={handleChange}
                                    />
                                )}
                            </div>
                            <div className="form-group">
                                <label className="form-label">Municipality</label>
                                <input
                                    type="text"
                                    name="municipality"
                                    className="input-base bg-gray-100"
                                    placeholder="e.g. Kirtipur"
                                    value={values.municipality}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        {/* Gov reference banner */}
                        {govEntry && (
                            <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-2 text-xs text-amber-800">
                                <span className="font-semibold">Government reference price:</span>{" "}
                                NPR {govEntry.pricePerUnit}/{govEntry.unit}{" "}
                                {govEntry.region && <span>({govEntry.region})</span>}
                            </div>
                        )}

                        {/* Category + unit */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="form-group">
                                <label className="form-label">
                                    Category <span className="text-red-500">*</span>
                                </label>
                                {isCatLoading ? (
                                    <select className="input-base bg-gray-100" disabled>
                                        <option>Loading categories…</option>
                                    </select>
                                ) : categories.length > 0 ? (
                                    <select
                                        name="categoryId"
                                        className="input-base bg-gray-100"
                                        value={values.categoryId}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select category</option>
                                        {categories.map((cat) => (
                                            <option key={cat._id} value={cat._id}>
                                                {cat.slug}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <>
                                        <input
                                            type="text"
                                            name="categoryId"
                                            className="input-base bg-gray-100"
                                            placeholder="Type category id"
                                            value={values.categoryId}
                                            onChange={handleChange}
                                        />
                                        <p className="text-[11px] text-gray-400 mt-1">
                                            *No categories from server; using manual input.
                                        </p>
                                    </>
                                )}
                                {touched.categoryId && errors.categoryId && (
                                    <p className="text-[11px] text-red-500 mt-1">
                                        {errors.categoryId}
                                    </p>
                                )}
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    Unit{" "}
                                    {govEntry && (
                                        <span className="text-[11px] text-amber-600">
                                            (pre-filled from gov price, but editable)
                                        </span>
                                    )}
                                </label>
                                <select
                                    name="unit"
                                    className="input-base bg-gray-100"
                                    value={values.unit}
                                    onChange={handleChange}
                                >
                                    {UNIT_OPTIONS.map((u) => (
                                        <option key={u.value} value={u.value}>
                                            {u.label}
                                        </option>
                                    ))}
                                </select>
                                {touched.unit && errors.unit && (
                                    <p className="text-[11px] text-red-500 mt-1">
                                        {errors.unit}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* quantity + min order */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="form-group">
                                <label className="form-label">
                                    Quantity Available <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="quantityAvailable"
                                    min="0"
                                    className="input-base bg-gray-100"
                                    value={values.quantityAvailable}
                                    onChange={handleChange}
                                />
                                {touched.quantityAvailable &&
                                    errors.quantityAvailable && (
                                        <p className="text-[11px] text-red-500 mt-1">
                                            {errors.quantityAvailable}
                                        </p>
                                    )}
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    Minimum Order Quantity{" "}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="minOrderQty"
                                    min="0"
                                    className="input-base bg-gray-100"
                                    value={values.minOrderQty}
                                    onChange={handleChange}
                                />
                                {touched.minOrderQty && errors.minOrderQty && (
                                    <p className="text-[11px] text-red-500 mt-1">
                                        {errors.minOrderQty}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* price */}
                        <div className="form-group">
                            <label className="form-label">
                                {govEntry
                                    ? `Price (NPR per ${govEntry.unit})`
                                    : "Price (NPR per unit)"}{" "}
                            </label>
                            <input
                                type="number"
                                name="price"
                                min="0"
                                step="0.01"
                                className="input-base bg-gray-100"
                                value={values.price}
                                onChange={handleChange}
                            />
                            {touched.price && errors.price && (
                                <p className="text-[11px] text-red-500 mt-1">
                                    {errors.price}
                                </p>
                            )}
                        </div>

                        {/* description */}
                        <div className="form-group">
                            <label className="form-label">
                                Description <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="description"
                                className="textarea-base bg-gray-100"
                                rows={3}
                                value={values.description}
                                onChange={handleChange}
                            />
                            {touched.description && errors.description && (
                                <p className="text-[11px] text-red-500 mt-1">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        {/* tags */}
                        <div className="form-group">
                            <label className="form-label">
                                Tags{" "}
                                <span className="text-gray-400 text-[11px]">
                                    (stored as array)
                                </span>
                            </label>
                            <div className="flex flex-wrap gap-2 mb-2 max-h-24 overflow-y-auto pr-1">
                                {values.tags.length > 0 ? (
                                    values.tags.map((tag) => {
                                        const isLocked = lockedTags.includes(tag);
                                        return (
                                            <span
                                                key={tag}
                                                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs border ${isLocked
                                                    ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                                                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                    }`}
                                            >
                                                <TagIcon className="w-3 h-3" />
                                                {tag}
                                                {!isLocked && (
                                                    <button
                                                        type="button"
                                                        className="ml-1 text-[10px] text-emerald-700 hover:text-red-500"
                                                        onClick={() => handleRemoveTag(tag)}
                                                    >
                                                        ×
                                                    </button>
                                                )}
                                            </span>
                                        );
                                    })
                                ) : (
                                    <span className="text-[11px] text-gray-400">
                                        No tags yet.
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    className="input-base bg-gray-100 flex-1"
                                    placeholder="Type a tag and press Enter or +"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={handleTagKeyDown}
                                />
                                <button
                                    type="button"
                                    onClick={handleAddTag}
                                    className="btn-outline !px-3 !py-2 text-xs"
                                >
                                    + Add
                                </button>
                            </div>
                        </div>

                        {/* ⚠️ Image replacement warning */}
                        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-800 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <div>
                                <span className="font-semibold">Important:</span>{" "}
                                Updating images will replace all existing product images. If you
                                save this form without any images, this product will be saved
                                with <span className="font-semibold">no images</span>.
                            </div>
                        </div>

                        {/* existing images preview */}
                        {existingImages.length > 0 && (
                            <div className="form-group">
                                <label className="form-label">Existing Images</label>
                                <div className="flex flex-wrap gap-2">
                                    {existingImages.map((src, idx) => (
                                        <div
                                            key={idx}
                                            className="w-16 h-16 rounded-xl overflow-hidden border border-gray-200 bg-gray-50"
                                        >
                                            <img
                                                src={src}
                                                alt={`existing-${idx}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>
                                <p className="text-[11px] text-gray-400 mt-1">
                                    These images will be replaced if you upload new ones and save.
                                </p>
                            </div>
                        )}

                        {/* new images upload */}
                        <div className="form-group">
                            <label className="form-label">
                                Upload New Images (optional)
                            </label>
                            <label className="mt-1 flex flex-col items-center justify-center border border-dashed border-gray-300 rounded-2xl px-4 py-6 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer">
                                <Upload className="w-6 h-6 text-gray-400 mb-2" />
                                <p className="text-sm text-gray-700 mb-1">
                                    Click to upload images
                                </p>
                                <p className="text-[11px] text-gray-400">
                                    JPG, PNG (max 5 images)
                                </p>
                                {newImages.length > 0 && (
                                    <p className="mt-2 text-xs text-emerald-700 font-medium">
                                        Selected: {newImages.length} file(s)
                                    </p>
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    className="hidden"
                                    onChange={handleImageChange}
                                />
                            </label>
                            {imageError && (
                                <p className="text-[11px] text-red-500 mt-1">{imageError}</p>
                            )}
                        </div>

                        {/* actions */}
                        <div className="mt-6 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-5 py-2 rounded-xl border border-gray-300 bg-white text-gray-700 text-sm hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="btn-primary !px-6 !py-2 text-sm disabled:opacity-60"
                            >
                                {isLoading ? "Updating..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
