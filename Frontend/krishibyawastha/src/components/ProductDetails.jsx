// src/pages/ProductDetails.jsx
import React from "react";
import {
    ArrowLeft,
    MapPin,
    Star,
    Heart,
    Share2,
    Phone,
    Mail,
    ChevronLeft,
    ChevronRight,
    X,
    Link2,
    Facebook,
    Instagram,
    MessageCircle,
    TrendingDown,
    TrendingUp,
    Minus,
    BadgeCheck,
    ShieldAlert,
    Sparkles,
    Package,
    Scale,
    Eye,
    Leaf,
    Tag,
    ShoppingCart,
    CreditCard,
    Handshake,
    Percent,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { getBackendImageUrl } from "../utils/backend_image";
import { useProductById } from "../hooks/useGlobalProductTan";
import { AuthContext } from "../auth/AuthProvider";

import ConfirmModal from "../components/common/ConfirmModal";
import { useAddToCartMutation } from "../hooks/Customer/useCartTan";
import { usePlaceOrderMutation } from "../hooks/Customer/useOrderTan";

// ✅ your existing delivery modal
import DeliveryInfoModal from "../components/Customer/Modal/DeliveryInfo";

// ✅ bargain modal
import BargainModal from "./common/BargainModal";

import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// ✅ favorites hooks
import {
    useCheckFavoriteQuery,
    useToggleFavorite,
} from "../hooks/Customer/useFavoritesTan";

const cls = (...c) => c.filter(Boolean).join(" ");
const safeText = (v, f = "—") =>
    v === null || v === undefined || v === "" ? f : v;

const locationToText = (location) => {
    if (!location) return "—";
    if (typeof location === "string") return location;
    const parts = [location?.municipality, location?.district].filter(Boolean);
    return parts.join(", ") || "—";
};

const money = (n) => {
    const v = Number(n || 0);
    if (Number.isNaN(v)) return "0";
    return v.toLocaleString("en-NP");
};

const parseMoneyLoose = (v) => {
    if (v === null || v === undefined) return NaN;
    if (typeof v === "number") return v;
    const s = String(v).replace(/[^0-9.]/g, "");
    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;
};

function Pill({ children }) {
    return (
        <span
            className="badge-soft border inline-flex items-center gap-1.5"
            style={{
                borderColor: "rgba(0,174,66,0.25)",
                backgroundColor: "rgba(0,174,66,0.12)",
                color: "var(--primary)",
            }}
        >
            <Tag className="w-3.5 h-3.5 opacity-80" />
            {children}
        </span>
    );
}

function StarsStatic({ value = 0, size = 16 }) {
    const full = Math.round(Number(value || 0));
    return (
        <div className="inline-flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
                <Star
                    key={i}
                    className={cls(
                        "shrink-0",
                        i < full ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                    )}
                    style={{ width: size, height: size }}
                />
            ))}
        </div>
    );
}

function StarPicker({ value, onChange }) {
    return (
        <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => {
                const v = i + 1;
                const active = v <= value;
                return (
                    <button
                        key={v}
                        type="button"
                        onClick={() => onChange(v)}
                        className={cls(
                            "w-10 h-10 rounded-xl border flex items-center justify-center transition-all",
                            active
                                ? "border-yellow-200 bg-yellow-50"
                                : "border-gray-200 bg-white hover:bg-gray-50"
                        )}
                        aria-label={`Rate ${v} star`}
                    >
                        <Star
                            className={cls(
                                "w-5 h-5",
                                active
                                    ? "text-yellow-400 fill-yellow-400"
                                    : "text-gray-400"
                            )}
                        />
                    </button>
                );
            })}
        </div>
    );
}

