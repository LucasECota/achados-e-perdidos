import { Router } from 'express';
import * as conversations from '../controllers/conversations.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', conversations.listConversations);
router.get('/:id', conversations.getConversation);
router.delete('/:id', conversations.deleteConversation);
router.post('/:id/messages', validate(conversations.messageSchema), conversations.sendMessage);

export default router;
