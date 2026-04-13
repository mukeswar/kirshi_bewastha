// src/components/CartCountButton.jsx
import React from "react";
import { ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useMyCartQuery } from "../../../hooks/Customer/useCartTan";

const CartCountButton = () => {
    const navigate = useNavigate();

    // ✅ Hook runs ONLY when this component is rendered
    const cartQ = useMyCartQuery();

    // ✅ Adjust this line to match your API shape:
    // Option A: if response is { totalItems: number }
    const cartCount = Number(cartQ?.data?.totalItems ?? cartQ?.totalItems ?? 0);

    // Option B (if response is { items: [] })
    // const cartCount = Number(cartQ?.data?.items?.length ?? 0);

    return (
        <button
            type="button"
            className="relative rounded-full p-2 border border-emerald-100 hover:border-emerald-300 hover:bg-emerald-50 transition-all"
            onClick={() => navigate("/customer/cart")}
        >
            <ShoppingCart className="w-5 h-5 text-[var(--primary)]" />
            <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] rounded-full px-1.5">
                {cartCount}
            </span>
        </button>
    );
};

export default CartCountButton;
