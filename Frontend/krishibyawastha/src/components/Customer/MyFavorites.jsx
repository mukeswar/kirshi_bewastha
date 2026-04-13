// src/pages/MyFavorites.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import {
    Heart,
    Search,
    ShoppingBag,
    XCircle,
    ArrowRight,
    MapPin,
    Leaf,
    Sparkles,
    ArrowLeft,
} from "lucide-react";
import { toast } from "react-toastify";
import { getBackendImageUrl } from "../../utils/backend_image";
import {
    useMyFavoritesQuery,
    useRemoveFromFavoriteMutation,
} from "../../hooks/Customer/useFavoritesTan";

const cls = (...c) => c.filter(Boolean).join(" ");

const safeText = (v, f = "—") =>
    v === null || v === undefined || v === "" ? f : v;

const money = (n) => {
    const v = Number(n || 0);
    if (Number.isNaN(v)) return "0";
    return v.toLocaleString("en-NP");
};

const imgSrc = (v) => {
    if (!v) return "https://via.placeholder.com/900x700?text=No+Image";
    const s = String(v);
    if (s.startsWith("http")) return s;
    return getBackendImageUrl(s.replace(/\\/g, "/"));
};

const locationToText = (location) => {
    if (!location) return null;
    if (typeof location === "string") return location;
    const parts = [location?.municipality, location?.district].filter(Boolean);
    return parts.join(", ");
};

function EmptyState({ onBrowse }) {
    return (
        <div className="card p-8 md:p-10 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl border border-emerald-100 bg-emerald-50 inline-flex items-center justify-center">
                <Heart className="w-7 h-7 text-[var(--primary)]" />
            </div>
            <p className="mt-4 text-base md:text-lg font-semibold text-gray-900">
                No favorites yet
            </p>
            <p className="mt-1 text-sm text-gray-500">
                Save products you love and find them here anytime.
            </p>

            <button
                type="button"
                onClick={onBrowse}
                className="btn-primary mt-5 inline-flex items-center justify-center gap-2"
            >
                Browse Products <ArrowRight className="w-4 h-4" />
            </button>
        </div>
    );
}

function FavoriteCard({ product, onOpen, onUnfavorite, busy = false, compact = false }) {
    const name = safeText(product?.name, "Product");
    const unit = safeText(product?.unit, "unit");
    const price = Number(product?.pricePerUnit ?? product?.price ?? 0);
    const farmerName = safeText(
        product?.farmer?.username || product?.farmer?.name,
        "Farmer"
    );
    const farmerEmail = product?.farmer?.email;
    const loc = locationToText(product?.location);

    const firstImg =
        Array.isArray(product?.images) && product.images.length
            ? product.images[0]
            : product?.image;

    return (
        <div className={cls("group card overflow-hidden p-0 transition-all hover:shadow-md")}>
            <button type="button" onClick={onOpen} className="w-full text-left" aria-label={`Open ${name}`}>
                <div className="relative">
                    <img
                        src={imgSrc(firstImg)}
                        alt={name}
                        className={cls("w-full object-cover bg-gray-100", compact ? "h-[170px]" : "h-[210px]")}
                        loading="lazy"
                    />

                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <div
                            className="absolute inset-0"
                            style={{
                                background:
                                    "linear-gradient(180deg, rgba(0,0,0,0.00) 30%, rgba(0,0,0,0.55) 100%)",
                            }}
                        />
                    </div>

                    <div className="absolute left-3 top-3 pointer-events-none">
                        <span
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border bg-white/85 backdrop-blur"
                            style={{
                                borderColor: "rgba(0,174,66,0.25)",
                                color: "var(--primary)",
                            }}
                        >
                            <Sparkles className="w-4 h-4" />
                            Favorited
                        </span>
                    </div>
                </div>

                <div className={cls("p-4", compact ? "space-y-2" : "space-y-2.5")}>
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{name}</p>
                            <p className="mt-0.5 text-xs text-gray-500 truncate">
                                by {farmerName}
                                {farmerEmail ? ` • ${farmerEmail}` : ""}
                            </p>
                        </div>

                        <div className="text-right shrink-0">
                            <p className="text-xs text-gray-500 font-semibold">Price</p>
                            <p className="text-base font-semibold" style={{ color: "var(--primary)" }}>
                                Rs. {money(price)}
                            </p>
                            <p className="text-[11px] text-gray-500 -mt-0.5">/{unit}</p>
                        </div>
                    </div>

                    {loc ? (
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span className="truncate">{loc}</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Leaf className="w-4 h-4 text-gray-400" />
                            <span className="truncate">Fresh from farmer</span>
                        </div>
                    )}

                    <div className="pt-1">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600">
                            <ShoppingBag className="w-4 h-4 text-gray-400" />
                            Tap to view details
                        </span>
                    </div>
                </div>
            </button>

            <div className="px-4 pb-4">
                <button
                    type="button"
                    disabled={busy}
                    onClick={(e) => {
                        e.stopPropagation();
                        onUnfavorite();
                    }}
                    className={cls(
                        "w-full rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all",
                        "bg-white hover:bg-red-50",
                        "border-gray-200 hover:border-red-200",
                        busy && "opacity-70 cursor-not-allowed"
                    )}
                >
                    <span className="inline-flex items-center justify-center gap-2">
                        <Heart className="w-4 h-4 text-red-600 fill-red-600" />
                        {busy ? "Removing..." : "Unfavorite"}
                    </span>
                </button>
            </div>
        </div>
    );
}

