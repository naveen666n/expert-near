"use strict";
/**
 * Expert Near - Payment Routes (Placeholder)
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
// TODO: Implement payment routes
router.get('/', (req, res) => {
    res.status(501).json({
        success: false,
        message: 'Payment routes not implemented yet'
    });
});
exports.default = router;
//# sourceMappingURL=payment.routes.js.map