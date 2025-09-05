/**
 * Expert Near - Payment Routes (Placeholder)
 */

import { Router } from 'express';

const router = Router();

// TODO: Implement payment routes
router.get('/', (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Payment routes not implemented yet'
  });
});

export default router;