export default function MyFavorites() {
    const navigate = useNavigate();
    const { favorites, isLoading, isError, refetch } = useMyFavoritesQuery();
    const removeMut = useRemoveFromFavoriteMutation();

    const [q, setQ] = React.useState("");

    const list = React.useMemo(() => {
        const raw = Array.isArray(favorites) ? favorites : [];
        const mapped = raw
            .map((f) => ({
                favId: f?._id,
                product: f?.product || null,
            }))
            .filter((x) => x.product && x.product._id);

        const s = (q || "").trim().toLowerCase();
        if (!s) return mapped;

        return mapped.filter(({ product }) => {
            const name = String(product?.name || "").toLowerCase();
            const unit = String(product?.unit || "").toLowerCase();
            const farmer = String(
                product?.farmer?.username || product?.farmer?.name || ""
            ).toLowerCase();
            return name.includes(s) || unit.includes(s) || farmer.includes(s);
        });
    }, [favorites, q]);

    const handleOpenProduct = (id) => {
        if (!id) return;
        navigate(`/products/${id}`);
    };

    const handleUnfavorite = async (productId) => {
        if (!productId) return;
        try {
            await removeMut.mutateAsync(productId);
        } catch {
            // toast handled in hook
        }
    };

    return (
        <div className="min-h-[calc(100vh-80px)]">
            {/* soft background like your other pages */}
            <div
                className="fixed inset-0 -z-10"
                style={{
                    background:
                        "linear-gradient(180deg, rgba(0,174,66,0.14) 0%, rgba(255,255,255,0.92) 40%, rgba(255,255,255,1) 100%)",
                }}
            />
            <div className="fixed inset-0 -z-10 opacity-[0.55] pointer-events-none">
                <div
                    className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full blur-3xl"
                    style={{ backgroundColor: "rgba(0,174,66,0.14)" }}
                />
                <div
                    className="absolute top-48 -left-40 w-[520px] h-[520px] rounded-full blur-3xl"
                    style={{ backgroundColor: "rgba(0,174,66,0.10)" }}
                />
            </div>

            <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-6 md:py-8 space-y-6">
                {/* Back button */}
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 text-sm font-semibold"
                    style={{ color: "var(--primary)" }}
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                </button>

                {/* Header */}
                <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
                            My Favorites
                        </h1>
                        <p className="mt-1 text-sm md:text-base text-gray-500">
                            तपाईंले मन पराएको उत्पादनहरू — quickly access products you saved
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            className="btn-outline inline-flex items-center gap-2"
                            onClick={() => {
                                toast.info("Refreshing…");
                                refetch();
                            }}
                            disabled={isLoading}
                        >
                            <XCircle className="w-4 h-4" />
                            Refresh
                        </button>
                        <button
                            type="button"
                            className="btn-primary inline-flex items-center gap-2"
                            onClick={() => navigate("/all-products")}
                        >
                            Browse <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Search */}
                <div className="card p-4 md:p-5">
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className="w-10 h-10 rounded-2xl border border-emerald-100 bg-emerald-50 inline-flex items-center justify-center text-[var(--primary)]">
                            <Search className="w-5 h-5" />
                        </span>

                        <div className="flex-1 min-w-[240px]">
                            <p className="text-sm font-semibold text-gray-900">
                                Search favorites
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Find by product name / unit / farmer
                            </p>
                        </div>

                        <div className="w-full sm:w-[360px]">
                            <input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Search favorites…"
                                className="input-base !bg-white"
                            />
                        </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
                        <p className="text-xs text-gray-600">
                            Showing{" "}
                            <span className="font-semibold text-gray-900">{list.length}</span>{" "}
                            favorite{list.length === 1 ? "" : "s"}
                        </p>

                        {!!q && (
                            <button
                                type="button"
                                className="btn-outline !px-4 !py-2"
                                onClick={() => setQ("")}
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </div>

                {/* States */}
                {isLoading && (
                    <div className="card p-10 text-center text-gray-500">
                        Loading favorites…
                    </div>
                )}

                {!isLoading && isError && (
                    <div className="card p-8 md:p-10 text-center">
                        <p className="text-base font-semibold text-gray-900">
                            Failed to load favorites
                        </p>
                        <p className="mt-1 text-sm text-gray-500">Please try again.</p>
                        <button
                            type="button"
                            className="btn-primary mt-5"
                            onClick={() => refetch()}
                        >
                            Retry
                        </button>
                    </div>
                )}

                {!isLoading && !isError && list.length === 0 && (
                    <EmptyState onBrowse={() => navigate("/all-products")} />
                )}

                {/* Grid */}
                {!isLoading && !isError && list.length > 0 && (
                    <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                        {list.map(({ product }) => (
                            <FavoriteCard
                                key={product._id}
                                product={product}
                                compact
                                busy={removeMut.isPending && removeMut.variables === product._id}
                                onOpen={() => handleOpenProduct(product._id)}
                                onUnfavorite={() => handleUnfavorite(product._id)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
