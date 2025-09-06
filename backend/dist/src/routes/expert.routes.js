"use strict";
/**
 * Expert Near - Expert Routes (Placeholder)
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
// TODO: Implement expert routes
router.get('/', (req, res) => {
    res.status(501).json({
        success: false,
        message: 'Expert routes not implemented yet'
    });
});
exports.default = router;
//# sourceMappingURL=expert.routes.js.map