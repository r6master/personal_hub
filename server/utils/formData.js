const formidable = require("formidable");
const logger = require("./logger")("formData.js");

const parseFormData = (req, isMultiples, maxFileSize) => {
    return new Promise((resolve, reject) => {
        const form = formidable({
            multiples: isMultiples,
            maxFileSize,
        });

        if (!req.is("multipart/form-data")) {
            logger.error("form data parsing failed: not multipart/form-data");
            reject(new Error("form data parsing failed: not multipart/form-data"));
        }

        form.parse(req, (err, fields, files) => {
            if (err) {
                logger.info("form data parsing failed");
                reject(err);
            } else {
                logger.info("form data parsed");
                resolve({ fields, files });
            }
        });
    });
};

module.exports = {
    parseFormData,
};
