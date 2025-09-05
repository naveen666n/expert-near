/**
 * Expert Near - Expert Routes (Placeholder)
 */

import { Router } from 'express';

const router = Router();

// TODO: Implement expert routes
router.get('/', (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Expert routes not implemented yet'
  });
});

export default router;