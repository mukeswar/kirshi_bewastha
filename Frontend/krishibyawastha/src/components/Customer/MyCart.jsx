// src/pages/MyCart.jsx
import React from "react";
import {
    ArrowLeft,
    Trash2,
    Minus,
    Plus,
    ShoppingCart,
    Package,
    MapPin,
    ShieldCheck,
    Leaf,
    CheckCircle2,
    AlertTriangle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../common/ConfirmModal";
import DeliveryInfoModal from "./Modal/DeliveryInfo";
import { getBackendImageUrl } from "../../utils/backend_image";
import {
    useMyCartQuery,
    useRemoveFromCartMutation,
    useClearCartMutation,
    usePlaceOrderFromCartMutation,
    useAddToCartMutation,
} from "../../hooks/Customer/useCartTan";

const money = (n) => {
    const v = Number(n || 0);
    if (Number.isNaN(v)) return "0";
    return v.toLocaleString("en-NP");
};

const safeText = (v, f = "—") => (v === null || v === undefined || v === "" ? f : v);

const locationToText = (location) => {
    if (!location) return "—";
    if (typeof location === "string") return location;
    const parts = [location?.municipality, location?.district].filter(Boolean);
    return parts.join(", ") || "—";
};

const imgSrc = (p) => {
    const raw =
        p?.images?.[0] ||
        p?.image ||
        p?.thumbnail ||
        p?.photo ||
        "https://via.placeholder.com/800x600?text=No+Image";
    const s = String(raw || "");
    if (!s) return "https://via.placeholder.com/800x600?text=No+Image";
    return s.startsWith("http") ? s : getBackendImageUrl(s.replace(/\\/g, "/"));
};

const getItemUnit = (item) => safeText(item?.product?.unit || item?.unit, "unit");
const getItemName = (item) => safeText(item?.product?.name || item?.name, "Product");
const getItemLocation = (item) => locationToText(item?.product?.location || item?.location);
const getItemFarmerName = (item) =>
    safeText(item?.product?.farmer?.username || item?.product?.farmer?.name, "Farmer");

const getItemProductId = (item) =>
    item?.product?._id || item?.productId || item?.product || item?._id;

const getQty = (item) => {
    const n = Number(item?.quantity ?? item?.qty ?? 0);
    return Number.isFinite(n) ? n : 0;
};

const getPricePerUnit = (item) => {
    const p =
        item?.pricePerUnit ??
        item?.unitPrice ??
        item?.product?.pricePerUnit ??
        item?.product?.unitPrice ??
        0;
    const n = Number(p || 0);
    return Number.isFinite(n) ? n : 0;
};

const getMinQ = (item) => {
    const v = item?.product?.minQuantity ?? item?.minQuantity ?? 1;
    const n = Number(v);
    return Number.isFinite(n) && n >= 1 ? n : 1;
};

const getStock = (item) => {
    const v = item?.product?.quantityAvailable ?? item?.quantityAvailable;
    const n = Number(v);
    if (!Number.isFinite(n)) return null;
    if (n < 0) return null;
    return n;
};

const clamp = (val, min, max) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return min;
    if (typeof max === "number") return Math.max(min, Math.min(n, max));
    return Math.max(min, n);
};

