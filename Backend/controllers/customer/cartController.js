// controllers/customer/cartController.js
const mongoose = require("mongoose");
const Cart = require("../../models/Cart");
const Product = require("../../models/Product");
const Order = require("../../models/Order");

/**
 * Helpers
 */
const normalizeInt = (v) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return null;
    return Math.trunc(n);
};

const recalcCartTotal = (cart) => {
    cart.totalAmount = (cart.items || []).reduce((sum, it) => sum + Number(it.totalPrice || 0), 0);
};

const safeId = (id) => mongoose.Types.ObjectId.isValid(id);

const pickDeliveryInfo = (deliveryInfo) => ({
    address: String(deliveryInfo?.address || "").trim(),
    contactPhone: String(deliveryInfo?.contactPhone || "").trim(),
    contactName: deliveryInfo?.contactName ? String(deliveryInfo.contactName).trim() : undefined,
    instructions: deliveryInfo?.instructions ? String(deliveryInfo.instructions).trim() : undefined,
});

/**
 * POST /api/.../cart/add
 * body: { productId, quantity, mode?: "set" | "inc" }
 * - mode "inc" (default): adds quantity to existing
 * - mode "set": sets absolute quantity
 */
exports.addToCart = async (req, res) => {
    try {
        const customerId = req.user._id;
        const { productId, quantity, mode } = req.body;

        if (!safeId(productId)) {
            return res.status(400).json({ success: false, message: "Invalid product ID" });
        }

        const qtyInt = normalizeInt(quantity);
        if (qtyInt === null || qtyInt === 0) {
            return res.status(400).json({ success: false, message: "Quantity must be a non-zero number" });
        }

        const safeMode = mode === "set" ? "set" : "inc";

        const product = await Product.findOne({ _id: productId, status: "approved" }).select(
            "pricePerUnit quantityAvailable minQuantity farmer status name unit"
        );

        if (!product) {
            return res.status(404).json({ success: false, message: "Product not available" });
        }

        const minQ = Math.max(1, Number(product.minQuantity || 1));
        const stock = Math.max(0, Number(product.quantityAvailable || 0));
        const unitPrice = Math.max(0, Number(product.pricePerUnit || 0));

        // cart fetch/create
        let cart = await Cart.findOne({ customer: customerId });
        if (!cart) cart = new Cart({ customer: customerId, items: [], totalAmount: 0 });

        const idx = cart.items.findIndex((it) => it.product.toString() === String(productId));
        const prevQty = idx > -1 ? Number(cart.items[idx].quantity || 0) : 0;

        let nextQty = safeMode === "set" ? qtyInt : prevQty + qtyInt;

        if (nextQty <= 0) {
            return res.status(400).json({ success: false, message: "Quantity must be greater than 0" });
        }

        if (nextQty < minQ) {
            return res.status(400).json({
                success: false,
                message: `Minimum quantity is ${minQ}`,
                meta: { minQuantity: minQ },
            });
        }

        if (nextQty > stock) {
            return res.status(400).json({
                success: false,
                message: `Only ${stock} available in stock`,
                meta: { available: stock },
            });
        }

        const totalPrice = nextQty * unitPrice;

        if (idx > -1) {
            cart.items[idx].quantity = nextQty;
            cart.items[idx].unitPrice = unitPrice; // keep in sync
            cart.items[idx].totalPrice = totalPrice;
            cart.items[idx].farmer = product.farmer;
        } else {
            cart.items.push({
                product: product._id,
                farmer: product.farmer,
                quantity: nextQty,
                unitPrice,
                totalPrice,
            });
        }

        recalcCartTotal(cart);
        await cart.save();

        return res.status(200).json({
            success: true,
            message: safeMode === "set" ? "Cart updated" : "Item added to cart",
            data: cart,
        });
    } catch (error) {
        console.error("addToCart:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

/**
 * GET /api/.../cart/me
 */
exports.getMyCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ customer: req.user._id })
            .populate({
                path: "items.product",
                select: "name images unit pricePerUnit quantityAvailable minQuantity location status farmer",
            })
            .populate({
                path: "items.farmer",
                select: "username phone location",
            });

        if (!cart) {
            return res.status(200).json({ success: true, data: { items: [], totalAmount: 0 } });
        }

        // ✅ fallback: recompute totals (do NOT save in GET)
        cart.items = (cart.items || []).map((it) => {
            const qty = Number(it.quantity || 0);
            const unitPrice = Number(it.unitPrice || 0);
            it.totalPrice = qty * unitPrice;
            return it;
        });
        recalcCartTotal(cart);

        return res.status(200).json({ success: true, data: cart });
    } catch (error) {
        console.error("getMyCart:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

/**
 * DELETE /api/.../cart/remove/:productId
 */
exports.removeFromCart = async (req, res) => {
    try {
        const customerId = req.user._id;
        const { productId } = req.params;

        if (!safeId(productId)) {
            return res.status(400).json({ success: false, message: "Invalid product ID" });
        }

        const cart = await Cart.findOne({ customer: customerId });
        if (!cart) return res.status(404).json({ success: false, message: "Cart not found" });

        const before = cart.items.length;
        cart.items = cart.items.filter((it) => it.product.toString() !== String(productId));

        if (cart.items.length === before) {
            return res.status(404).json({ success: false, message: "Item not found in cart" });
        }

        recalcCartTotal(cart);

        if (cart.items.length === 0) {
            await Cart.findByIdAndDelete(cart._id);
            return res.status(200).json({
                success: true,
                message: "Item removed and cart cleared",
                data: { items: [], totalAmount: 0 },
            });
        }

        await cart.save();
        return res.status(200).json({ success: true, message: "Item removed from cart", data: cart });
    } catch (error) {
        console.error("removeFromCart:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

/**
 * DELETE /api/.../cart/clear
 */
exports.clearCart = async (req, res) => {
    try {
        const customerId = req.user._id;
        await Cart.findOneAndDelete({ customer: customerId });
        return res.status(200).json({ success: true, message: "Cart cleared successfully" });
    } catch (error) {
        console.error("clearCart:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

/**
 * POST /api/.../cart/checkout
 * body: {
 *   deliveryInfo: { address, contactPhone, contactName?, instructions? },
 *   productIds?: string[]   // optional: checkout only selected productIds
 * }
 *
 * ✅ Strong restrictions:
 * - validates selected productIds
 * - re-check product status/stock
 * - recompute unitPrice/totalPrice from Product (never trust cart totals)
 * - atomic stock decrease using updateOne with $gte condition
 * - remove ordered items from cart (FIXED for populated/unpopulated)
 */
exports.placeOrderFromCart = async (req, res) => {
    try {
        const buyerId = req.user._id;
        const { deliveryInfo, productIds } = req.body;

        const di = pickDeliveryInfo(deliveryInfo);
        if (!di.address || !di.contactPhone) {
            return res.status(400).json({ success: false, message: "Delivery information is required" });
        }

        let selectedSet = null;
        if (Array.isArray(productIds) && productIds.length > 0) {
            const valid = productIds.filter((id) => safeId(id)).map(String);
            selectedSet = new Set(valid);
            if (selectedSet.size === 0) {
                return res.status(400).json({ success: false, message: "No valid productIds provided" });
            }
        }

        const cart = await Cart.findOne({ customer: buyerId }).populate("items.product");
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ success: false, message: "Cart is empty" });
        }

        let itemsToOrder = cart.items;
        if (selectedSet) {
            itemsToOrder = cart.items.filter((it) => selectedSet.has(it.product?._id?.toString()));
        }

        if (!itemsToOrder || itemsToOrder.length === 0) {
            return res.status(400).json({ success: false, message: "No valid items selected" });
        }

        const orders = [];

        for (const item of itemsToOrder) {
            const productDoc = item.product;

            if (!productDoc || productDoc.status !== "approved") {
                return res.status(400).json({
                    success: false,
                    message: `Product ${productDoc?.name || ""} is not available`,
                });
            }

            const qty = Number(item.quantity || 0);
            const minQ = Math.max(1, Number(productDoc.minQuantity || 1));

            if (!Number.isFinite(qty) || qty <= 0) {
                return res.status(400).json({ success: false, message: "Invalid cart quantity found" });
            }
            if (qty < minQ) {
                return res.status(400).json({
                    success: false,
                    message: `Minimum quantity for ${productDoc.name} is ${minQ}`,
                });
            }

            // ✅ fresh product read (latest stock/price)
            const fresh = await Product.findOne({ _id: productDoc._id, status: "approved" }).select(
                "pricePerUnit quantityAvailable farmer name minQuantity unit status"
            );
            if (!fresh) {
                return res
                    .status(400)
                    .json({ success: false, message: `Product ${productDoc.name} is not available` });
            }

            const stock = Math.max(0, Number(fresh.quantityAvailable || 0));
            if (qty > stock) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${fresh.name}. Only ${stock} left.`,
                    meta: { productId: String(fresh._id), available: stock },
                });
            }

            // ✅ atomic decrement (prevents oversell)
            const dec = await Product.updateOne(
                { _id: fresh._id, quantityAvailable: { $gte: qty }, status: "approved" },
                { $inc: { quantityAvailable: -qty } }
            );

            if (!dec || dec.modifiedCount !== 1) {
                const latest = await Product.findById(fresh._id).select("quantityAvailable");
                return res.status(400).json({
                    success: false,
                    message: `Stock changed for ${fresh.name}. Please refresh cart.`,
                    meta: { productId: String(fresh._id), available: Number(latest?.quantityAvailable || 0) },
                });
            }

            const unitPrice = Math.max(0, Number(fresh.pricePerUnit || 0));
            const totalPrice = unitPrice * qty;

            const order = new Order({
                product: fresh._id,
                farmer: fresh.farmer,
                buyer: buyerId,
                quantity: qty,
                unitPrice,
                totalPrice,
                deliveryInfo: di,
            });

            await order.save();
            orders.push(order);
        }

        // ✅ FIXED: remove ordered items from cart (populated + unpopulated safe)
        const orderedIds = new Set(
            itemsToOrder
                .map((it) => (it.product?._id ? String(it.product._id) : String(it.product)))
                .filter(Boolean)
        );

        cart.items = cart.items.filter((it) => {
            const id = it.product?._id ? String(it.product._id) : String(it.product);
            return !orderedIds.has(id);
        });

        recalcCartTotal(cart);

        if (cart.items.length === 0) {
            await Cart.findByIdAndDelete(cart._id);
        } else {
            await cart.save();
        }

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            totalOrders: orders.length,
            data: orders,
        });
    } catch (error) {
        console.error("placeOrderFromCart:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};
