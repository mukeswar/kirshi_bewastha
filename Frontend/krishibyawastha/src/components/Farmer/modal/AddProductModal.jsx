// src/components/Farmer/modal/AddProductModal.jsx
import React, { useState, useMemo, useEffect } from "react";
import { X, Upload, Tag as TagIcon, Trash2, Mic, Loader2 } from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useFarmerMarketPrices } from "../../../hooks/Farmer/useFarmerMarket";
import { useFarmerCategory } from "../../../hooks/Farmer/useFarmerCategory";
import { getBackendImageUrl } from "../../../utils/backend_image";
import MobileCameraInput from "../../Mobile/MobileCameraInput";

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
        .typeError("Quantity must be a number")
        .min(0, "Quantity cannot be negative")
        .required("Quantity is required"),
    minOrderQty: Yup.number()
        .typeError("Minimum order quantity must be a number")
        .min(1, "Minimum order must be at least 1")
        .max(
            Yup.ref("quantityAvailable"),
            "Minimum order cannot be higher than available quantity"
        )
        .required("Minimum order quantity is required"),
    price: Yup.number()
        .typeError("Price must be a number")
        .min(0, "Price cannot be negative")
        .required("Price is required"),
    description: Yup.string().required("Description is required"),
});

export default function AddProductModal({ onClose, onSubmit }) {
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [tagInput, setTagInput] = useState("");
    const [lockedTags, setLockedTags] = useState([]); // from category meta.nutritionTags
    const [imageFiles, setImageFiles] = useState([]); // multiple images (max 5)

    // 🔧 Formik setup
    const formik = useFormik({
        initialValues: {
            cropName: "",
            region: "",
            municipality: "",
            categoryId: "", // store _id here
            unit: "kg",
            quantityAvailable: "",
            minOrderQty: "",
            price: "",
            description: "",
            tags: [],
        },
        validationSchema,
        onSubmit: (values) => {
            const selectedCategory =
                categories.find((cat) => cat._id === values.categoryId) || null;

            // if cropName + region matches govEntry, send price as string to backend
            const marketPriceReference = govEntry
                ? String(govEntry.pricePerUnit)
                : undefined; // backend default: "Not Mentioned"

            const payload = {
                cropName: values.cropName,
                region: values.region || undefined,
                municipality: values.municipality || undefined,
                // 🔥 send both: categoryId (for FE) and category (for backend/formData)
                categoryId: values.categoryId, // keep if you need it in frontend
                category: values.categoryId,   // this is what MyProduct.jsx is using
                categorySlug: selectedCategory?.slug || null,
                unit: values.unit,
                quantityAvailable: Number(values.quantityAvailable),
                minOrderQty: Number(values.minOrderQty),
                price: Number(values.price),
                description: values.description,
                tags: values.tags,
                imageFiles, // File[]
                marketPriceReference, // ✅ internal field for backend
            };

            onSubmit?.(payload);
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

    // 🔍 Fetch market prices as farmer types cropName
    const { prices, isLoading: isMarketLoading } = useFarmerMarketPrices({
        cropName: values.cropName,
    });

    // 🔄 Fetch farmer categories (for dropdown)
    const { categories, isLoading: isCatLoading } = useFarmerCategory();

    // 🧠 Unique crop name suggestions from backend prices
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

    // 🧠 Unique regions for selected crop from backend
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

    // 🧠 Government reference entry for chosen crop + region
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

    // When we find a govt entry, auto-fill unit from it (but still editable)
    useEffect(() => {
        if (govEntry?.unit) {
            setFieldValue("unit", govEntry.unit);
        }
    }, [govEntry, setFieldValue]);

    // 👉 Find selected category object by _id
    const selectedCategory = useMemo(
        () => categories.find((cat) => cat._id === values.categoryId) || null,
        [categories, values.categoryId]
    );

    // 🔗 Use meta.nutritionTags from category as locked tags, merge with existing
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

    // TAG handlers
    const handleAddTag = () => {
        const value = tagInput.trim();
        if (!value) return;
        if (values.tags.includes(value)) return;
        setFieldValue("tags", [...values.tags, value]);
        setTagInput("");
    };

    const handleTagKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAddTag();
        }
    };

    const handleRemoveTag = (tag) => {
        if (lockedTags.includes(tag)) return; // cannot remove locked
        setFieldValue(
            "tags",
            values.tags.filter((t) => t !== tag)
        );
    };

    // Multiple image upload (max 5)
    const handleImageChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const combined = [...imageFiles, ...files];
        const limited = combined.slice(0, 5); // max 5
        setImageFiles(limited);
    };

    const handleRemoveImage = (index) => {
        setImageFiles((prev) => prev.filter((_, i) => i !== index));
    };

    // 🎤 Voice to Text & AI Description
    const [isRecording, setIsRecording] = useState(false);
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);

    const handleVoiceRecord = () => {
        if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
            alert("Your browser does not support voice input. Please use Chrome or Edge.");
            return;
        }

        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.lang = "en-US"; // Default to English, but catches partial Nepali too
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setIsRecording(true);
        };

        recognition.onend = () => {
            setIsRecording(false);
        };

        recognition.onresult = async (event) => {
            const transcript = event.results[0][0].transcript;
            console.log("🎤 Recorded:", transcript);

            if (transcript) {
                // Call AI Backend
                setIsGeneratingAI(true);
                try {
                    const apiUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
                    const res = await fetch(`${apiUrl}/api/ai/generate-description`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            text: transcript,
                            cropName: values.cropName,
                        }),
                    });

                    const data = await res.json();
                    if (data.success) {
                        setFieldValue("description", data.data);
                    } else {
                        alert("AI Generation Failed: " + data.message);
                    }
                } catch (err) {
                    console.error("AI Error", err);
                    alert("Failed to connect to AI server.");
                } finally {
                    setIsGeneratingAI(false);
                }
            }
        };

        recognition.onerror = (event) => {
            console.error("Speech Error", event.error);
            setIsRecording(false);
            alert("Voice recording error: " + event.error);
        };

        recognition.start();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3">
            {/* click outside to close */}
            <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

            {/* Scrollable card */}
            <div className="relative max-w-3xl w-full max-h-[90vh]">
                <div className="relative bg-white rounded-3xl shadow-2xl p-5 md:p-7 overflow-y-auto max-h-[90vh]">
                    {/* Close button */}
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100"
                    >
                        <X className="w-4 h-4 text-gray-600" />
                    </button>

                    {/* Title */}
                    <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-1 pr-8">
                        Add New Product / नयाँ उत्पादन थप्नुहोस्
                    </h2>

                    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                        {/* Crop Name + suggestions */}
                        <div className="form-group relative">
                            <label className="form-label">
                                Crop Name / बालीको नाम <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="cropName"
                                placeholder="Type crop name (e.g. Rice, Wheat)"
                                className="input-base bg-gray-100"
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
                                required
                            />
                            {touched.cropName && errors.cropName && (
                                <p className="mt-1 text-xs text-red-500">{errors.cropName}</p>
                            )}

                            {/* Suggestions dropdown */}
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

                        {/* Region + Municipality */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="form-group">
                                <label className="form-label">
                                    Region{" "}
                                    <span className="text-gray-400 text-[11px]">(for reference)</span>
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
                                        placeholder="e.g. National, Province 3, Kathmandu"
                                        className="input-base bg-gray-100"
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
                                    placeholder="e.g. Kirtipur, Bharatpur, Pokhara"
                                    className="input-base bg-gray-100"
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

                        {/* Category + Unit */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Category dropdown: show slug, store _id */}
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
                                        onBlur={handleBlur}
                                        required
                                    >
                                        <option value="">Select Category (slug)</option>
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
                                            className="input-base bg-gray-100"
                                            placeholder="No categories found – add from admin first"
                                            disabled
                                        />
                                        <p className="text-[11px] text-gray-400 mt-1">
                                            *No categories from server.
                                        </p>
                                    </>
                                )}

                                {touched.categoryId && errors.categoryId && (
                                    <p className="mt-1 text-xs text-red-500">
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
                                    onBlur={handleBlur}
                                >
                                    {UNIT_OPTIONS.map((u) => (
                                        <option key={u.value} value={u.value}>
                                            {u.label}
                                        </option>
                                    ))}
                                </select>
                                {touched.unit && errors.unit && (
                                    <p className="mt-1 text-xs text-red-500">{errors.unit}</p>
                                )}
                            </div>
                        </div>

                        {/* Quantity + MOQ */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="form-group">
                                <label className="form-label">
                                    Quantity Available <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="quantityAvailable"
                                    min="0"
                                    placeholder="e.g. 500"
                                    className="input-base bg-gray-100"
                                    value={values.quantityAvailable}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                />
                                {touched.quantityAvailable && errors.quantityAvailable && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.quantityAvailable}
                                    </p>
                                )}
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    Minimum Order Quantity <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="minOrderQty"
                                    min="0"
                                    placeholder="e.g. 10"
                                    className="input-base bg-gray-100"
                                    value={values.minOrderQty}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                />
                                {touched.minOrderQty && errors.minOrderQty && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.minOrderQty}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Price */}
                        <div className="form-group">
                            <label className="form-label">
                                {govEntry
                                    ? `Your Price (NPR per ${govEntry.unit})`
                                    : "Your Price (NPR per unit)"}
                                {govEntry && (
                                    <span className="text-[11px] text-gray-500 ml-1">
                                        (Gov ref: NPR {govEntry.pricePerUnit}/{govEntry.unit})
                                    </span>
                                )}
                            </label>
                            <input
                                type="number"
                                name="price"
                                min="0"
                                step="0.01"
                                placeholder="Enter Your Desired Price"
                                className="input-base bg-gray-100"
                                value={values.price}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                required
                            />
                            {touched.price && errors.price && (
                                <p className="mt-1 text-xs text-red-500">{errors.price}</p>
                            )}
                        </div>

                        {/* Description */}
                        <div className="form-group">
                            <label className="form-label flex items-center justify-between">
                                <span>
                                    Description / विवरण <span className="text-red-500">*</span>
                                </span>
                                <button
                                    type="button"
                                    onClick={handleVoiceRecord}
                                    disabled={isRecording || isGeneratingAI}
                                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${isRecording
                                        ? "bg-red-100 text-red-600 animate-pulse border border-red-200"
                                        : isGeneratingAI
                                            ? "bg-purple-100 text-purple-600 border border-purple-200"
                                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                        }`}
                                >
                                    {isGeneratingAI ? (
                                        <>
                                            <Loader2 className="w-3 h-3 animate-spin" />
                                            <span>Generating AI...</span>
                                        </>
                                    ) : isRecording ? (
                                        <>
                                            <Mic className="w-3 h-3" />
                                            <span>Listening...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Mic className="w-3 h-3" />
                                            <span>Voice Input (Speak)</span>
                                        </>
                                    )}
                                </button>
                            </label>
                            <textarea
                                name="description"
                                className="textarea-base bg-gray-100 min-h-[120px]"
                                placeholder="Describe your product quality / उत्पादन विवरण (e.g., 'Fresh organic tomatoes from Kavre...')"
                                value={values.description}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                required
                            />
                            {touched.description && errors.description && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        {/* Tags */}
                        <div className="form-group">
                            <label className="form-label">
                                Tags{" "}
                                <span className="text-gray-400 text-[11px]">
                                    (stored as array)
                                </span>
                            </label>
                            <div className="flex flex-wrap gap-2 mb-2 max-h-24 overflow-y-auto pr-1">
                                {values.tags.map((tag) => {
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
                                })}
                                {values.tags.length === 0 && (
                                    <span className="text-[11px] text-gray-400">
                                        No tags added yet.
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

                        {/* Product image upload - multiple */}
                        <div className="form-group">
                            <label className="form-label">
                                Product Images{" "}
                                <span className="text-red-500">*</span>{" "}
                                <span className="text-[11px] text-gray-400">
                                    (up to 5 images)
                                </span>
                            </label>

                            {/* Native Camera Options for Mobile App */}
                            <MobileCameraInput onImageCaptured={(newFiles) => {
                                const combined = [...imageFiles, ...newFiles];
                                const limited = combined.slice(0, 5);
                                setImageFiles(limited);
                            }} />

                            {/* Standard Web Input (Fallback / Desktop) */}
                            <label className="mt-1 flex flex-col items-center justify-center border border-dashed border-gray-300 rounded-2xl px-4 py-6 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer">
                                <Upload className="w-6 h-6 text-gray-400 mb-2" />
                                <p className="text-sm text-gray-700 mb-1">
                                    Click to upload images
                                </p>
                                <p className="text-[11px] text-gray-400">
                                    PNG or JPG (max 5 files)
                                </p>
                                {imageFiles.length > 0 && (
                                    <p className="mt-2 text-xs text-emerald-700 font-medium">
                                        {imageFiles.length} file(s) selected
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

                            {/* Small list of selected images */}
                            {imageFiles.length > 0 && (
                                <div className="mt-3 space-y-1">
                                    {imageFiles.map((file, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center justify-between text-xs bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5"
                                        >
                                            <span className="truncate max-w-[220px]">{file.name}</span>
                                            <button
                                                type="button"
                                                className="ml-2 inline-flex items-center justify-center w-6 h-6 rounded-full hover:bg-red-50"
                                                onClick={() => handleRemoveImage(idx)}
                                            >
                                                <Trash2 className="w-3 h-3 text-red-500" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-5 py-2 rounded-xl border border-gray-300 bg-white text-gray-700 text-sm hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button type="submit" className="btn-primary !px-6 !py-2 text-sm">
                                Submit
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
