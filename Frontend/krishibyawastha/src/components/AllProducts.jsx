// src/pages/AllProducts.jsx
import React from "react";
import {
    ArrowLeft,
    Search,
    SlidersHorizontal,
    MapPin,
    Star,
    ChevronDown,
    Eye,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useProducts } from "../hooks/useGlobalProductTan";
import { getBackendImageUrl } from "../utils/backend_image";

const safeText = (v, f = "—") => (v === null || v === undefined || v === "" ? f : v);

const locationToText = (location) => {
    if (!location) return "—";
    if (typeof location === "string") return location;
    const parts = [location?.municipality, location?.district].filter(Boolean);
    return parts.join(", ") || "—";
};

function Badge({ children, style }) {
    return (
        <span className="badge-soft border" style={style}>
            {children}
        </span>
    );
}

function ProductCard({ product, onView }) {
    const image =
        product?.images?.length > 0
            ? getBackendImageUrl(String(product.images[0]).replace(/\\/g, "/"))
            : "https://via.placeholder.com/900x600?text=No+Image";

    const categoryColor = product?.category?.color || "var(--primary)";
    const tagStyle = {
        borderColor: `${categoryColor}33`,
        backgroundColor: `${categoryColor}14`,
        color: categoryColor,
    };

    return (
        <article className="card card-hover group flex flex-col overflow-hidden">
            <div className="relative h-44 w-full overflow-hidden rounded-t-3xl">
                <img
                    src={image}
                    alt={safeText(product?.name, "Product")}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                {product?.category?.name ? (
                    <span
                        className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold text-white shadow-sm"
                        style={{ backgroundColor: categoryColor }}
                    >
                        {product.category.name}
                    </span>
                ) : null}
            </div>

            <div className="p-5 flex-1 flex flex-col">
                <div className="flex-1">
                    <h3 className="text-base font-semibold text-gray-900 line-clamp-1">
                        {safeText(product?.name)}
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                        by <span className="font-medium">{safeText(product?.farmer?.username)}</span>
                    </p>

                    <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-2">
                        <MapPin className="w-4 h-4 text-[var(--primary)]" />
                        <span className="line-clamp-1">{locationToText(product?.location)}</span>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-3">
                        {(Array.isArray(product?.tags) ? product.tags : []).slice(0, 3).map((t) => (
                            <Badge key={t} style={tagStyle}>
                                {t}
                            </Badge>
                        ))}
                    </div>

                    <div className="mt-4 flex items-end justify-between gap-4">
                        <div>
                            <div className="flex items-baseline gap-1">
                                <span className="text-lg font-semibold text-[var(--primary)]">
                                    NPR {safeText(product?.pricePerUnit, 0)}
                                </span>
                                <span className="text-xs text-gray-500">/{safeText(product?.unit, "unit")}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                {safeText(product?.quantityAvailable, 0)} {safeText(product?.unit, "")} available
                            </p>
                        </div>

                        <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span>{safeText(product?.avgRating, 0)}</span>
                            <span>({safeText(product?.reviewsCount, 0)})</span>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    className="btn-primary w-full mt-5 justify-center gap-2"
                    onClick={() => onView?.(product)}
                >
                    <Eye className="w-4 h-4" />
                    View Details
                </button>
            </div>
        </article>
    );
}

