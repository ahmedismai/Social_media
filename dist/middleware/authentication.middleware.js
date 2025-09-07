"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authentication = void 0;
const error_response_1 = require("../utils/response/error.response");
const token_security_1 = require("../utils/security/token.security");
const authentication = () => {
    return async (req, res, next) => {
        if (!req.headers.authorization) {
            throw new error_response_1.BadRequestException("Validation error", {
                key: "headers",
                issues: [{ path: "authorization", message: "missing authorization" }]
            });
        }
        const { decoded, user } = await (0, token_security_1.decodeToken)({ authorization: req.headers.authorization });
        req.user = user;
        req.decoded = decoded;
        next();
    };
};
exports.authentication = authentication;
