const Report = require("../models/Report");
const Order = require("../models/Order");
const Product = require("../models/Product");

// 1. Create a Report (User)
exports.createReport = async (req, res, next) => {
    try {
        const { type, title, description, relatedProduct, relatedOrder } = req.body;

        const newReport = await Report.create({
            reporter: req.user.id,
            reporterRole: req.user.role,
            type,
            title,
            description,
            relatedProduct,
            relatedOrder
        });

        res.status(201).json({
            success: true,
            data: newReport
        });
    } catch (error) {
        next(error);
    }
};

// 2. Get My Reports (User)
exports.getMyReports = async (req, res, next) => {
    try {
        const reports = await Report.find({ reporter: req.user.id })
            .sort("-createdAt");

        res.status(200).json({
            success: true,
            count: reports.length,
            data: reports
        });
    } catch (error) {
        next(error);
    }
};

// 3. Get All Reports (Admin)
exports.getAllReports = async (req, res, next) => {
    try {
        const { status, type } = req.query;
        const filter = {};
        if (status) filter.status = status;
        if (type) filter.type = type;

        const reports = await Report.find(filter)
            .populate("reporter", "name email phone")
            .populate("relatedProduct", "productName")
            .populate("relatedOrder", "_id")
            .sort("-createdAt");

        res.status(200).json({
            success: true,
            count: reports.length,
            data: reports
        });
    } catch (error) {
        next(error);
    }
};

// 4. Update Report Status (Admin)
exports.updateReportStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, resolutionNotes } = req.body;

        const report = await Report.findByIdAndUpdate(
            id,
            {
                status,
                resolutionNotes,
                assignedTo: req.user.id // Admin taking action
            },
            { new: true, runValidators: true }
        );

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found"
            });
        }

        res.status(200).json({
            success: true,
            data: report
        });
    } catch (error) {
        next(error);
    }
};
