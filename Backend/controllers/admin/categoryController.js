const Category = require('../../models/Category');
const slugify = require("slugify");

// Add new category (Admin)
exports.addCategory = async (req, res) => {
    try {
        const { name, description, color, nutritionTags } = req.body;

        // generate slug
        const slug = slugify(name, { lower: true });

        // check duplicate name or slug
        const exists = await Category.findOne({ slug });
        if (exists) {
            return res.status(400).json({
                success: false,
                message: "Category already exists"
            });
        }

        const category = new Category({
            name,
            slug,
            description,
            color,
            meta: { nutritionTags },
            createdBy: req.user._id
        });

        const saved = await category.save();

        return res.status(201).json({
            success: true,
            message: "Category created",
            data: saved
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, color, nutritionTags } = req.body;

        let updateData = { description, color };

        // update slug if name changed
        if (name) {
            updateData.name = name;
            updateData.slug = slugify(name, { lower: true });

            // check duplicate slug against other categories
            const taken = await Category.findOne({
                slug: updateData.slug,
                _id: { $ne: id }
            });

            if (taken) {
                return res.status(400).json({
                    success: false,
                    message: "Another category with same name already exists"
                });
            }
        }

        // ✅ only update nutritionTags if an array is provided
        if (Array.isArray(nutritionTags)) {
            updateData.meta = { nutritionTags };
        }

        const updated = await Category.findByIdAndUpdate(id, updateData, {
            new: true
        });

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category updated",
            data: updated
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};


exports.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await Category.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category deleted"
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: categories
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};