export default function MyCart() {
    const navigate = useNavigate();

    const { items, totalItems, isLoading, isError } = useMyCartQuery();

    const addMut = useAddToCartMutation();
    const removeMut = useRemoveFromCartMutation();
    const clearMut = useClearCartMutation();
    const placeMut = usePlaceOrderFromCartMutation();

    // ✅ IMPORTANT:
    // Your backend addToCart CURRENTLY increments (+= quantity).
    // To make UI "set quantity" work, backend must support mode:"set".
    // If backend updated -> keep "SET". Otherwise use "INCREMENT".
    const BACKEND_MODE = "SET"; // "SET" | "INCREMENT"

    const busy =
        addMut.isLoading || removeMut.isLoading || clearMut.isLoading || placeMut.isLoading;

    // local qty map (server is source of truth after refetch)
    const [qtyById, setQtyById] = React.useState({});

    // selection
    const [selectedIds, setSelectedIds] = React.useState(() => new Set());

    // remove/clear modals
    const [confirmClearOpen, setConfirmClearOpen] = React.useState(false);
    const [confirmRemoveOpen, setConfirmRemoveOpen] = React.useState(false);
    const [pendingRemove, setPendingRemove] = React.useState(null);

    // ✅ delivery modal
    const [deliveryOpen, setDeliveryOpen] = React.useState(false);
    const [deliveryDraft, setDeliveryDraft] = React.useState({
        address: "",
        contactPhone: "",
    });

    // sync selection + qty map when items change (server truth)
    React.useEffect(() => {
        const ids = new Set();
        const serverQty = {};

        (items || []).forEach((it) => {
            const pid = String(getItemProductId(it) || "");
            if (!pid) return;
            ids.add(pid);
            serverQty[pid] = getQty(it);
        });

        setSelectedIds((prev) => {
            const next = new Set();
            prev.forEach((id) => {
                if (ids.has(id)) next.add(id);
            });
            return next;
        });

        setQtyById(serverQty);
    }, [items]);

    const allIds = React.useMemo(() => {
        return (items || []).map((it) => String(getItemProductId(it) || "")).filter(Boolean);
    }, [items]);

    const allSelected = allIds.length > 0 && allIds.every((id) => selectedIds.has(id));

    const toggleSelectAll = () => setSelectedIds(allSelected ? new Set() : new Set(allIds));

    const toggleOne = (id) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const selectedItems = React.useMemo(() => {
        const s = selectedIds;
        return (items || []).filter((it) => s.has(String(getItemProductId(it) || "")));
    }, [items, selectedIds]);

    const selectedSubtotal = React.useMemo(() => {
        return selectedItems.reduce((sum, it) => {
            const pid = String(getItemProductId(it) || "");
            const qty = Number(qtyById[pid] ?? getQty(it));
            return sum + qty * getPricePerUnit(it);
        }, 0);
    }, [selectedItems, qtyById]);

    const selectedTotalItems = React.useMemo(() => {
        return selectedItems.reduce((sum, it) => {
            const pid = String(getItemProductId(it) || "");
            const qty = Number(qtyById[pid] ?? getQty(it));
            return sum + qty;
        }, 0);
    }, [selectedItems, qtyById]);

    const openRemoveOne = (item) => {
        setPendingRemove(item);
        setConfirmRemoveOpen(true);
    };

    const confirmRemoveOne = async () => {
        const pid = getItemProductId(pendingRemove);
        if (!pid) return;

        try {
            await removeMut.mutateAsync(pid);

            setSelectedIds((prev) => {
                const next = new Set(prev);
                next.delete(String(pid));
                return next;
            });

            setQtyById((prev) => {
                const next = { ...prev };
                delete next[String(pid)];
                return next;
            });

            setConfirmRemoveOpen(false);
            setPendingRemove(null);
        } catch { }
    };

    const confirmClearAll = async () => {
        try {
            await clearMut.mutateAsync();
            setSelectedIds(new Set());
            setQtyById({});
            setConfirmClearOpen(false);
        } catch { }
    };

    // ✅ BUG-FREE qty update (clamp + correct backend mode)
    const updateQty = async (item, newQtyRaw) => {
        const pid = String(getItemProductId(item) || "");
        if (!pid) return;

        const minQ = getMinQ(item);
        const stock = getStock(item); // number | null
        const current = Number(qtyById[pid] ?? getQty(item) ?? 0);

        const clamped = clamp(newQtyRaw, minQ, stock ?? undefined);

        // hard block above stock when stock known
        if (typeof stock === "number" && clamped > stock) return;

        setQtyById((prev) => ({ ...prev, [pid]: clamped }));

        try {
            if (BACKEND_MODE === "SET") {
                await addMut.mutateAsync({ productId: pid, quantity: clamped, mode: "set" });
            } else {
                const delta = clamped - current;
                if (delta === 0) return;
                await addMut.mutateAsync({ productId: pid, quantity: delta });
            }
        } catch {
            setQtyById((prev) => ({ ...prev, [pid]: current }));
        }
    };

    // ✅ Checkout opens delivery modal
    const proceedCheckout = () => {
        if (selectedItems.length === 0) return;
        setDeliveryOpen(true);
    };

    // ✅ Place order after delivery modal confirm
    const placeOrderWithDelivery = async ({ deliveryInfo }) => {
        try {
            const productIds = selectedItems
                .map((it) => String(getItemProductId(it) || ""))
                .filter(Boolean);

            const payload = {
                deliveryInfo, // required by backend
                productIds,   // backend filters selected items
            };

            // optional: if your backend also supports items, you can remove productIds
            await placeMut.mutateAsync(payload);

            setSelectedIds(new Set());
            setDeliveryOpen(false);
        } catch { }
    };

    return (
        <div className="min-h-[calc(100vh-80px)]">
            <div
                className="fixed inset-0 -z-10"
                style={{
                    background:
                        "linear-gradient(180deg, rgba(0,174,66,0.14) 0%, rgba(255,255,255,0.92) 40%, rgba(255,255,255,1) 100%)",
                }}
            />

            {/* Remove item confirm */}
            {confirmRemoveOpen && (
                <ConfirmModal
                    title="Remove item?"
                    message={`Remove "${getItemName(pendingRemove)}" from your cart?`}
                    confirmLabel={removeMut.isLoading ? "Removing..." : "Remove"}
                    cancelLabel="Cancel"
                    variant="danger"
                    disableConfirm={removeMut.isLoading}
                    onCancel={() => {
                        if (removeMut.isLoading) return;
                        setConfirmRemoveOpen(false);
                        setPendingRemove(null);
                    }}
                    onConfirm={confirmRemoveOne}
                />
            )}

            {/* Clear cart confirm */}
            {confirmClearOpen && (
                <ConfirmModal
                    title="Clear cart?"
                    message="This will remove all items from your cart."
                    confirmLabel={clearMut.isLoading ? "Clearing..." : "Clear All"}
                    cancelLabel="Cancel"
                    variant="danger"
                    disableConfirm={clearMut.isLoading}
                    onCancel={() => {
                        if (clearMut.isLoading) return;
                        setConfirmClearOpen(false);
                    }}
                    onConfirm={confirmClearAll}
                />
            )}

            {/* ✅ Delivery modal */}
            <DeliveryInfoModal
                open={deliveryOpen}
                loading={placeMut.isLoading}
                defaultValues={deliveryDraft}
                onClose={() => {
                    if (placeMut.isLoading) return;
                    setDeliveryOpen(false);
                }}
                onConfirm={(data) => {
                    setDeliveryDraft({
                        address: data?.deliveryInfo?.address || "",
                        contactPhone: data?.deliveryInfo?.contactPhone || "",
                    });
                    placeOrderWithDelivery(data);
                }}
            />

            <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-10 py-6 md:py-8">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center gap-2 text-sm font-semibold"
                            style={{ color: "var(--primary)" }}
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back
                        </button>

                        <h1 className="mt-3 text-xl md:text-2xl font-semibold text-gray-900 flex items-center gap-2">
                            <ShoppingCart className="w-6 h-6 text-[var(--primary)]" />
                            My Cart
                        </h1>
                        <p className="mt-1 text-sm text-gray-600">
                            Review fresh produce, adjust quantities, and checkout securely.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                        <span className="badge-soft border border-gray-200 bg-white text-gray-700 inline-flex items-center gap-2">
                            <Package className="w-4 h-4 text-gray-500" />
                            Items: <span className="font-semibold">{money(totalItems)}</span>
                        </span>

                        <button
                            type="button"
                            className="btn-outline inline-flex items-center gap-2"
                            disabled={busy || (items || []).length === 0}
                            onClick={() => setConfirmClearOpen(true)}
                        >
                            <Trash2 className="w-4 h-4" />
                            Clear Cart
                        </button>

                        <button
                            type="button"
                            className="btn-primary inline-flex items-center gap-2"
                            disabled={busy || selectedItems.length === 0}
                            onClick={proceedCheckout}
                        >
                            <CheckCircle2 className="w-4 h-4" />
                            Checkout Selected
                        </button>
                    </div>
                </div>

                {/* Loading/Error */}
                {isLoading && (
                    <div className="mt-6 card p-10 text-center text-gray-500">Loading your cart…</div>
                )}
                {!isLoading && isError && (
                    <div className="mt-6 card p-10 text-center text-red-500">Failed to load cart.</div>
                )}

                {!isLoading && !isError && (
                    <>
                        {(items || []).length === 0 ? (
                            <div className="mt-6 card p-10 text-center">
                                <div className="mx-auto w-14 h-14 rounded-2xl border border-emerald-200 bg-emerald-50 flex items-center justify-center">
                                    <Leaf className="w-7 h-7 text-[var(--primary)]" />
                                </div>
                                <h3 className="mt-4 text-lg font-semibold text-gray-900">Your cart is empty</h3>
                                <p className="mt-1 text-sm text-gray-600">
                                    Add products from local farmers and checkout when ready.
                                </p>
                                <button
                                    type="button"
                                    className="btn-primary mt-5"
                                    onClick={() => navigate("/all-products")}
                                >
                                    Browse Products
                                </button>
                            </div>
                        ) : (
                            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                                {/* Items */}
                                <div className="lg:col-span-8 space-y-4">
                                    {/* Select all */}
                                    <div className="card p-4">
                                        <div className="flex items-center justify-between gap-3 flex-wrap">
                                            <label className="inline-flex items-center gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={allSelected}
                                                    onChange={toggleSelectAll}
                                                    className="w-5 h-5 accent-emerald-600"
                                                    disabled={busy}
                                                />
                                                <div>
                                                    <p className="text-sm font-semibold text-gray-900">Select all</p>
                                                    <p className="text-xs text-gray-500">Choose items you want to checkout</p>
                                                </div>
                                            </label>

                                            <div className="text-sm text-gray-700">
                                                Selected: <span className="font-semibold">{money(selectedTotalItems)}</span>{" "}
                                                items • Rs. <span className="font-semibold">{money(selectedSubtotal)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {(items || []).map((it) => {
                                        const pid = String(getItemProductId(it) || "");
                                        const checked = selectedIds.has(pid);

                                        const name = getItemName(it);
                                        const unit = getItemUnit(it);

                                        const minQ = getMinQ(it);
                                        const stock = getStock(it);

                                        const qty = Number(qtyById[pid] ?? getQty(it));
                                        const ppu = getPricePerUnit(it);
                                        const lineTotal = qty * ppu;

                                        const canMinus = qty > minQ;
                                        const canPlus = typeof stock === "number" ? qty < stock : false;

                                        return (
                                            <div key={pid} className="card p-4">
                                                <div className="flex items-start gap-4">
                                                    <div className="pt-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() => toggleOne(pid)}
                                                            className="w-5 h-5 accent-emerald-600"
                                                            disabled={busy}
                                                            aria-label={`Select ${name}`}
                                                        />
                                                    </div>

                                                    <div className="w-24 h-20 rounded-2xl border border-gray-100 overflow-hidden bg-white shrink-0">
                                                        <img
                                                            src={imgSrc(it?.product || it)}
                                                            alt={name}
                                                            className="w-full h-full object-cover"
                                                            loading="lazy"
                                                        />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div className="min-w-0">
                                                                <p className="text-sm font-semibold text-gray-900 truncate">{name}</p>

                                                                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-600">
                                                                    <span className="badge-soft border border-emerald-200 bg-emerald-50 text-emerald-700 inline-flex items-center gap-1.5">
                                                                        <Leaf className="w-3.5 h-3.5" />
                                                                        Fresh from {getItemFarmerName(it)}
                                                                    </span>

                                                                    <span className="inline-flex items-center gap-1.5 text-gray-500">
                                                                        <MapPin className="w-3.5 h-3.5" />
                                                                        {getItemLocation(it)}
                                                                    </span>

                                                                    <span className="text-gray-300">•</span>
                                                                    <span className="text-gray-500">
                                                                        Min: <span className="font-semibold">{money(minQ)}</span> {unit}
                                                                    </span>

                                                                    <span className="text-gray-300">•</span>
                                                                    {stock === null ? (
                                                                        <span className="inline-flex items-center gap-1.5 text-amber-700">
                                                                            <AlertTriangle className="w-3.5 h-3.5" />
                                                                            Stock not loaded
                                                                        </span>
                                                                    ) : (
                                                                        <span className="text-gray-500">
                                                                            Stock: <span className="font-semibold">{money(stock)}</span> {unit}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <button
                                                                type="button"
                                                                className="w-10 h-10 rounded-xl border border-gray-200 bg-white inline-flex items-center justify-center hover:bg-gray-50"
                                                                disabled={busy}
                                                                onClick={() => openRemoveOne(it)}
                                                                aria-label="Remove item"
                                                                title="Remove"
                                                            >
                                                                <Trash2 className="w-5 h-5 text-gray-600" />
                                                            </button>
                                                        </div>

                                                        <div className="mt-4 flex items-end justify-between gap-4 flex-wrap">
                                                            {/* Qty controls */}
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    className="btn-outline !px-3 !py-2"
                                                                    disabled={busy || !canMinus}
                                                                    onClick={() => updateQty(it, qty - 1)}
                                                                    aria-label="Decrease quantity"
                                                                >
                                                                    <Minus className="w-4 h-4" />
                                                                </button>

                                                                <div className="min-w-[96px]">
                                                                    <input
                                                                        className="input-base !bg-white text-center"
                                                                        type="number"
                                                                        min={minQ}
                                                                        max={typeof stock === "number" ? stock : undefined}
                                                                        value={qty}
                                                                        disabled={busy}
                                                                        onChange={(e) => updateQty(it, e.target.value)}
                                                                    />
                                                                    <p className="mt-1 text-[11px] text-gray-500 text-center">
                                                                        Qty ({unit})
                                                                    </p>
                                                                </div>

                                                                <button
                                                                    type="button"
                                                                    className="btn-outline !px-3 !py-2"
                                                                    disabled={busy || !canPlus}
                                                                    onClick={() => updateQty(it, qty + 1)}
                                                                    aria-label="Increase quantity"
                                                                >
                                                                    <Plus className="w-4 h-4" />
                                                                </button>
                                                            </div>

                                                            {/* Price */}
                                                            <div className="text-right">
                                                                <p className="text-xs text-gray-500">Price</p>
                                                                <p className="text-sm font-semibold text-gray-900">
                                                                    Rs. {money(ppu)}{" "}
                                                                    <span className="text-xs text-gray-500 font-medium">/{unit}</span>
                                                                </p>
                                                                <p className="mt-1 text-sm text-gray-700">
                                                                    Line total: <span className="font-semibold">Rs. {money(lineTotal)}</span>
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3 text-xs text-gray-700 inline-flex items-center gap-2">
                                                            <ShieldCheck className="w-4 h-4 text-[var(--primary)]" />
                                                            Quality checked at pickup • Safe packaging
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Summary */}
                                <div className="lg:col-span-4 space-y-4">
                                    <div className="card p-5">
                                        <p className="text-sm font-semibold text-gray-900">Order Summary</p>
                                        <p className="mt-1 text-xs text-gray-500">Calculated from selected items.</p>

                                        <div className="mt-4 space-y-3 text-sm">
                                            <div className="flex items-center justify-between">
                                                <span className="text-gray-600">Selected items</span>
                                                <span className="font-semibold text-gray-900">{money(selectedTotalItems)}</span>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="text-gray-600">Subtotal</span>
                                                <span className="font-semibold text-gray-900">Rs. {money(selectedSubtotal)}</span>
                                            </div>

                                            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                                                <span className="text-gray-700 font-semibold">Estimated total</span>
                                                <span className="text-[var(--primary)] font-semibold text-lg">
                                                    Rs. {money(selectedSubtotal)}
                                                </span>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            className="btn-primary w-full mt-5 inline-flex items-center justify-center gap-2"
                                            disabled={busy || selectedItems.length === 0}
                                            onClick={proceedCheckout}
                                        >
                                            <CheckCircle2 className="w-4 h-4" />
                                            {placeMut.isLoading ? "Placing order..." : "Checkout Selected"}
                                        </button>

                                        <button
                                            type="button"
                                            className="btn-outline w-full mt-3"
                                            disabled={busy}
                                            onClick={() => navigate("/all-products")}
                                        >
                                            Continue Shopping
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}

                <div className="h-10" />
            </div>
        </div>
    );
}
