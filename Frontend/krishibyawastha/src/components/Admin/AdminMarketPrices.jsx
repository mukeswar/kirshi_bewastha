// src/pages/Admin/AdminMarketPrices.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Plus, PencilLine, Trash2, Search } from "lucide-react";
import AddCropModal from "../Admin/Modal/AddCropModal";
import EditCropModal from "../Admin/Modal/EditCropModal";

import {
    useAdminMarketPrices,
    useAddMarketPrice,
    useUpdateMarketPrice,
    useDeleteMarketPrice,
} from "../../hooks/Admin/useMarketPriceTan";

import ConfirmModal from "../../components/common/ConfirmModal";

export default function AdminMarketPrices() {
    // 🔢 server-side pagination
    const [page, setPage] = useState(1);
    const LIMIT = 10;

    // 🔍 filters actually sent to backend
    const [cropFilter, setCropFilter] = useState("");
    const [regionFilter, setRegionFilter] = useState("");

    // ✏️ local UI input state (so user can type fully before applying)
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedRegion, setSelectedRegion] = useState("");

    const {
        prices: marketPrices,
        currentPage,
        totalPages,
        totalItems,
        isLoading,
        isError,
    } = useAdminMarketPrices({
        page,
        limit: LIMIT,
        cropName: cropFilter, // sent to backend as cropName
        region: regionFilter, // sent to backend as region
    });

    const { mutate: addPrice, isLoading: isAdding } = useAddMarketPrice();
    const { mutate: updatePrice, isLoading: isUpdating } = useUpdateMarketPrice();
    const { mutate: deletePrice, isLoading: isDeleting } = useDeleteMarketPrice();

    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedCrop, setSelectedCrop] = useState(null);

    // 🗑 global confirm modal state
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [cropToDelete, setCropToDelete] = useState(null);

    // reset to page 1 when filters (that hit backend) change
    useEffect(() => {
        setPage(1);
    }, [cropFilter, regionFilter]);

    // derive unique regions from backend data (predefined from backend)
    const regionOptions = useMemo(() => {
        const set = new Set();
        marketPrices.forEach((row) => {
            if (row.region) {
                set.add(row.region);
            }
        });
        return Array.from(set);
    }, [marketPrices]);

    // ➕ open add modal
    const handleAddCrop = () => {
        setShowAddModal(true);
    };

    // ➕ submit add modal -> call mutation
    const handleCreateCrop = (payloadFromModal) => {
        addPrice(payloadFromModal, {
            onSuccess: () => {
                setShowAddModal(false);
                setPage(1); // go to first page to see newest
            },
        });
    };

    // ✏️ open edit modal with selected row
    const handleEditPrice = (row) => {
        setSelectedCrop(row);
        setShowEditModal(true);
    };

    // ✏️ submit edit modal -> call mutation
    const handleUpdateCrop = (payloadFromModal) => {
        const { id, ...rest } = payloadFromModal;

        updatePrice(
            {
                id,
                data: {
                    ...rest,
                },
            },
            {
                onSuccess: () => {
                    setShowEditModal(false);
                    setSelectedCrop(null);
                },
            }
        );
    };

    // 🗑 open confirm modal for delete
    const handleRequestDeleteCrop = (row) => {
        setCropToDelete(row);
        setShowConfirmModal(true);
    };

    // 🗑 confirm delete
    const handleConfirmDelete = () => {
        if (!cropToDelete?._id) return;

        deletePrice(cropToDelete._id, {
            onSuccess: () => {
                setShowConfirmModal(false);
                setCropToDelete(null);
            },
            onError: () => {
                setShowConfirmModal(false);
                setCropToDelete(null);
            },
        });
    };

    const handleCancelDelete = () => {
        setShowConfirmModal(false);
        setCropToDelete(null);
    };

    // 🔍 apply search to backend (AND logic with region)
    const handleApplySearch = () => {
        setCropFilter(searchTerm.trim());
    };

    const handleSearchKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleApplySearch();
        }
    };

    const handleRegionChange = (e) => {
        const value = e.target.value;
        setSelectedRegion(value);
        setRegionFilter(value); // immediately hit backend
    };

    const handleClearFilters = () => {
        setSearchTerm("");
        setSelectedRegion("");
        setCropFilter("");
        setRegionFilter("");
    };

    return (
        <>
            <div className="space-y-6">
                {/* Heading + Add button */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
                            Market Prices
                        </h1>
                        <p className="text-xs md:text-sm text-gray-500">
                            बजार मूल्य – Set or update official market prices
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleAddCrop}
                        disabled={isAdding}
                        className={`btn-primary !py-2 !px-4 text-sm flex items-center gap-2 ${isAdding ? "opacity-70 cursor-not-allowed" : ""
                            }`}
                    >
                        <Plus className="w-4 h-4" />
                        <span>{isAdding ? "Adding..." : "Add New Crop"}</span>
                    </button>
                </div>

                {/* 🔍 Big search + region filter bar */}
                <div className="w-full rounded-2xl border border-gray-100 bg-white px-4 md:px-6 py-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between shadow-sm">
                    {/* Big search bar */}
                    <div className="flex-1 flex items-center gap-2">
                        <div className="relative w-full">
                            <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                <Search className="w-5 h-5 text-gray-400" />
                            </span>
                            <input
                                type="text"
                                placeholder="Search by crop name (e.g. Rice, Wheat)…"
                                className="w-full pl-10 pr-3 py-2 text-sm md:text-base rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={handleSearchKeyDown}
                            />
                        </div>
                        <button
                            type="button"
                            onClick={handleApplySearch}
                            className="hidden md:inline-flex px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
                        >
                            Search
                        </button>
                    </div>

                    {/* Region dropdown + Clear */}
                    <div className="flex items-center gap-2 md:gap-3 flex-wrap md:flex-nowrap">
                        <select
                            className="min-w-[160px] px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400"
                            value={selectedRegion}
                            onChange={handleRegionChange}
                        >
                            <option value="">All regions</option>
                            {regionOptions.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                        </select>

                        <button
                            type="button"
                            onClick={handleApplySearch}
                            className="md:hidden inline-flex px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                        >
                            Search
                        </button>

                        {(cropFilter || regionFilter) && (
                            <button
                                type="button"
                                onClick={handleClearFilters}
                                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs md:text-sm text-gray-600 hover:bg-gray-50"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                </div>

                {/* Note banner */}
                <div className="rounded-2xl border border-amber-100 bg-gradient-to-r from-rose-50 via-amber-50 to-emerald-50 px-5 py-3 text-xs md:text-sm text-gray-700 shadow-sm">
                    <span className="font-semibold text-amber-700 mr-1">Note:</span>
                    Updated prices will be visible to all farmers and buyers.
                </div>

                {/* Table card */}
                <div className="card overflow-hidden">
                    {/* Card header (small title only) */}
                    <div className="px-4 md:px-6 py-4 border-b border-gray-100">
                        <h2 className="text-sm md:text-base font-semibold text-gray-800">
                            Government Set Market Prices
                        </h2>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="text-xs text-gray-500 border-b border-gray-100 bg-gray-50/60">
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Crop Name
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Unit Price (NPR)
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Unit
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Region
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Source
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Last Updated
                                    </th>
                                    <th className="text-center px-4 md:px-6 py-3 font-medium">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {/* Loading state just for table, not full page */}
                                {isLoading && (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 md:px-6 py-6 text-center text-sm text-gray-500"
                                        >
                                            Loading market prices…
                                        </td>
                                    </tr>
                                )}

                                {!isLoading && isError && (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 md:px-6 py-6 text-center text-sm text-red-500"
                                        >
                                            Failed to load market prices. Please try again.
                                        </td>
                                    </tr>
                                )}

                                {!isLoading &&
                                    !isError &&
                                    marketPrices.map((row, index) => (
                                        <tr
                                            key={row._id}
                                            className={`border-t border-gray-100 ${index % 2 === 1 ? "bg-gray-50/40" : "bg-white"
                                                }`}
                                        >
                                            {/* Crop name */}
                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                <p className="text-sm font-medium text-gray-900">
                                                    {row.cropName}
                                                </p>
                                            </td>

                                            {/* Current price */}
                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap">
                                                <span className="font-semibold text-emerald-700">
                                                    NPR {row.pricePerUnit}/{row.unit}
                                                </span>
                                            </td>

                                            {/* Unit */}
                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap text-gray-700">
                                                {row.unit}
                                            </td>

                                            {/* Region */}
                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap text-gray-700">
                                                {row.region || "-"}
                                            </td>

                                            {/* Source note */}
                                            <td className="px-4 md:px-6 py-3 text-gray-600">
                                                {row.sourceNote || "-"}
                                            </td>

                                            {/* Last updated */}
                                            <td className="px-4 md:px-6 py-3 whitespace-nowrap text-gray-500">
                                                {row.updatedAt
                                                    ? new Date(row.updatedAt).toISOString().slice(0, 10)
                                                    : "-"}
                                            </td>

                                            {/* Action */}
                                            <td className="px-4 md:px-6 py-3">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEditPrice(row)}
                                                        className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                                    >
                                                        <PencilLine className="w-4 h-4" />
                                                        <span>Edit</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleRequestDeleteCrop(row)}
                                                        disabled={isDeleting}
                                                        className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                        <span>Delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}

                                {!isLoading && !isError && marketPrices.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 md:px-6 py-8 text-center text-sm text-gray-500"
                                        >
                                            No market prices found. Try changing filters or click
                                            &quot;Add New Crop&quot; to create one.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination footer (using backend totals) */}
                    {!isLoading && !isError && totalItems > LIMIT && (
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

            {/* Add Crop Modal */}
            {showAddModal && (
                <AddCropModal
                    onClose={() => setShowAddModal(false)}
                    onSubmit={handleCreateCrop}
                    isSubmitting={isAdding}
                />
            )}

            {/* Edit Crop Modal */}
            {showEditModal && selectedCrop && (
                <EditCropModal
                    initialData={selectedCrop}
                    onClose={() => {
                        setShowEditModal(false);
                        setSelectedCrop(null);
                    }}
                    onSubmit={handleUpdateCrop}
                    isSubmitting={isUpdating}
                />
            )}

            {/* Confirm Delete Modal */}
            {showConfirmModal && cropToDelete && (
                <ConfirmModal
                    title="Delete Market Price"
                    message={`Are you sure you want to delete "${cropToDelete.cropName}" (${cropToDelete.region || "No region"
                        })? This action cannot be undone.`}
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
