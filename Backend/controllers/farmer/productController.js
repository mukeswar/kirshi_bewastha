const Product = require("../../models/Product");
const { deleteFiles } = require("../../utils/fileHelper");

exports.createProduct = async (req, res) => {
    try {
        const farmerId = req.user._id; // Auth middleware stores user info

        const {
            name,
            description,
            category,
            tags,
            quantityAvailable,
            unit,
            minQuantity,
            pricePerUnit,
            location,
            marketPriceReference
        } = req.body;

        // Cloudinary returns full URLs in file.path
        const images = req.files?.map(file => file.path) || [];

        const newProduct = new Product({
            farmer: farmerId,
            name,
            description,
            category,
            tags,
            quantityAvailable,
            unit,
            status: "pending",
            minQuantity,
            pricePerUnit,
            images,
            location,
            marketPriceReference
        });

        const saved = await newProduct.save();

        return res.status(201).json({
            success: true,
            message: "Product submitted for approval",
            data: saved
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Server Error" });
    }
};

// Get all products of farmer
exports.getFarmerProducts = async (req, res) => {
    try {
        const farmerId = req.user._id;

        // Pagination values (default page=1, limit=10)
        let page = parseInt(req.query.page) || 1;
        let limit = parseInt(req.query.limit) || 10;

        // Search query
        const search = req.query.search || "";

        // Optional status filter (approved/pending/rejected)
        const status = req.query.status;

        // Build filter object
        const filter = { farmer: farmerId };

        if (search) {
            filter.$or = [
                { name: new RegExp(search, "i") },
                { tags: { $in: [new RegExp(search, "i")] } },
            ];
        }

        if (status) {
            filter.status = status;
        }

        const total = await Product.countDocuments(filter);

        const products = await Product.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            // 👇 populate category with only slug (and name if you want)
            .populate("category", "slug name color");

        return res.status(200).json({
            success: true,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            data: products,
        });
    } catch (error) {
        console.log(error);
        return res
            .status(500)
            .json({ success: false, message: "Server Error" });
    }
};

// Get single product of farmer
exports.getSingleProduct = async (req, res) => {
    try {
        const farmerId = req.user._id;
        const { id } = req.params;

        const product = await Product.findOne({ _id: id, farmer: farmerId }).populate("category", "slug name color");;

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: product
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server Error" });
    }
};

// Update product (farmer)
exports.updateProduct = async (req, res) => {
    try {
        const farmerId = req.user._id;
        const { id } = req.params;

        const existing = await Product.findOne({ _id: id, farmer: farmerId });
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Product not found or unauthorized"
            });
        }

        let images = existing.images;

        // If new images uploaded
        if (req.files && req.files.length > 0) {
            // delete old images
            deleteFiles(existing.images);

            // save new images
            // Cloudinary returns full URLs in file.path
            images = req.files.map(file => file.path);
        }

        const updateFields = {
            ...req.body,
            images,
            status: "pending" // re-approval required
        };

        const updated = await Product.findByIdAndUpdate(
            id,
            updateFields,
            { new: true }
        );

        return res.status(200).json({
            success: true,
            message: "Product updated and sent for re-approval",
            data: updated
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// Delete product (farmer)
exports.deleteProduct = async (req, res) => {
    try {
        const farmerId = req.user._id;
        const { id } = req.params;

        const product = await Product.findOne({ _id: id, farmer: farmerId });
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found or unauthorized"
            });
        }

        // delete images using helper
        deleteFiles(product.images);

        await Product.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Product and images deleted successfully"
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};
