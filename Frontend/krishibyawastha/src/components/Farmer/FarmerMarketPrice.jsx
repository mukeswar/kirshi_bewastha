import React, { useEffect, useMemo, useState } from "react";
import { Search, Filter, X, Download } from "lucide-react";
import Footer from "../../layouts/Footer";
import { useFarmerMarketPrices } from "../../hooks/Farmer/useFarmerMarket";

export default function FarmerMarketPrice() {
    // 🔎 search (explicit trigger)
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState(""); // submittedCropName

    // region filter
    const [regionFilter, setRegionFilter] = useState("");

    // pagination
    const [page, setPage] = useState(1);
    const LIMIT = 10;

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

    const handleClear = () => {
        setSearchInput("");
        setSearch(""); // back to ALL results
        setRegionFilter("");
        setPage(1);
    };

    // reset page when region changes
    useEffect(() => {
        setPage(1);
    }, [regionFilter]);

    // 🔄 fetch prices from backend (ALL by default, filtered after Search)
    const {
        prices,
        currentPage,
        totalPages,
        totalItems,
        isLoading,
        isError,
        isFetching,
    } = useFarmerMarketPrices({
        cropName: search, // "" => all, "tomato" => filtered
        region: regionFilter || undefined,
        page,
        limit: LIMIT,
        enabled: true, // IMPORTANT: hook must support this
    });

    // build unique region list from loaded prices (fallback)
    const availableRegions = useMemo(() => {
        const set = new Set();
        (prices || []).forEach((p) => {
            if (p?.region?.trim()) set.add(p.region.trim());
        });
        return Array.from(set);
    }, [prices]);

    // ✅ Print ONLY the table card (Save as PDF from print dialog)
    const handleDownloadPdf = () => {
        const printArea = document.getElementById("print-market-table");
        if (!printArea) return;

        const originalTitle = document.title;
        document.title = "Market_Prices_Table";

        const printContents = printArea.innerHTML;
        const originalContents = document.body.innerHTML;

        // Minimal styles so PDF looks clean
        const styles = `
      <style>
        @media print {
          body { padding: 20px; }
          .card { border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; }
          table { width: 100%; border-collapse: collapse; }
          th, td { padding: 10px 12px; border-bottom: 1px solid #f3f4f6; }
          thead tr { border-bottom: 1px solid #e5e7eb; }
        }
      </style>
    `;

        document.body.innerHTML = styles + printContents;
        window.print();

        // Restore page after printing
        document.body.innerHTML = originalContents;
        document.title = originalTitle;

        // React will lose DOM control after replacing body; safest restore:
        window.location.reload();
    };

    // Loading / error
    if (isLoading) {
        return (
            <div className="py-10 text-center text-sm text-gray-500">
                Loading market prices…
            </div>
        );
    }

    if (isError) {
        return (
            <div className="py-10 text-center text-sm text-red-500">
                Failed to load market prices. Please try again.
            </div>
        );
    }

    return (
        <>
        <div className="space-y-5">
            {/* Top bar: title + Download */}
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
                        Market Prices
                    </h1>
                    <p className="text-xs md:text-sm text-gray-500">
                        Verified reference rates for crops
                        {isFetching ? <span className="ml-2">• Updating…</span> : null}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="btn-primary !py-2 !px-4 text-sm flex items-center gap-2"
                >
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                </button>
            </div>

            {/* Search + Region filter card (same as your MyProduct) */}
            <div className="card px-4 py-3 md:px-5 md:py-3.5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                {/* Search */}
                <div className="flex items-center gap-3 flex-1">
                    <Search className="w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search crop name (press Enter)…"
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

                    <button
                        type="button"
                        onClick={handleClear}
                        className="px-3 py-1.5 text-xs md:text-sm rounded-lg border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 flex items-center gap-1"
                        title="Clear"
                    >
                        <X className="w-4 h-4" />
                        Clear
                    </button>
                </div>

                {/* Region filter */}
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-400" />
                    <select
                        className="text-xs md:text-sm rounded-lg border border-gray-200 bg-white px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-400 focus:border-emerald-400"
                        value={regionFilter}
                        onChange={(e) => setRegionFilter(e.target.value)}
                    >
                        <option value="">All Regions</option>
                        {availableRegions.map((r) => (
                            <option key={r} value={r}>
                                {r}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* ✅ PRINT AREA START (only this gets printed) */}
            <div id="print-market-table">
                {/* Table card */}
                <div className="card overflow-hidden">
                    {/* Header row inside card */}
                    <div className="px-4 md:px-6 py-3 border-b border-gray-100 flex items-center justify-between">
                        <p className="text-sm font-semibold text-gray-800">
                            Official Market Prices{" "}
                            <span className="font-normal text-gray-500">({totalItems})</span>
                        </p>

                        {/* right side info */}
                        <p className="text-xs text-gray-500">
                            {search ? `Showing results for "${search}"` : "Showing all results"}
                        </p>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="text-xs text-gray-500 border-b border-gray-100">
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Crop Name
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Price
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Unit
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Region
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Source Note
                                    </th>
                                    <th className="text-left px-4 md:px-6 py-3 font-medium">
                                        Date
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {prices.map((item, index) => {
                                    const priceLabel =
                                        item?.pricePerUnit || item?.pricePerUnit === 0
                                            ? `NPR ${Number(item.pricePerUnit).toLocaleString()}`
                                            : "-";

                                    const unitLabel = item?.unit || "-";
                                    const regionLabel = item?.region?.trim() ? item.region : "-";
                                    const sourceLabel = item?.sourceNote?.trim()
                                        ? item.sourceNote
                                        : "-";

                                    const dateRaw = item?.updatedAt || item?.createdAt;
                                    const dateLabel = dateRaw
                                        ? new Date(dateRaw).toISOString().slice(0, 10)
                                        : "-";

                                    return (
                                        <tr
                                            key={item._id}
                                            className={`border-t border-gray-100 ${index % 2 === 1 ? "bg-gray-50/40" : "bg-white"
                                                }`}
                                        >
                                            <td className="px-4 md:px-6 py-3">
                                                <p className="text-sm font-medium text-gray-900">
                                                    {item.cropName}
                                                </p>
                                            </td>

                                            <td className="px-4 md:px-6 py-3 text-emerald-700 font-semibold">
                                                {priceLabel}
                                            </td>

                                            <td className="px-4 md:px-6 py-3 text-gray-700">
                                                {unitLabel}
                                            </td>

                                            <td className="px-4 md:px-6 py-3 text-gray-700">
                                                {regionLabel}
                                            </td>

                                            <td className="px-4 md:px-6 py-3 text-gray-600">
                                                {sourceLabel}
                                            </td>

                                            <td className="px-4 md:px-6 py-3 text-gray-500">
                                                {dateLabel}
                                            </td>
                                        </tr>
                                    );
                                })}

                                {prices.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 md:px-6 py-8 text-center text-sm text-gray-500"
                                        >
                                            No market prices found. Try a different crop name or clear
                                            filters.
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
            {/* ✅ PRINT AREA END */}
        </div>
        <Footer />
        </>
    );
}
