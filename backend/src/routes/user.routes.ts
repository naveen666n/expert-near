/**
 * Expert Near - User Routes (Placeholder)
 */

import { Router } from 'express';

const router = Router();

// TODO: Implement user routes
router.get('/', (_req, res) => {
  res.status(501).json({
    success: false,
    message: 'User routes not implemented yet'
  });
});

export default router;