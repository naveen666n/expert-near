"use strict";
/**
 * Expert Near - User Routes (Placeholder)
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
// TODO: Implement user routes
router.get('/', (_req, res) => {
    res.status(501).json({
        success: false,
        message: 'User routes not implemented yet'
    });
});
exports.default = router;
//# sourceMappingURL=user.routes.js.map