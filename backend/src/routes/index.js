import { Router } from 'express';
import authRoutes from './auth.routes.js';
import itemRoutes from './items.routes.js';
import conversationRoutes from './conversations.routes.js';
import accountRoutes from './account.routes.js';
import { listCategories } from '../controllers/items.controller.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ ok: true }));
router.get('/categories', listCategories);
router.use('/auth', authRoutes);
router.use('/items', itemRoutes);
router.use('/conversations', conversationRoutes);
router.use('/account', accountRoutes);

export default router;
