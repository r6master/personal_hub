const logger = require("./logger")("api_filter.js");
const validate = require("uuid-validate");

const sortKeys = {
    resource: [
        "type",
        "title",
        "description",
        "first_name",
        "size",
        "download_count",
        "like_count",
        "comment_count",
    ],
    content: ["type", "title", "time_created", "first_name"],
    guide: ["type", "title", "time_created", "first_name"],
    user: ["first_name", "time_access", "company_name", "status"],
    company: ["first_name", "name", "plan_name", "user_count", "time_from"],
};

function checkSortKey(table, key) {
    let result = false;

    let sortKey = sortKeys[table];

    if (sortKey.indexOf(key) >= 0) {
        result = true;
    }

    return result;
}

function validateSortKey(table, key) {
    let result = null;

    if (checkSortKey(table, key)) {
        result = key;
    }

    return result;
}

function validateSortOrder(key) {
    let result = null;

    if (key !== "null") {
        result = key;
    }

    return result;
}

function validateFilter(input, isUpperCase) {
    let result = null;

    try {
        if (
            input != "undefined" &&
            input != undefined &&
            input != "null" &&
            input != "NULL" &&
            input != null
        ) {
            //to fix korean consonant discretion
            input = input.normalize("NFC");

            if (isUpperCase === true) {
                result = input.toUpperCase();
            } else if (isUpperCase === false) {
                result = input.toLowerCase();
            } else {
                result = input;
            }
        }
    } catch (e) {
        logger.error("api filter validation error", e.message);
    }

    return result;
}

function validateDefaultValueFilter(input, defaultValue) {
    let result = null;

    try {
        if (
            input === undefined ||
            input === "null" ||
            input === "NULL" ||
            input === null ||
            input === ""
        ) {
            result = defaultValue;
        } else {
            result = input;
        }
    } catch (e) {
        logger.error("api filter validation error", e.message);
    }

    return result;
}

function validateUUIDFilter(input) {
    try {
        return validate(input);
    } catch (e) {
        logger.error("api filter validation error", e.message);
    }
}

function validateBoolFilter(input, defaultValue) {
    let result = null;

    try {
        if (input) {
            if (typeof input === "string") {
                if (input.toLowerCase() == "true") {
                    result = true;
                } else if (input.toLowerCase() == "false") {
                    result = false;
                }
            } else if (typeof input === "boolean") {
                result = input;
            }
        }

        if (result == null && defaultValue != undefined) {
            result = defaultValue;
        }
    } catch (e) {
        logger.error("api filter validation error", e.message);
    }

    return result;
}

function validateTypeFilter(input) {
    let result = null;

    try {
        if (input != undefined && input != "null" && input != null) {
            //FIXME : this logic should be removed after frontside
            //Convertsion old type to new one
            if (input) {
                if (
                    input.toUpperCase() === "AR" ||
                    input.toUpperCase() === "3DA"
                ) {
                    result = "3da";
                } else {
                    result = input.toLowerCase();
                }
            }
        }
    } catch (e) {
        logger.error("api filter validation error", e.message);
    }

    return result;
}

function validateJSON(input) {
    let result = null;

    try {
        result = null;

        if (input !== "null" && input !== undefined) {
            result = input;
        }
    } catch (e) {
        logger.error("api filter validation error", e.message);
    }

    return result;
}

function validatePositiveNumber(value) {
    let number = value ? parseInt(value) : 0;

    if (number < 0 || !Number.isInteger(number)) {
        number = 0;
    }

    return number;
}

function convertArrayForDBParam(originalArray, type) {
    //type: uuid, int, text....
    let result = null;

    try {
        if (
            originalArray != undefined &&
            originalArray != "null" &&
            originalArray != null &&
            originalArray.length > 0
        ) {
            result = originalArray.map((d) => `'${d}'::${type}`);
            result = result.toString();
            result = `ARRAY[${result}]`;
        }
    } catch (e) {
        logger.error("api filter validation error", e.message);
    }

    return result;
}

function IsJsonString(str) {
    try {
        let json = JSON.parse(str);
        return typeof json === "object";
    } catch (e) {
        return false;
    }
}

function checkUUID(input) {
    const regex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return regex.test(input);
}

module.exports = {
    validateFilter,
    validateDefaultValueFilter,
    validateSortKey,
    validateUUIDFilter,
    validateTypeFilter,
    validateBoolFilter,
    validateDefaultValueFilter,
    validateSortOrder,
    validateJSON,
    convertArrayForDBParam,
    IsJsonString,
    validatePositiveNumber,
    checkUUID
};
