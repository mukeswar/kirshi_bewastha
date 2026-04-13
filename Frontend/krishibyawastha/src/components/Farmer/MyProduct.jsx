// src/pages/Farmer/MyProduct.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Search, Plus, Eye, Pencil, Trash2, Filter } from "lucide-react";
import Footer from "../../layouts/Footer";
import AddProductModal from "../../components/Farmer/modal/AddProductModal";
import ConfirmModal from "../../components/common/ConfirmModal";

import {
    useFarmerProducts,
    useCreateFarmerProduct,
    useDeleteFarmerProduct,
} from "../../hooks/Farmer/useFarmerProduct";

import { getBackendImageUrl } from "../../utils/backend_image";
import ViewProductModal from "../../components/Farmer/modal/ViewProductModal";
import EditProductModal from "../../components/Farmer/modal/EditProductModal";

export default function MyProduct() {
    // 🔎 search
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    // status filter
    const [statusFilter, setStatusFilter] = useState("");

    // pagination
    const [page, setPage] = useState(1);
    const LIMIT = 10;

    // modal state
    const [showAddModal, setShowAddModal] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);

    // view / edit modals
    const [viewProductId, setViewProductId] = useState(null);
    const [editProduct, setEditProduct] = useState(null);

    // 🔍 explicit search trigger (button / Enter)
    const handleSearch = () => {
        setSearch(searchInput.trim());
        setPage(1);
    };

    const handleSearchKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleSearch();
        }
    };

    // reset page when status filter changes
    useEffect(() => {
        setPage(1);
    }, [statusFilter]);

    // 🔄 fetch products from backend (with search + status)
    const {
        products,
        currentPage,
        totalPages,
        totalItems,
        isLoading,
        isError,
    } = useFarmerProducts({
        page,
        limit: LIMIT,
        search,
        status: statusFilter || undefined,
    });

    // mutations
    const { mutate: createProduct, isLoading: isCreating } =
        useCreateFarmerProduct();
    const { mutate: deleteProduct, isLoading: isDeleting } =
        useDeleteFarmerProduct();

    // status styles (fallback)
    const statusStyles = {
        approved: "bg-emerald-100 text-emerald-700",
        pending: "bg-amber-100 text-amber-700",
        rejected: "bg-red-100 text-red-700",
    };

    const formatStatus = (status) => {
        if (!status) return "";
        return status.charAt(0).toUpperCase() + status.slice(1);
    };

    // 🔍 build unique statuses from products for dropdown
    const availableStatuses = useMemo(() => {
        const set = new Set();
        products.forEach((p) => {
            if (p.status) set.add(p.status);
        });
        return Array.from(set);
    }, [products]);

    const handleAddProduct = () => {
        setShowAddModal(true);
    };

    // ➕ create product -> FormData
    const handleCreateProduct = (payload) => {
        const formData = new FormData();

        formData.append("name", payload.cropName);
        formData.append("description", payload.description || "");
        if (payload.category) formData.append("category", payload.category); // categoryId
        formData.append("unit", payload.unit);
        formData.append(
            "quantityAvailable",
            String(payload.quantityAvailable || 0)
        );
        formData.append("minQuantity", String(payload.minOrderQty || 1));
        formData.append("pricePerUnit", String(payload.price || 0));

        if (payload.region) formData.append("location[district]", payload.region);
        if (payload.municipality)
            formData.append("location[municipality]", payload.municipality);

        (payload.tags || []).forEach((tag) => {
            formData.append("tags", tag);
        });

        (payload.imageFiles || []).forEach((file) => {
            formData.append("images", file);
        });

        // 🔴 Make this super explicit (allow "0" as value too)
        if (payload.marketPriceReference !== undefined && payload.marketPriceReference !== null) {
            formData.append("marketPriceReference", String(payload.marketPriceReference));
        }

        // 🔍 TEMP: Debug log – see exactly what's going to backend
        // Remove after verifying once
        console.log(
            "🚚 Creating product with FormData:",
            Array.from(formData.entries())
        );

        createProduct(formData, {
            onSuccess: () => {
                setShowAddModal(false);
            },
        });
    };
    // 🗑 delete flow
    const handleRequestDelete = (product) => {
        setProductToDelete(product);
        setShowConfirmModal(true);
    };

    const handleConfirmDelete = () => {
        if (!productToDelete?._id) return;
        deleteProduct(productToDelete._id, {
            onSuccess: () => {
                setShowConfirmModal(false);
                setProductToDelete(null);
            },
            onError: () => {
                setShowConfirmModal(false);
                setProductToDelete(null);
            },
        });
    };

    const handleCancelDelete = () => {
        setShowConfirmModal(false);
        setProductToDelete(null);
    };

    // ✏️ edit from table
    const handleEditProduct = (product) => {
        setEditProduct(product);
    };

    // 👁️ view: open modal with id
    const handleViewProduct = (product) => {
        setViewProductId(product._id);
    };

    // ⏳ loading / error states
    if (isLoading) {
        return (
            <div className="py-10 text-center text-sm text-gray-500">
                Loading your products…
            </div>
        );
    }

    if (isError) {
        return (
            <div className="py-10 text-center text-sm text-red-500">
                Failed to load products. Please try again.
            </div>
        );
    }

    return (
        <>
            <div className="space-y-5">
                {/* Top bar: title + Add button */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
                            My Products
                        </h1>
                        <p className="text-xs md:text-sm text-gray-500">
                            मेरो उत्पादनहरू - Manage all your listed products
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleAddProduct}
                        className={`btn-primary !py-2 !px-4 text-sm flex items-center gap-2 ${isCreating ? "opacity-70 cursor-not-allowed" : ""
                            }`}
                        disabled={isCreating}
                    >
                        <Plus className="w-4 h-4" />
                        <span>{isCreating ? "Submitting..." : "Add New Product"}</span>
                    </button>
                </div>

                {/* Search + Status filter card */}
                <div className="card px-4 py-3 md:px-5 md:py-3.5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    {/* Search */}
                    <div className="flex items-center gap-3 flex-1">
                        <Search className="w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search products by name or tag..."
                            className="flex-1 border-none bg-transparent focus:ring-0 focus:outline-none text-sm"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            onKeyDown={handleSearchKeyDown}
                        />
                        <button
                            type="button"
                            onClick={handleSearch}
                            className="px-3 py-1.5 text-xs md:text-sm rounded-lg border border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50"
                        >
                            Search
                        </button>
                    </div>

                    {/* Status filter */}
                    <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-gray-400" />
                        <select
                            className="text-xs md:text-sm rounded-lg border border-gray-200 bg-white px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-400 focus:border-emerald-400"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">All Status</option>
                            {availableStatuses.map((status) => (
                                <option key={status} value={status}>
                                    {formatStatus(status)}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Products table card */}
                <div className="card overflow-hidden">
                    {/* Header row inside card */}
                    <div className="px-4 md:px-6 py-3 border-b border-gray-100 flex items-center justify-between">
                        <p className="text-sm font-semibold text-gray-800">
                            All Products{" "}
                            <span className="font-normal text-gray-500">({totalItems})</span>
                        </p>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="text-xs text-gray-500 border-b border-gray-100">
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Image
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Crop Name
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Category
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Tags
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Price
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Quantity
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Date
                                    </th>
                                    <th className="text-center px-4 md:px-6 py-3 font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {products.map((product, index) => {
                                    // latest image (last in array)
                                    const latestImagePath =
                                        product.images && product.images.length > 0
                                            ? product.images[product.images.length - 1]
                                            : "";

                                    const normalizedPath = latestImagePath
                                        ? latestImagePath.replace(/\\/g, "/")
                                        : "";

                                    const primaryImage = normalizedPath
                                        ? getBackendImageUrl(normalizedPath)
                                        : null;

                                    const tags = product.tags || [];
                                    const status = product.status || "pending";
                                    const statusClass =
                                        statusStyles[status] || "bg-gray-100 text-gray-700";

                                    const priceLabel = product.pricePerUnit
                                        ? `NPR ${product.pricePerUnit}/${product.unit || "unit"}`
                                        : "-";

                                    const quantityLabel = product.quantityAvailable
                                        ? `${product.quantityAvailable} ${product.unit || ""
                                            }`.trim()
                                        : "-";

                                    const dateLabel = product.createdAt
                                        ? new Date(product.createdAt)
                                            .toISOString()
                                            .slice(0, 10)
                                        : "-";

                                    // Category data from populate
                                    const categoryName =
                                        product.category?.slug ||
                                        product.category?.name ||
                                        product.category ||
                                        "-";
                                    const categoryColor =
                                        product.category?.color || "#059669"; // fallback emerald

                                    const categoryStyle = {
                                        borderColor: categoryColor,
                                        color: categoryColor,
                                        backgroundColor: `${categoryColor}15`,
                                    };

                                    const tagStyle = {
                                        borderColor: categoryColor,
                                        color: categoryColor,
                                        backgroundColor: `${categoryColor}10`,
                                    };

                                    return (
                                        <tr
                                            key={product._id}
                                            className={`border-t border-gray-100 ${index % 2 === 1 ? "bg-gray-50/40" : "bg-white"
                                                }`}
                                        >
                                            {/* Image (latest) */}
                                            <td className="px-4 md:px-6 py-3">
                                                <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden flex items-center justify-center">
                                                    {primaryImage ? (
                                                        <img
                                                            src={primaryImage}
                                                            alt={product.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="text-[11px] text-gray-400">
                                                            No Image
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Crop name */}
                                            <td className="px-4 md:px-6 py-3">
                                                <p className="text-sm font-medium text-gray-900">
                                                    {product.name}
                                                </p>
                                            </td>

                                            {/* Category */}
                                            <td className="px-4 md:px-6 py-3">
                                                <span
                                                    className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border"
                                                    style={categoryStyle}
                                                >
                                                    {categoryName}
                                                </span>
                                            </td>

                                            {/* Tags */}
                                            <td className="px-4 md:px-6 py-3">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {tags.length > 0 ? (
                                                        tags.map((tag) => (
                                                            <span
                                                                key={tag}
                                                                className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border"
                                                                style={tagStyle}
                                                            >
                                                                {tag}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-[11px] text-gray-400">
                                                            No tags
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Status */}
                                            <td className="px-4 md:px-6 py-3">
                                                <span className={`badge-soft ${statusClass}`}>
                                                    {formatStatus(status)}
                                                </span>
                                            </td>

                                            {/* Price */}
                                            <td className="px-4 md:px-6 py-3 text-emerald-700 font-semibold">
                                                {priceLabel}
                                            </td>

                                            {/* Quantity */}
                                            <td className="px-4 md:px-6 py-3 text-gray-700">
                                                {quantityLabel}
                                            </td>

                                            {/* Date */}
                                            <td className="px-4 md:px-6 py-3 text-gray-500">
                                                {dateLabel}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-4 md:px-6 py-3">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        className="w-8 h-8 flex items-center justify-center rounded-md border border-gray-200 bg-white hover:bg-gray-50"
                                                        aria-label="View product"
                                                        onClick={() => handleViewProduct(product)}
                                                    >
                                                        <Eye className="w-4 h-4 text-gray-600" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="w-8 h-8 flex items-center justify-center rounded-md border border-gray-200 bg-white hover:bg-gray-50"
                                                        aria-label="Edit product"
                                                        onClick={() => handleEditProduct(product)}
                                                    >
                                                        <Pencil className="w-4 h-4 text-gray-600" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="w-8 h-8 flex items-center justify-center rounded-md border border-red-100 bg-white hover:bg-red-50"
                                                        aria-label="Delete product"
                                                        onClick={() => handleRequestDelete(product)}
                                                        disabled={isDeleting}
                                                    >
                                                        <Trash2 className="w-4 h-4 text-red-500" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}

                                {products.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={9}
                                            className="px-4 md:px-6 py-8 text-center text-sm text-gray-500"
                                        >
                                            No products found. Try a different search term or add a new
                                            product.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination footer */}
                    {totalItems > LIMIT && (
                        <div className="flex items-center justify-between px-4 md:px-6 py-3 border-t border-gray-100 text-xs">
                            <p className="text-gray-500">
                                Showing{" "}
                                <span className="font-semibold">
                                    {totalItems === 0 ? 0 : (currentPage - 1) * LIMIT + 1}
                                </span>{" "}
                                –{" "}
                                <span className="font-semibold">
                                    {Math.min(currentPage * LIMIT, totalItems)}
                                </span>{" "}
                                of <span className="font-semibold">{totalItems}</span> entries
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={currentPage <= 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                >
                                    Prev
                                </button>
                                <span className="text-gray-500">
                                    Page{" "}
                                    <span className="font-semibold">
                                        {currentPage} / {totalPages}
                                    </span>
                                </span>
                                <button
                                    type="button"
                                    disabled={currentPage >= totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Product Modal */}
            {showAddModal && (
                <AddProductModal
                    onClose={() => setShowAddModal(false)}
                    onSubmit={handleCreateProduct}
                />
            )}

            {/* View Product Modal (by id, with gallery) */}
            {viewProductId && (
                <ViewProductModal
                    productId={viewProductId}
                    onClose={() => setViewProductId(null)}
                    onEdit={(prod) => {
                        setViewProductId(null);
                        setEditProduct(prod);
                    }}
                    onDelete={(prod) => {
                        setViewProductId(null);
                        handleRequestDelete(prod);
                    }}
                />
            )}

            {/* Edit Product Modal */}
            {editProduct && (
                <EditProductModal
                    product={editProduct}
                    onClose={() => setEditProduct(null)}
                />
            )}

            {/* Confirm Delete Modal */}
            {showConfirmModal && productToDelete && (
                <ConfirmModal
                    title="Delete Product"
                    message={`Are you sure you want to delete "${productToDelete.name}"? This action cannot be undone.`}
                    confirmLabel={isDeleting ? "Deleting..." : "Yes, delete"}
                    cancelLabel="No, cancel"
                    onConfirm={handleConfirmDelete}
                    onCancel={handleCancelDelete}
                    disableConfirm={isDeleting}
                    variant="danger"
                />
            )}
        <Footer />
        </>
    );
}
