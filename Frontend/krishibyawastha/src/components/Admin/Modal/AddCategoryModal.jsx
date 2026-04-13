// src/pages/Admin/Modal/AddCategoryModal.jsx
import React from "react";
import { X } from "lucide-react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";

const AddCategorySchema = Yup.object().shape({
    name: Yup.string().trim().required("Category name is required"),
    description: Yup.string().trim(),
    color: Yup.string()
        .matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, "Enter a valid hex color")
        .required("Color is required"),
    nutritionTagsText: Yup.string().trim(),
});

export default function AddCategoryModal({ onClose, onSubmit }) {
    const initialValues = {
        name: "",
        description: "",
        color: "#4CAF50",
        nutritionTagsText: "",
    };

    const handleFormikSubmit = (values, { setSubmitting }) => {
        const nutritionTags = values.nutritionTagsText
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);

        const payload = {
            name: values.name.trim(),
            description: values.description.trim() || undefined,
            color: values.color || "#4CAF50",
            meta: {
                nutritionTags,
            },
        };

        onSubmit?.(payload);
        setSubmitting(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            {/* backdrop */}
            <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

            <div className="relative z-10 w-full max-w-xl rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-start justify-between px-6 pt-5 pb-2 border-b border-gray-100">
                    <div>
                        <h2 className="text-base md:text-lg font-semibold text-gray-900">
                            Add New Category / Tag
                        </h2>
                        <p className="text-xs md:text-sm text-gray-500 mt-1">
                            Define a new category with its color and nutrition tags.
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

                <Formik
                    initialValues={initialValues}
                    validationSchema={AddCategorySchema}
                    onSubmit={handleFormikSubmit}
                >
                    {({ values, errors, touched, handleChange, setFieldValue, isSubmitting }) => (
                        <Form className="px-6 pb-5 pt-4 space-y-4">
                            {/* Name */}
                            <div className="form-group">
                                <label className="form-label">
                                    Category Name <span className="text-red-500">*</span>
                                </label>
                                <Field
                                    as="input"
                                    type="text"
                                    name="name"
                                    placeholder="e.g., Vitamin A-rich"
                                    className="input-base"
                                />
                                {touched.name && errors.name && (
                                    <div className="mt-1 text-xs text-red-500">{errors.name}</div>
                                )}
                            </div>

                            {/* Description */}
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <Field
                                    as="textarea"
                                    name="description"
                                    placeholder="Short description for this category"
                                    className="textarea-base"
                                />
                                {touched.description && errors.description && (
                                    <div className="mt-1 text-xs text-red-500">{errors.description}</div>
                                )}
                            </div>

                            {/* Color + Tags */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="form-group">
                                    <label className="form-label">Color (hex)</label>
                                    <div className="flex items-center gap-2">
                                        {/* color picker */}
                                        <input
                                            type="color"
                                            name="color"
                                            value={values.color}
                                            onChange={(e) => setFieldValue("color", e.target.value)}
                                            className="h-10 w-12 rounded-md border border-gray-200 cursor-pointer"
                                        />
                                        {/* hex text box */}
                                        <input
                                            type="text"
                                            name="color"
                                            value={values.color}
                                            onChange={handleChange}
                                            className="input-base"
                                            placeholder="#4CAF50"
                                        />
                                    </div>
                                    {touched.color && errors.color && (
                                        <div className="mt-1 text-xs text-red-500">{errors.color}</div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        Nutrition Tags (comma separated)
                                    </label>
                                    <Field
                                        as="input"
                                        type="text"
                                        name="nutritionTagsText"
                                        className="input-base"
                                        placeholder="e.g., Vitamin A-rich, Healthy"
                                    />
                                    {touched.nutritionTagsText && errors.nutritionTagsText && (
                                        <div className="mt-1 text-xs text-red-500">
                                            {errors.nutritionTagsText}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Footer */}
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
                                    <span className="text-lg leading-none">+</span>
                                    <span>{isSubmitting ? "Adding..." : "Add Category"}</span>
                                </button>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    );
}