export default function AllProducts() {
    const navigate = useNavigate();

    const [page, setPage] = React.useState(1);
    const LIMIT = 12;

    const [searchFilter, setSearchFilter] = React.useState("");
    const [district, setDistrict] = React.useState("");
    const [municipality, setMunicipality] = React.useState("");

    const [searchTerm, setSearchTerm] = React.useState("");

    const [sort, setSort] = React.useState("latest");
    const [selectedCategorySlug, setSelectedCategorySlug] = React.useState("");
    const [price, setPrice] = React.useState(5000);

    const { products, currentPage, totalPages, totalItems, isLoading, isError } = useProducts({
        page,
        limit: LIMIT,
        search: searchFilter,
        district,
        municipality,
    });

    const [categoryOptions, setCategoryOptions] = React.useState([]);
    const [districtOptions, setDistrictOptions] = React.useState([]);
    const [municipalityOptions, setMunicipalityOptions] = React.useState([]);

    React.useEffect(() => {
        setPage(1);
    }, [searchFilter, district, municipality]);

    React.useEffect(() => {
        const nextCatsMap = new Map(categoryOptions.map((c) => [String(c.slug || c.name || ""), c]));
        const nextDistrict = new Set(districtOptions);
        const nextMunicipality = new Set(municipalityOptions);

        (products || []).forEach((p) => {
            const cat = p?.category;
            const slug = String(cat?.slug || "").trim();
            const name = String(cat?.name || "").trim();

            if (slug || name) {
                const key = slug || name;
                if (!nextCatsMap.has(key)) {
                    nextCatsMap.set(key, {
                        slug: slug || key,
                        name: name || key,
                        color: cat?.color || "var(--primary)",
                    });
                }
            }

            const d = String(p?.location?.district || "").trim();
            const m = String(p?.location?.municipality || "").trim();
            if (d) nextDistrict.add(d);
            if (m) nextMunicipality.add(m);
        });

        setCategoryOptions(
            Array.from(nextCatsMap.values()).sort((a, b) => String(a.name).localeCompare(String(b.name)))
        );
        setDistrictOptions(Array.from(nextDistrict).sort((a, b) => String(a).localeCompare(String(b))));
        setMunicipalityOptions(Array.from(nextMunicipality).sort((a, b) => String(a).localeCompare(String(b))));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [products]);

    const handleApplySearch = () => setSearchFilter(searchTerm.trim());

    const handleSearchKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleApplySearch();
        }
    };

    const clearAll = () => {
        setSearchTerm("");
        setSearchFilter("");
        setSort("latest");
        setSelectedCategorySlug("");
        setDistrict("");
        setMunicipality("");
        setPrice(5000);
    };

    const filteredProducts = React.useMemo(() => {
        let list = Array.isArray(products) ? [...products] : [];

        if (selectedCategorySlug) {
            list = list.filter(
                (p) =>
                    String(p?.category?.slug || "").toLowerCase() === String(selectedCategorySlug).toLowerCase()
            );
        }

        list = list.filter((p) => Number(p?.pricePerUnit || 0) <= Number(price));

        if (sort === "price_low") list.sort((a, b) => (a?.pricePerUnit || 0) - (b?.pricePerUnit || 0));
        if (sort === "price_high") list.sort((a, b) => (b?.pricePerUnit || 0) - (a?.pricePerUnit || 0));
        if (sort === "rating") list.sort((a, b) => (b?.avgRating || 0) - (a?.avgRating || 0));

        return list;
    }, [products, selectedCategorySlug, price, sort]);

    // ✅ IMPLEMENTED: navigate to ProductPage with id
    const handleViewProduct = (product) => {
        const id = product?._id;
        if (!id) return;
        navigate(`/products/${id}`);
    };

    const municipalityListForDistrict = React.useMemo(() => {
        if (!district) return municipalityOptions;
        return municipalityOptions;
    }, [district, municipalityOptions]);

    return (
        <div className="min-h-[calc(100vh-80px)] bg-[var(--bg-normal)]">
            <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-6 md:py-8">
                <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="inline-flex items-center gap-2 text-sm text-[var(--primary)] hover:text-[var(--secondary)]"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Home</span>
                </button>

                <div className="mt-5 card overflow-hidden">
                    <div className="px-6 py-6 md:px-8 md:py-7 bg-gradient-to-r from-emerald-50 via-white to-emerald-50">
                        <p className="text-xs font-semibold text-gray-700">All Products</p>
                        <h1 className="mt-1 text-lg md:text-xl font-semibold text-gray-900">
                            Fresh crops from verified farmers
                        </h1>
                        <p className="mt-1 text-sm text-gray-600">
                            Filter by category, district and municipality to find what you need.
                        </p>
                    </div>

                    <div className="px-6 pb-6 md:px-8">
                        <div className="flex flex-col md:flex-row gap-3 md:items-center">
                            <div className="relative flex-1">
                                <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                    <Search className="w-5 h-5 text-gray-400" />
                                </span>
                                <input
                                    className="input-base !bg-white !pl-10"
                                    placeholder="Search products, tags, farmers..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyDown={handleSearchKeyDown}
                                />
                            </div>

                            <div className="flex gap-3 flex-wrap md:flex-nowrap">
                                <button type="button" onClick={handleApplySearch} className="btn-primary">
                                    Search
                                </button>

                                <div className="relative min-w-[190px]">
                                    <select
                                        className="select-base !bg-white"
                                        value={sort}
                                        onChange={(e) => setSort(e.target.value)}
                                    >
                                        <option value="latest">Latest</option>
                                        <option value="rating">Top Rated</option>
                                        <option value="price_low">Price: Low → High</option>
                                        <option value="price_high">Price: High → Low</option>
                                    </select>
                                    <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                        <ChevronDown className="w-4 h-4 text-gray-400" />
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={clearAll}
                                    className="btn-outline inline-flex items-center gap-2"
                                >
                                    <SlidersHorizontal className="w-4 h-4" />
                                    Clear Filters
                                </button>
                            </div>
                        </div>

                        <div className="mt-3 text-xs text-gray-500 flex items-center justify-between gap-2 flex-wrap">
                            <span>
                                Showing{" "}
                                <span className="font-semibold text-gray-800">
                                    {isLoading ? "…" : filteredProducts.length}
                                </span>{" "}
                                items (total: {isLoading ? "…" : totalItems})
                            </span>

                            {!isLoading && !isError && totalPages > 1 && (
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={currentPage <= 1}
                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                        className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                    >
                                        Prev
                                    </button>

                                    <span className="text-xs text-gray-500">
                                        Page <span className="font-semibold text-gray-800">{currentPage}</span> /{" "}
                                        {totalPages}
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
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <aside className="lg:col-span-3">
                        <div className="card p-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-gray-800">Filters</h3>
                                <button
                                    type="button"
                                    onClick={clearAll}
                                    className="text-xs font-semibold text-[var(--primary)] hover:text-[var(--secondary)]"
                                >
                                    Clear All
                                </button>
                            </div>

                            <div className="mt-5">
                                <p className="text-xs font-semibold text-gray-700">Category</p>
                                <div className="mt-3 relative">
                                    <select
                                        className="select-base !bg-white w-full"
                                        value={selectedCategorySlug}
                                        onChange={(e) => setSelectedCategorySlug(e.target.value)}
                                    >
                                        <option value="">All Categories</option>
                                        {categoryOptions.map((c) => (
                                            <option key={c.slug} value={c.slug}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                    <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                        <ChevronDown className="w-4 h-4 text-gray-400" />
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6">
                                <p className="text-xs font-semibold text-gray-700">District</p>
                                <div className="mt-3 relative">
                                    <select
                                        className="select-base !bg-white w-full"
                                        value={district}
                                        onChange={(e) => {
                                            setDistrict(e.target.value);
                                            setMunicipality("");
                                        }}
                                    >
                                        <option value="">All Districts</option>
                                        {districtOptions.map((d) => (
                                            <option key={d} value={d}>
                                                {d}
                                            </option>
                                        ))}
                                    </select>
                                    <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                        <ChevronDown className="w-4 h-4 text-gray-400" />
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6">
                                <p className="text-xs font-semibold text-gray-700">Municipality</p>
                                <div className="mt-3 relative">
                                    <select
                                        className="select-base !bg-white w-full"
                                        value={municipality}
                                        onChange={(e) => setMunicipality(e.target.value)}
                                    >
                                        <option value="">All Municipalities</option>
                                        {municipalityListForDistrict.map((m) => (
                                            <option key={m} value={m}>
                                                {m}
                                            </option>
                                        ))}
                                    </select>
                                    <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                        <ChevronDown className="w-4 h-4 text-gray-400" />
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6">
                                <p className="text-xs font-semibold text-gray-700">Max Price: NPR {price}</p>
                                <div className="mt-3">
                                    <input
                                        type="range"
                                        min={0}
                                        max={5000}
                                        value={price}
                                        onChange={(e) => setPrice(Number(e.target.value))}
                                        className="w-full accent-[var(--primary)]"
                                    />
                                </div>
                            </div>
                        </div>
                    </aside>

                    <main className="lg:col-span-9">
                        {isLoading && <div className="card p-10 text-center text-gray-500">Loading products…</div>}

                        {!isLoading && isError && (
                            <div className="card p-10 text-center text-red-500">
                                Failed to load products. Please try again.
                            </div>
                        )}

                        {!isLoading && !isError && filteredProducts.length === 0 && (
                            <div className="card p-10 text-center text-gray-500">No products found.</div>
                        )}

                        {!isLoading && !isError && filteredProducts.length > 0 && (
                            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                                {filteredProducts.map((p) => (
                                    <ProductCard key={p?._id} product={p} onView={handleViewProduct} />
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
