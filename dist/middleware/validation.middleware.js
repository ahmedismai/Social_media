"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generalFelid = exports.validation = void 0;
const zod_1 = require("zod");
const error_response_1 = require("../utils/response/error.response");
const validation = (schema) => {
    return (req, res, next) => {
        const validationError = [];
        for (const key of Object.keys(schema)) {
            if (!schema[key])
                continue;
            const validationResult = schema[key]?.safeParse(req[key]);
            if (!validationResult?.success) {
                const errors = validationResult?.error;
                validationError.push({
                    key,
                    issues: errors.issues.map((issue) => {
                        return { message: issue.message, path: issue.path[0] };
                    })
                });
            }
        }
        if (validationError.length) {
            throw new error_response_1.BadRequestException("Validation error", {
                validationError
            });
        }
        return next();
    };
};
exports.validation = validation;
exports.generalFelid = {
    username: zod_1.z.string().min(2).max(20),
    email: zod_1.z.email(),
    otp: zod_1.z.string().regex(/^\d{6}$/),
    password: zod_1.z.string().regex(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/),
    confirmPassword: zod_1.z.string()
};
