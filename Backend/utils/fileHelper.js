const fs = require("fs");
const path = require("path");

exports.deleteFiles = (files = []) => {
    if (!Array.isArray(files)) return;

    files.forEach(filePath => {
        if (!filePath) return;

        const fullPath = path.join(process.cwd(), filePath);

        fs.unlink(fullPath, (err) => {
            if (err) {
                console.log("Failed to delete file:", fullPath);
            }
        });
    });
};
