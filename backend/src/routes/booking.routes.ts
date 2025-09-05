/**
 * Expert Near - Booking Routes (Placeholder)
 */

import { Router } from 'express';

const router = Router();

// TODO: Implement booking routes
router.get('/', (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Booking routes not implemented yet'
  });
});

export default router;