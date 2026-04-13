// src/pages/Admin/AdminCategories.jsx
import React, { useState, useMemo, useEffect } from "react";
import { Tag, PencilLine, Trash2, Plus } from "lucide-react";
import AddCategoryModal from "../Admin/Modal/AddCategoryModal";
import EditCategoryModal from "../Admin/Modal/EditCategoryModal";

import {
    useAdminCategory,
    useCreateCategory,
    useUpdateCategory,
    useDeleteCategory,
} from "../../hooks/Admin/useCategoryTan";

import ConfirmModal from "../../components/common/ConfirmModal";

export default function AdminCategories() {
    const {
        categories: apiCategories,
        isLoading,
        isError,
    } = useAdminCategory();

    const { mutate: createCategory, isLoading: isCreating } = useCreateCategory();
    const { mutate: updateCategory, isLoading: isUpdating } = useUpdateCategory();
    const { mutate: deleteCategory, isLoading: isDeleting } = useDeleteCategory();

    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    // 🔁 always an array
    const categories = useMemo(() => apiCategories || [], [apiCategories]);

    // 🔢 Pagination
    const PAGE_SIZE = 6;
    const [currentPage, setCurrentPage] = useState(1);
    const totalPages = Math.max(1, Math.ceil(categories.length / PAGE_SIZE));

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedCategories = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        const end = start + PAGE_SIZE;
        return categories.slice(start, end);
    }, [categories, currentPage]);

    // ➕ Add (from modal)
    const handleCreateCategory = (payloadFromModal) => {
        const { meta, ...rest } = payloadFromModal;
        const apiPayload = {
            ...rest,
            nutritionTags: meta?.nutritionTags || [],
        };

        createCategory(apiPayload, {
            onSuccess: () => {
                setShowAddModal(false);
                setCurrentPage(1); // go to first page so new tag is visible
            },
        });
    };

    // ✏️ Open edit modal
    const handleOpenEdit = (cat) => {
        setEditingCategory(cat);
        setShowEditModal(true);
    };

    // ✏️ Save edit
    const handleUpdateCategory = (payloadFromModal) => {
        const { id, meta, ...rest } = payloadFromModal;
        const apiData = {
            ...rest,
            nutritionTags: meta?.nutritionTags || [],
        };

        updateCategory(
            { id, data: apiData },
            {
                onSuccess: () => {
                    setShowEditModal(false);
                    setEditingCategory(null);
                },
            }
        );
    };

    // 🗑 Delete – we now use a global confirmation modal
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [categoryToDelete, setCategoryToDelete] = useState(null);

    const handleRequestDeleteCategory = (cat) => {
        setCategoryToDelete(cat);
        setShowConfirmModal(true);
    };

    const handleConfirmDelete = () => {
        if (!categoryToDelete?._id) return;

        deleteCategory(categoryToDelete._id, {
            onSuccess: () => {
                setShowConfirmModal(false);
                setCategoryToDelete(null);
            },
            onError: () => {
                // error toast already handled in hook, just close or keep open as you like
                setShowConfirmModal(false);
                setCategoryToDelete(null);
            },
        });
    };

    const handleCancelDelete = () => {
        setShowConfirmModal(false);
        setCategoryToDelete(null);
    };

    if (isLoading) {
        return (
            <div className="py-10 text-center text-sm text-gray-500">
                Loading categories…
            </div>
        );
    }

    if (isError) {
        return (
            <div className="py-10 text-center text-sm text-red-500">
                Failed to load categories. Please try again.
            </div>
        );
    }

    return (
        <>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
                            Categories &amp; Tags
                        </h1>
                        <p className="text-xs md:text-sm text-gray-500">
                            वर्ग र ट्याग व्यवस्थापन – Manage your system-wide product
                            categories &amp; nutrition tags
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowAddModal(true)}
                        disabled={isCreating}
                        className={`btn-primary !py-2 !px-4 text-sm flex items-center gap-2 ${isCreating ? "opacity-70 cursor-not-allowed" : ""
                            }`}
                    >
                        <Plus className="w-4 h-4" />
                        <span>{isCreating ? "Adding..." : "Add New Tag"}</span>
                    </button>
                </div>

                {/* Cards grid */}
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {paginatedCategories.map((cat) => {
                        const color = cat.color || "#22C55E";
                        const nutritionTags = cat.meta?.nutritionTags || [];

                        return (
                            <div
                                key={cat._id}
                                className="card card-hover rounded-3xl p-5 flex flex-col justify-between"
                            >
                                {/* Top row: icon + title + actions */}
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3">
                                        {/* coloured icon */}
                                        <div
                                            className="w-10 h-10 rounded-2xl flex items-center justify-center"
                                            style={{ backgroundColor: `${color}20` }}
                                        >
                                            <Tag className="w-5 h-5" style={{ color }} />
                                        </div>

                                        <div>
                                            <h3 className="text-sm md:text-base font-semibold text-gray-900">
                                                {cat.name}
                                            </h3>
                                            <p className="text-xs text-gray-500 mt-0.5">{cat.slug}</p>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 text-gray-500">
                                        <button
                                            type="button"
                                            onClick={() => handleOpenEdit(cat)}
                                            className="p-1.5 rounded-md hover:bg-gray-100"
                                            aria-label="Edit category"
                                        >
                                            <PencilLine className="w-4 h-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleRequestDeleteCategory(cat)}
                                            className="p-1.5 rounded-md hover:bg-red-50 text-red-500"
                                            aria-label="Delete category"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Description */}
                                <p className="mt-4 text-sm text-gray-700 min-h-[40px]">
                                    {cat.description || "No description provided."}
                                </p>

                                {/* Bottom nutrition tags – ALL tags */}
                                <div className="mt-5 flex flex-wrap gap-2">
                                    {nutritionTags.length > 0 ? (
                                        nutritionTags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="inline-flex px-3 py-1 rounded-full text-xs font-semibold text-white"
                                                style={{ backgroundColor: color }}
                                            >
                                                {tag}
                                            </span>
                                        ))
                                    ) : (
                                        <span
                                            className="inline-flex px-3 py-1 rounded-full text-xs font-semibold text-white"
                                            style={{ backgroundColor: color }}
                                        >
                                            {cat.name}
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {categories.length === 0 && (
                        <div className="col-span-full text-center text-sm text-gray-500 py-10">
                            No categories created yet. Click{" "}
                            <span className="font-semibold">“Add New Tag”</span> to create one.
                        </div>
                    )}
                </div>

                {/* 🔢 Pagination controls */}
                {categories.length > PAGE_SIZE && (
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <p className="text-xs text-gray-500">
                            Showing{" "}
                            <span className="font-semibold">
                                {(currentPage - 1) * PAGE_SIZE + 1}
                            </span>{" "}
                            –{" "}
                            <span className="font-semibold">
                                {Math.min(currentPage * PAGE_SIZE, categories.length)}
                            </span>{" "}
                            of <span className="font-semibold">{categories.length}</span>{" "}
                            categories
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                            >
                                Prev
                            </button>
                            <span className="text-xs text-gray-500">
                                Page{" "}
                                <span className="font-semibold">
                                    {currentPage} / {totalPages}
                                </span>
                            </span>
                            <button
                                type="button"
                                disabled={currentPage === totalPages}
                                onClick={() =>
                                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                                }
                                className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Add modal */}
            {showAddModal && (
                <AddCategoryModal
                    onClose={() => setShowAddModal(false)}
                    onSubmit={handleCreateCategory}
                />
            )}

            {/* Edit modal */}
            {showEditModal && editingCategory && (
                <EditCategoryModal
                    initialCategory={editingCategory}
                    onClose={() => {
                        setShowEditModal(false);
                        setEditingCategory(null);
                    }}
                    onSubmit={handleUpdateCategory}
                />
            )}

            {/* 🔔 Global confirm modal for delete */}
            {showConfirmModal && categoryToDelete && (
                <ConfirmModal
                    title="Delete Category"
                    message={`Are you sure you want to delete "${categoryToDelete.name}"? This action cannot be undone.`}
                    confirmLabel={isDeleting ? "Deleting..." : "Yes, delete"}
                    cancelLabel="No, cancel"
                    onConfirm={handleConfirmDelete}
                    onCancel={handleCancelDelete}
                    disableConfirm={isDeleting}
                    variant="danger"
                />
            )}
        </>
    );
}