function ShareModal({ open, onClose, shareUrl, title }) {
    const [copied, setCopied] = React.useState(false);

    React.useEffect(() => {
        if (!open) setCopied(false);
    }, [open]);

    if (!open) return null;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(title || "Check this product");

    const items = [
        {
            key: "facebook",
            label: "Facebook",
            icon: <Facebook className="w-5 h-5" />,
            href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        },
        {
            key: "whatsapp",
            label: "WhatsApp",
            icon: <MessageCircle className="w-5 h-5" />,
            href: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
        },
        {
            key: "instagram",
            label: "Instagram",
            icon: <Instagram className="w-5 h-5" />,
            href: "https://www.instagram.com/",
            note:
                "Instagram doesn’t support direct web sharing links. Copy the link and share in-app.",
        },
    ];

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
        } catch {
            // ignore
        }
    };

    return (
        <div className="fixed inset-0 z-[60]">
            <button
                type="button"
                onClick={onClose}
                className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
                aria-label="Close share modal"
            />
            <div className="absolute left-1/2 top-1/2 w-[min(560px,92vw)] -translate-x-1/2 -translate-y-1/2">
                <div className="card p-5 md:p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-gray-900">
                                Share this product
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                Choose a platform or copy the link.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-10 h-10 rounded-xl border border-gray-200 bg-white inline-flex items-center justify-center hover:bg-gray-50"
                            aria-label="Close"
                        >
                            <X className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>

                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {items.map((it) => (
                            <a
                                key={it.key}
                                href={it.href}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-2xl border border-gray-200 bg-white p-4 hover:bg-gray-50 transition-all"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 inline-flex items-center justify-center text-[var(--primary)]">
                                        {it.icon}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-900">
                                            {it.label}
                                        </p>
                                        {it.note ? (
                                            <p className="text-[11px] text-gray-500 mt-0.5">
                                                {it.note}
                                            </p>
                                        ) : null}
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>

                    <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-3 flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-white border border-gray-200 inline-flex items-center justify-center text-gray-700">
                            <Link2 className="w-5 h-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-gray-700">Share link</p>
                            <p className="text-xs text-gray-500 truncate">{shareUrl}</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleCopy}
                            className={cls("btn-outline !px-4 !py-2", copied && "opacity-80")}
                        >
                            {copied ? "Copied" : "Copy"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ImageCarousel({ images, name }) {
    const list = Array.isArray(images) ? images.filter(Boolean) : [];
    const [idx, setIdx] = React.useState(0);

    React.useEffect(() => setIdx(0), [list.length]);

    const has = list.length > 0;
    const currentRaw = has ? String(list[idx]) : "";
    const current = has
        ? currentRaw.startsWith("http")
            ? currentRaw
            : getBackendImageUrl(String(currentRaw).replace(/\\/g, "/"))
        : "https://via.placeholder.com/1400x900?text=No+Image";

    const goPrev = () => setIdx((p) => (p - 1 + list.length) % list.length);
    const goNext = () => setIdx((p) => (p + 1) % list.length);

    return (
        <div className="card overflow-hidden">
            <div className="relative">
                <img
                    src={current}
                    alt={safeText(name, "Product")}
                    className="w-full h-[420px] object-cover"
                />

                {list.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={goPrev}
                            className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-2xl bg-white/90 border border-gray-200 inline-flex items-center justify-center hover:bg-white"
                            aria-label="Previous image"
                        >
                            <ChevronLeft className="w-5 h-5 text-gray-700" />
                        </button>
                        <button
                            type="button"
                            onClick={goNext}
                            className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-2xl bg-white/90 border border-gray-200 inline-flex items-center justify-center hover:bg-white"
                            aria-label="Next image"
                        >
                            <ChevronRight className="w-5 h-5 text-gray-700" />
                        </button>
                    </>
                )}

                {list.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white/85 border border-gray-200 rounded-full px-3 py-1.5">
                        {list.slice(0, 10).map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => setIdx(i)}
                                className={cls(
                                    "w-2.5 h-2.5 rounded-full transition-all",
                                    i === idx
                                        ? "bg-[var(--primary)]"
                                        : "bg-gray-300 hover:bg-gray-400"
                                )}
                                aria-label={`Go to image ${i + 1}`}
                            />
                        ))}
                        {list.length > 10 ? (
                            <span className="text-[10px] text-gray-500 ml-1">
                                +{list.length - 10}
                            </span>
                        ) : null}
                    </div>
                )}
            </div>

            {list.length > 1 && (
                <div className="px-4 py-4 border-t border-gray-100">
                    <div className="flex gap-3 overflow-x-auto pb-1">
                        {list.map((img, i) => {
                            const raw = String(img);
                            const src = raw.startsWith("http")
                                ? raw
                                : getBackendImageUrl(raw.replace(/\\/g, "/"));
                            const active = i === idx;
                            return (
                                <button
                                    key={`${raw}-${i}`}
                                    type="button"
                                    onClick={() => setIdx(i)}
                                    className={cls(
                                        "shrink-0 rounded-2xl border overflow-hidden w-20 h-16 bg-white",
                                        active
                                            ? "border-emerald-300 ring-2 ring-emerald-200"
                                            : "border-gray-200 hover:border-gray-300"
                                    )}
                                    aria-label={`Select image ${i + 1}`}
                                >
                                    <img
                                        src={src}
                                        alt={`thumb-${i}`}
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

function PremiumFarmerCard({ farmer, onContact }) {
    const farmerName = safeText(farmer?.username || farmer?.name, "Farmer");
    const farmerEmail = safeText(farmer?.email, "—");
    const farmerVerified = !!farmer?.isVerified;

    return (
        <div
            className="relative overflow-hidden rounded-[30px] border bg-white shadow-sm"
            style={{ borderColor: "rgba(0,174,66,0.25)" }}
        >
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        "linear-gradient(135deg, rgba(0,174,66,0.18) 0%, rgba(255,255,255,0.95) 45%, rgba(0,174,66,0.10) 100%)",
                }}
            />
            <div
                className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full blur-3xl"
                style={{ backgroundColor: "rgba(0,174,66,0.18)" }}
            />
            <div
                className="pointer-events-none absolute -bottom-28 -left-28 h-56 w-56 rounded-full blur-3xl"
                style={{ backgroundColor: "rgba(0,174,66,0.10)" }}
            />

            <div className="relative p-6">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                            <Leaf className="w-4 h-4 text-[var(--primary)]" />
                            Farmer Information
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                            Trusted seller profile & contacts
                        </p>
                    </div>

                    <span
                        className={cls(
                            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border",
                            farmerVerified ? "bg-white/70" : "bg-white/60"
                        )}
                        style={{
                            borderColor: farmerVerified
                                ? "rgba(0,174,66,0.25)"
                                : "rgba(148,163,184,0.35)",
                            color: farmerVerified ? "var(--primary)" : "#64748b",
                        }}
                    >
                        {farmerVerified ? (
                            <Sparkles className="w-4 h-4" />
                        ) : (
                            <ShieldAlert className="w-4 h-4" />
                        )}
                        {farmerVerified ? "Verified Farmer" : "Not verified"}
                    </span>
                </div>

                <div className="mt-5 flex items-start gap-4">
                    <div className="relative">
                        <div
                            className="w-14 h-14 rounded-2xl border flex items-center justify-center font-semibold"
                            style={{
                                borderColor: "rgba(0,174,66,0.25)",
                                background:
                                    "linear-gradient(135deg, rgba(0,174,66,0.14) 0%, rgba(255,255,255,0.85) 60%)",
                                color: "var(--primary)",
                            }}
                        >
                            {(String(farmerName)[0] || "F").toUpperCase()}
                        </div>

                        {farmerVerified ? (
                            <span
                                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-2xl text-white flex items-center justify-center shadow-sm"
                                style={{ backgroundColor: "var(--primary)" }}
                            >
                                <BadgeCheck className="w-5 h-5" />
                            </span>
                        ) : null}
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                            {farmerName}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                            {farmerEmail}
                        </p>

                        <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-gray-700">
                            <div
                                className="flex items-center gap-2 rounded-2xl border bg-white/80 px-3 py-2"
                                style={{ borderColor: "rgba(0,174,66,0.18)" }}
                            >
                                <Phone className="w-4 h-4 text-[var(--primary)]" />
                                <span className="truncate">{safeText(farmer?.phone, "—")}</span>
                            </div>

                            <div
                                className="flex items-center gap-2 rounded-2xl border bg-white/80 px-3 py-2"
                                style={{ borderColor: "rgba(0,174,66,0.18)" }}
                            >
                                <Mail className="w-4 h-4 text-[var(--primary)]" />
                                <span className="truncate">{farmerEmail}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <button type="button" onClick={onContact} className="btn-primary w-full mt-5">
                    Contact Farmer
                </button>

                <div
                    className="mt-4 rounded-2xl border bg-white/70 p-4 text-[11px] text-gray-600"
                    style={{ borderColor: "rgba(0,174,66,0.16)" }}
                >
                    {farmerVerified ? (
                        <span className="inline-flex items-center gap-2">
                            <BadgeCheck className="w-4 h-4 text-[var(--primary)]" />
                            Verified farmers have completed identity & business checks.
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4 text-gray-500" />
                            This farmer is not verified yet. Proceed with caution.
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function ProductDetails() {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user, isAuthenticated } = React.useContext(AuthContext);
    const { product, isLoading, isError } = useProductById(id);

    const [tab, setTab] = React.useState("description");
    const [qty, setQty] = React.useState(1);
    const [shareOpen, setShareOpen] = React.useState(false);

    const [rating, setRating] = React.useState(0);
    const [confirmAddOpen, setConfirmAddOpen] = React.useState(false);

    const [deliveryOpen, setDeliveryOpen] = React.useState(false);
    const [bargainOpen, setBargainOpen] = React.useState(false);
    const [pendingOffer, setPendingOffer] = React.useState(null);

    const addToCartMut = useAddToCartMutation();
    const placeOrderMut = usePlaceOrderMutation();

    // ✅ Favorites: check + toggle
    const productId = product?._id || id;
    const canUseFavorite = isAuthenticated && user?.role === "customer" && !!productId;

    const {
        isFavorite,
        isLoading: favChecking,
        isFetching: favFetching,
    } = useCheckFavoriteQuery(productId, canUseFavorite);

    const { toggle: toggleFav, isPending: favMutating } = useToggleFavorite();

    const isFavBusy = favChecking || favFetching || favMutating;

    React.useEffect(() => {
        const minQ = Number(product?.minQuantity || 1);
        setQty(minQ);
    }, [product?._id]);

    const tags = Array.isArray(product?.tags) ? product.tags : [];
    const price = Number(product?.pricePerUnit || 0);
    const unit = safeText(product?.unit, "unit");
    const available = Number(product?.quantityAvailable || 0);
    const minQ = Math.max(1, Number(product?.minQuantity || 1));
    const total = Math.max(0, Number(qty || 0)) * price;

    const avgRating = Number(product?.avgRating || 0);
    const reviewsCount = Number(product?.reviewsCount || 0);

    const marketRef = parseMoneyLoose(product?.marketPriceReference);
    const hasMarket = Number.isFinite(marketRef) && marketRef > 0;
    const diff = hasMarket ? price - marketRef : 0;
    const diffAbs = Math.abs(diff);
    const pct = hasMarket ? (diffAbs / marketRef) * 100 : 0;
    const isLower = hasMarket ? price < marketRef : false;
    const isHigher = hasMarket ? price > marketRef : false;

    const nutritionTags = Array.isArray(product?.category?.meta?.nutritionTags)
        ? product.category.meta.nutritionTags
        : [];

    const shareUrl =
        typeof window !== "undefined"
            ? window.location.href
            : `https://example.com/products/${encodeURIComponent(id || "")}`;

    const farmer = product?.farmer || {};
    const canOrder = available > 0;

    const clampQty = (v) => {
        const n = Number(v);
        if (!Number.isFinite(n)) return minQ;
        return Math.min(Math.max(n, minQ), Math.max(minQ, available || minQ));
    };

    const requireCustomer = () => {
        const role = user?.role;
        if (!isAuthenticated || !user) {
            toast.error("You need to login to continue.");
            return false;
        }
        if (role !== "customer") {
            toast.error("You are not logged in as customer.");
            return false;
        }
        return true;
    };

    const handleFavoriteClick = () => {
        if (!requireCustomer()) return;
        if (!productId) return;

        toggleFav({ productId, isFavorite });
    };

    const handleAddToCartClick = () => {
        if (!requireCustomer()) return;
        if (!product?._id) return;
        if (!canOrder) return;

        if (Number(qty || 0) < minQ) {
            toast.error(`Minimum quantity is ${minQ}`);
            return;
        }

        setConfirmAddOpen(true);
    };

    const handleConfirmAddToCart = async () => {
        if (!product?._id) return;

        try {
            await addToCartMut.mutateAsync({
                productId: product._id,
                quantity: Number(qty || 0),
            });

            setConfirmAddOpen(false);
            navigate("/customer/cart");
        } catch {
            // hook handles toast
        }
    };

    const handleOrderNow = () => {
        if (!requireCustomer()) return;
        if (!product?._id) return;
        if (!canOrder) return;

        if (Number(qty || 0) < minQ) {
            toast.error(`Minimum quantity is ${minQ}`);
            return;
        }

        setPendingOffer(null);
        setDeliveryOpen(true);
    };

    const handleRequestBargain = () => {
        if (!requireCustomer()) return;
        if (!product?._id) return;
        if (!canOrder) return;

        if (Number(qty || 0) < minQ) {
            toast.error(`Minimum quantity is ${minQ}`);
            return;
        }

        setBargainOpen(true);
    };

    const handleConfirmBargain = (offerObj) => {
        setPendingOffer(offerObj);
        setBargainOpen(false);
        setDeliveryOpen(true);
    };

    const handleConfirmDelivery = async ({ deliveryInfo }) => {
        if (!product?._id) return;

        const payload = {
            productId: product._id,
            quantity: Number(qty || 0),
            deliveryInfo,
        };

        if (pendingOffer?.offeredPricePerUnit != null) {
            payload.offeredPricePerUnit = Number(pendingOffer.offeredPricePerUnit);
            payload.message = pendingOffer.message || "Initial offer";
        }

        try {
            await placeOrderMut.mutateAsync(payload);

            setDeliveryOpen(false);
            setPendingOffer(null);

            navigate("/customer/orders");
        } catch {
            // hook handles toast
        }
    };

    const MarketBadge = () => {
        if (!hasMarket) {
            return (
                <p className="mt-1 text-sm text-gray-700">
                    {safeText(product?.marketPriceReference, "Not Mentioned")}
                </p>
            );
        }

        const Icon = isLower ? TrendingDown : isHigher ? TrendingUp : Minus;

        return (
            <div className="mt-1 flex items-center gap-2 justify-end flex-wrap">
                <span className="text-sm text-gray-700">
                    Rs. <span className="font-semibold">{money(marketRef)}</span>
                </span>

                {isLower && (
                    <span className="inline-flex items-center gap-1.5 badge-soft border border-emerald-200 bg-emerald-50 text-emerald-700">
                        <Icon className="w-4 h-4" />
                        {pct.toFixed(1)}% lower • Save Rs. {money(diffAbs)}
                    </span>
                )}

                {isHigher && (
                    <span className="inline-flex items-center gap-1.5 badge-soft border border-red-200 bg-red-50 text-red-700">
                        <Icon className="w-4 h-4" />
                        {pct.toFixed(1)}% higher • +Rs. {money(diffAbs)}
                    </span>
                )}

                {!isLower && !isHigher && (
                    <span className="inline-flex items-center gap-1.5 badge-soft border border-gray-200 bg-gray-50 text-gray-700">
                        <Icon className="w-4 h-4" />
                        Same as market
                    </span>
                )}
            </div>
        );
    };

    const handleSubmitStars = () => {
        if (!requireCustomer()) return;
        if (!rating) return toast.error("Please select stars.");
        toast.success(
            `Thanks! You rated ${rating} star${rating > 1 ? "s" : ""}. (Demo)`
        );
        setRating(0);
    };

    return (
        <div className="min-h-[calc(100vh-80px)]">
            <div
                className="fixed inset-0 -z-10"
                style={{
                    background:
                        "linear-gradient(180deg, rgba(0,174,66,0.16) 0%, rgba(255,255,255,0.9) 40%, rgba(255,255,255,1) 100%)",
                }}
            />
            <div className="fixed inset-0 -z-10 opacity-[0.55] pointer-events-none">
                <div
                    className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full blur-3xl"
                    style={{ backgroundColor: "rgba(0,174,66,0.16)" }}
                />
                <div
                    className="absolute top-48 -left-40 w-[520px] h-[520px] rounded-full blur-3xl"
                    style={{ backgroundColor: "rgba(0,174,66,0.10)" }}
                />
            </div>

            <ShareModal
                open={shareOpen}
                onClose={() => setShareOpen(false)}
                shareUrl={shareUrl}
                title={safeText(product?.name, "Product")}
            />

            {confirmAddOpen && (
                <ConfirmModal
                    title="Add to cart?"
                    message={`Add ${money(qty)} ${unit} of "${safeText(
                        product?.name,
                        "this product"
                    )}" to your cart?`}
                    confirmLabel={addToCartMut.isLoading ? "Adding..." : "Add"}
                    cancelLabel="Cancel"
                    disableConfirm={addToCartMut.isLoading}
                    onCancel={() => {
                        if (addToCartMut.isLoading) return;
                        setConfirmAddOpen(false);
                    }}
                    onConfirm={handleConfirmAddToCart}
                />
            )}

            <BargainModal
                open={bargainOpen}
                onClose={() => setBargainOpen(false)}
                onConfirm={handleConfirmBargain}
                loading={false}
                basePrice={Number(product?.pricePerUnit || 0)}
                unit={unit}
                minFactor={0.5}
                maxFactor={1.5}
                step={1}
            />

            <DeliveryInfoModal
                open={deliveryOpen}
                loading={placeOrderMut.isLoading}
                onClose={() => {
                    if (placeOrderMut.isLoading) return;
                    setDeliveryOpen(false);
                }}
                onConfirm={handleConfirmDelivery}
                defaultValues={null}
            />

            <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-6 md:py-8">
                <button
                    type="button"
                    onClick={() => navigate("/all-products")}
                    className="inline-flex items-center gap-2 text-sm font-semibold"
                    style={{ color: "var(--primary)" }}
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Products</span>
                </button>

                {isLoading && (
                    <div className="mt-6 card p-10 text-center text-gray-500">
                        Loading product…
                    </div>
                )}
                {!isLoading && isError && (
                    <div className="mt-6 card p-10 text-center text-red-500">
                        Failed to load product. Please try again.
                    </div>
                )}

                {!isLoading && !isError && product && (
                    <>
                        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                            <div className="lg:col-span-7 space-y-6">
                                <ImageCarousel images={product?.images || []} name={product?.name} />

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="card p-4">
                                        <p className="text-[11px] text-gray-500 font-semibold flex items-center gap-2">
                                            <Scale className="w-4 h-4 text-[var(--primary)]" />
                                            Min Order
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-gray-900">
                                            {money(minQ)} {unit}
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500">Set by farmer</p>
                                    </div>

                                    <div className="card p-4">
                                        <p className="text-[11px] text-gray-500 font-semibold flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-[var(--primary)]" />
                                            Location
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-gray-900">
                                            {locationToText(product?.location)}
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500">
                                            District / Municipality
                                        </p>
                                    </div>

                                    <div className="card p-4">
                                        <p className="text-[11px] text-gray-500 font-semibold flex items-center gap-2">
                                            <Package className="w-4 h-4 text-[var(--primary)]" />
                                            Stock
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-gray-900">
                                            {money(available)} {unit}
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500">
                                            {canOrder ? "Available" : "Out of stock"}
                                        </p>
                                    </div>
                                </div>

                                <div className="card p-2">
                                    <div className="flex flex-wrap gap-2">
                                        {[
                                            { key: "description", label: "Description", icon: Eye },
                                            { key: "details", label: "Details", icon: Leaf },
                                            { key: "reviews", label: "Reviews", icon: Star },
                                        ].map((t) => {
                                            const active = tab === t.key;
                                            const Icon = t.icon;
                                            return (
                                                <button
                                                    key={t.key}
                                                    type="button"
                                                    onClick={() => setTab(t.key)}
                                                    className={cls(
                                                        "px-4 py-2 rounded-2xl text-xs font-semibold border transition-all inline-flex items-center gap-2",
                                                        active
                                                            ? "bg-white shadow-sm border-emerald-200 text-[var(--primary)]"
                                                            : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-white"
                                                    )}
                                                >
                                                    <Icon className="w-4 h-4" />
                                                    {t.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {tab === "description" && (
                                    <div className="card p-5 md:p-6">
                                        <p className="text-sm font-semibold text-gray-900">
                                            About this product
                                        </p>
                                        <p className="mt-2 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                            {safeText(
                                                product?.description,
                                                "No description provided by farmer."
                                            )}
                                        </p>

                                        {nutritionTags.length ? (
                                            <>
                                                <p className="mt-5 text-xs font-semibold text-gray-600">
                                                    Nutrition tags
                                                </p>
                                                <div className="mt-2 flex flex-wrap gap-2">
                                                    {nutritionTags.slice(0, 10).map((t) => (
                                                        <span
                                                            key={t}
                                                            className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border bg-emerald-50 text-emerald-700 border-emerald-100"
                                                        >
                                                            {t}
                                                        </span>
                                                    ))}
                                                </div>
                                            </>
                                        ) : null}
                                    </div>
                                )}

                                {tab === "details" && (
                                    <div className="card p-5 md:p-6">
                                        <p className="text-sm font-semibold text-gray-900">
                                            Product details
                                        </p>

                                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                                <p className="text-[11px] font-semibold text-gray-500">
                                                    Category
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-gray-900">
                                                    {safeText(
                                                        product?.category?.name || product?.category,
                                                        "Not Mentioned"
                                                    )}
                                                </p>
                                            </div>

                                            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                                <p className="text-[11px] font-semibold text-gray-500">
                                                    Unit
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-gray-900">
                                                    {unit}
                                                </p>
                                            </div>

                                            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                                <p className="text-[11px] font-semibold text-gray-500">
                                                    Available
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-gray-900">
                                                    {money(available)} {unit}
                                                </p>
                                            </div>

                                            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                                <p className="text-[11px] font-semibold text-gray-500">
                                                    Min quantity
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-gray-900">
                                                    {money(minQ)} {unit}
                                                </p>
                                            </div>

                                            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                                <p className="text-[11px] font-semibold text-gray-500">
                                                    Location
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-gray-900">
                                                    {locationToText(product?.location)}
                                                </p>
                                            </div>

                                            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                                <p className="text-[11px] font-semibold text-gray-500">
                                                    Market reference
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-gray-900">
                                                    {hasMarket
                                                        ? `Rs. ${money(marketRef)}`
                                                        : "Not Mentioned"}
                                                </p>
                                            </div>
                                        </div>

                                        {tags.length ? (
                                            <>
                                                <p className="mt-5 text-xs font-semibold text-gray-600">
                                                    Tags
                                                </p>
                                                <div className="mt-2 flex flex-wrap gap-2">
                                                    {tags.map((t) => (
                                                        <Pill key={t}>{t}</Pill>
                                                    ))}
                                                </div>
                                            </>
                                        ) : null}
                                    </div>
                                )}

                                {tab === "reviews" && (
                                    <div className="card p-5 md:p-6">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-sm font-semibold text-gray-900">
                                                    Reviews
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    Average rating{" "}
                                                    <span className="font-semibold text-gray-900">
                                                        {avgRating.toFixed(1)}
                                                    </span>{" "}
                                                    • {money(reviewsCount)} total
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <StarsStatic value={avgRating} />
                                            </div>
                                        </div>

                                        <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                            <p className="text-xs font-semibold text-gray-700">
                                                Rate this product
                                            </p>
                                            <div className="mt-2">
                                                <StarPicker value={rating} onChange={setRating} />
                                            </div>

                                            <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
                                                <p className="text-[11px] text-gray-500">
                                                    Note: Rating submission is UI-only unless your backend
                                                    supports a review endpoint.
                                                </p>
                                                <button
                                                    type="button"
                                                    className="btn-primary"
                                                    onClick={handleSubmitStars}
                                                >
                                                    Submit Rating
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="lg:col-span-5 space-y-6">
                                <div className="card p-6">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold text-gray-500 flex items-center gap-2">
                                                <Leaf className="w-4 h-4 text-[var(--primary)]" />
                                                Product
                                            </p>
                                            <h1 className="mt-1 text-lg md:text-xl font-semibold text-gray-900 truncate">
                                                {safeText(product?.name)}
                                            </h1>

                                            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-600">
                                                <span className="inline-flex items-center gap-2">
                                                    <StarsStatic value={avgRating} />
                                                    <span className="font-semibold text-gray-900">
                                                        {avgRating.toFixed(1)}
                                                    </span>
                                                    <span className="text-gray-400">
                                                        ({money(reviewsCount)})
                                                    </span>
                                                </span>

                                                <span className="text-gray-300">•</span>

                                                <span className="inline-flex items-center gap-1.5">
                                                    <MapPin className="w-4 h-4 text-gray-400" />
                                                    {locationToText(product?.location)}
                                                </span>
                                            </div>

                                            <div className="mt-3 flex flex-wrap gap-2">
                                                {product?.category?.name ? (
                                                    <Pill>{product.category.name}</Pill>
                                                ) : null}
                                                {tags.slice(0, 6).map((t) => (
                                                    <Pill key={t}>{t}</Pill>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {/* ✅ FAVORITE BUTTON */}
                                            <button
                                                type="button"
                                                onClick={handleFavoriteClick}
                                                disabled={!canUseFavorite || isFavBusy}
                                                className={cls(
                                                    "w-10 h-10 rounded-xl bg-white border inline-flex items-center justify-center transition-all",
                                                    isFavorite
                                                        ? "border-red-200 bg-red-50"
                                                        : "border-gray-200 hover:bg-gray-50",
                                                    (!canUseFavorite || isFavBusy) &&
                                                    "opacity-70 cursor-not-allowed"
                                                )}
                                                aria-label="Favorite"
                                                title={
                                                    !isAuthenticated
                                                        ? "Login to favorite"
                                                        : user?.role !== "customer"
                                                            ? "Only customers can favorite"
                                                            : isFavorite
                                                                ? "Remove from favorites"
                                                                : "Add to favorites"
                                                }
                                            >
                                                <Heart
                                                    className={cls(
                                                        "w-5 h-5",
                                                        isFavorite
                                                            ? "text-red-600 fill-red-600"
                                                            : "text-gray-700",
                                                        isFavBusy && "opacity-80"
                                                    )}
                                                />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setShareOpen(true)}
                                                className="w-10 h-10 rounded-xl bg-white border border-gray-200 inline-flex items-center justify-center hover:bg-gray-50"
                                                aria-label="Share"
                                            >
                                                <Share2 className="w-5 h-5 text-gray-700" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mt-5 border-t border-gray-100 pt-5">
                                        <div className="flex items-end justify-between gap-4 flex-wrap">
                                            <div>
                                                <p className="text-xs font-semibold text-gray-500 flex items-center gap-2">
                                                    <CreditCard className="w-4 h-4 text-[var(--primary)]" />
                                                    Price
                                                </p>
                                                <div className="mt-1 flex items-end gap-2">
                                                    <span className="text-2xl font-semibold text-[var(--primary)]">
                                                        Rs. {money(Number(product?.pricePerUnit || 0))}
                                                    </span>
                                                    <span className="text-sm text-gray-500 mb-1">
                                                        /{unit}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-xs font-semibold text-gray-500 flex items-center justify-end gap-2">
                                                    <Percent className="w-4 h-4 text-gray-400" />
                                                    Market reference
                                                </p>
                                                <MarketBadge />
                                            </div>
                                        </div>

                                        <div className="mt-5">
                                            <div className="flex items-center justify-between gap-3">
                                                <p className="text-xs font-semibold text-gray-700 flex items-center gap-2">
                                                    <Scale className="w-4 h-4 text-[var(--primary)]" />
                                                    Quantity ({unit})
                                                </p>
                                                <p className="text-sm text-gray-700">
                                                    Total:{" "}
                                                    <span className="font-semibold">
                                                        Rs. {money(total)}
                                                    </span>
                                                </p>
                                            </div>

                                            <div className="mt-2 grid grid-cols-[110px_1fr_110px] gap-2">
                                                <button
                                                    type="button"
                                                    className="btn-outline !px-3 !py-2 justify-center"
                                                    onClick={() => setQty((q) => clampQty(Number(q || 0) - 1))}
                                                    disabled={
                                                        !canOrder ||
                                                        qty <= minQ ||
                                                        addToCartMut.isLoading ||
                                                        placeOrderMut.isLoading
                                                    }
                                                >
                                                    -
                                                </button>

                                                <input
                                                    className="input-base !bg-white text-center"
                                                    type="number"
                                                    min={minQ}
                                                    max={available || minQ}
                                                    value={qty}
                                                    onChange={(e) => setQty(clampQty(e.target.value))}
                                                    disabled={
                                                        !canOrder ||
                                                        addToCartMut.isLoading ||
                                                        placeOrderMut.isLoading
                                                    }
                                                />

                                                <button
                                                    type="button"
                                                    className="btn-outline !px-3 !py-2 justify-center"
                                                    onClick={() => setQty((q) => clampQty(Number(q || 0) + 1))}
                                                    disabled={
                                                        !canOrder ||
                                                        (available > 0 && qty >= available) ||
                                                        addToCartMut.isLoading ||
                                                        placeOrderMut.isLoading
                                                    }
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <p className="mt-2 text-xs text-gray-500">
                                                {available > 0
                                                    ? `You can order between ${money(minQ)} and ${money(
                                                        available
                                                    )} ${unit}.`
                                                    : "Out of stock."}
                                            </p>
                                        </div>

                                        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <button
                                                type="button"
                                                className="btn-outline w-full inline-flex items-center justify-center gap-2"
                                                disabled={
                                                    !canOrder ||
                                                    addToCartMut.isLoading ||
                                                    placeOrderMut.isLoading
                                                }
                                                onClick={handleAddToCartClick}
                                            >
                                                <ShoppingCart className="w-4 h-4" />
                                                {addToCartMut.isLoading ? "Adding..." : "Add to Cart"}
                                            </button>

                                            <button
                                                type="button"
                                                className="btn-primary w-full inline-flex items-center justify-center gap-2"
                                                disabled={!canOrder || placeOrderMut.isLoading}
                                                onClick={handleOrderNow}
                                            >
                                                <CreditCard className="w-4 h-4" />
                                                {placeOrderMut.isLoading ? "Placing..." : "Order Now"}
                                            </button>

                                            <button
                                                type="button"
                                                className="btn-outline w-full inline-flex items-center justify-center gap-2"
                                                disabled={!canOrder || placeOrderMut.isLoading}
                                                onClick={handleRequestBargain}
                                            >
                                                <Handshake className="w-4 h-4" />
                                                Request Bargain
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <PremiumFarmerCard
                                    farmer={farmer}
                                    onContact={() => {
                                        if (!requireCustomer()) return;
                                        const phone = farmer?.phone
                                            ? String(farmer.phone).replace(/\s+/g, "")
                                            : "";
                                        if (phone) window.location.href = `tel:${phone}`;
                                        else toast.info("Farmer phone not available.");
                                    }}
                                />
                            </div>
                        </div>

                        <div className="h-10" />
                    </>
                )}
            </div>
        </div>
    );
}
