import React from "react";
import { X, Handshake, Minus, Plus } from "lucide-react";

const money = (n) => {
    const v = Number(n || 0);
    if (Number.isNaN(v)) return "0";
    return v.toLocaleString("en-NP");
};

const clamp = (v, min, max) => Math.min(Math.max(Number(v || 0), min), max);

export default function BargainModal({
    open,
    onClose,
    onConfirm,
    loading = false,

    basePrice = 0,
    unit = "unit",

    // Optional control for range
    minFactor = 0.5, // 50% of base
    maxFactor = 1.5, // 150% of base
    step = 1,

    defaultMessage = "",
}) {
    if (!open) return null;

    const base = Math.max(0, Number(basePrice || 0));
    const min = Math.max(step, Math.floor(base * minFactor));
    const max = Math.max(min + step, Math.ceil(base * maxFactor));

    const [offer, setOffer] = React.useState(base || min);
    const [message, setMessage] = React.useState(defaultMessage);

    React.useEffect(() => {
        if (open) {
            setOffer(base || min);
            setMessage(defaultMessage || "");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, basePrice]);

    const changeOffer = (next) => setOffer(clamp(next, min, max));

    const canSubmit = !loading && Number(offer) > 0;

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center px-4">
            {/* Backdrop */}
            <button
                type="button"
                className="absolute inset-0 bg-black/40"
                onClick={() => !loading && onClose?.()}
                aria-label="Close modal backdrop"
            />

            {/* Modal */}
            <div className="relative w-full max-w-lg card p-5 md:p-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <Handshake className="w-5 h-5 text-[var(--primary)]" />
                            Request Bargain
                        </h3>
                        <p className="mt-1 text-sm text-gray-600">
                            Choose your offer price per {unit} and optionally add a message.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="w-10 h-10 rounded-xl border border-gray-200 bg-white inline-flex items-center justify-center hover:bg-gray-50"
                        onClick={() => !loading && onClose?.()}
                        disabled={loading}
                        aria-label="Close"
                    >
                        <X className="w-5 h-5 text-gray-700" />
                    </button>
                </div>

                {/* Offer summary */}
                <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-4">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-gray-500">Current Offer</p>
                        <p className="text-base font-semibold text-gray-900">
                            Rs. {money(offer)} <span className="text-xs text-gray-500">/{unit}</span>
                        </p>
                    </div>

                    <div className="mt-3 grid grid-cols-[44px_1fr_44px] gap-2 items-center">
                        <button
                            type="button"
                            className="w-11 h-11 rounded-xl border border-gray-200 bg-white inline-flex items-center justify-center hover:bg-gray-50"
                            onClick={() => changeOffer(Number(offer) - step)}
                            disabled={loading || offer <= min}
                            aria-label="Decrease offer"
                        >
                            <Minus className="w-4 h-4 text-gray-700" />
                        </button>

                        <input
                            type="range"
                            min={min}
                            max={max}
                            step={step}
                            value={offer}
                            onChange={(e) => changeOffer(e.target.value)}
                            disabled={loading}
                            className="w-full"
                        />

                        <button
                            type="button"
                            className="w-11 h-11 rounded-xl border border-gray-200 bg-white inline-flex items-center justify-center hover:bg-gray-50"
                            onClick={() => changeOffer(Number(offer) + step)}
                            disabled={loading || offer >= max}
                            aria-label="Increase offer"
                        >
                            <Plus className="w-4 h-4 text-gray-700" />
                        </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-gray-500">
                        <span>Min: Rs. {money(min)}</span>
                        <span>Base: Rs. {money(base)}</span>
                        <span>Max: Rs. {money(max)}</span>
                    </div>

                    <div className="mt-3">
                        <label className="text-xs font-semibold text-gray-600">Message (optional)</label>
                        <textarea
                            className="input-base !bg-white mt-1 min-h-[90px]"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="e.g., I’m buying in bulk. Can you reduce price a little?"
                            disabled={loading}
                        />
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-5 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        className="btn-outline"
                        onClick={() => !loading && onClose?.()}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="btn-primary"
                        disabled={!canSubmit}
                        onClick={() =>
                            onConfirm?.({
                                offeredPricePerUnit: Number(offer),
                                message: String(message || "").trim(),
                            })
                        }
                    >
                        {loading ? "Please wait..." : "Continue"}
                    </button>
                </div>
            </div>
        </div>
    );
}
