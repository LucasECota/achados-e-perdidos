import { Router } from 'express';
import * as items from '../controllers/items.controller.js';
import { startConversation, messageSchema } from '../controllers/conversations.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';
import { validate } from '../middlewares/validate.js';

const router = Router();

// Todas as rotas de itens exigem login (sistema restrito à comunidade acadêmica)
router.use(requireAuth);

router.get('/', validate(items.listQuerySchema, 'query'), items.listItems);
router.get('/:id', items.getItem);
router.post('/', upload.single('image'), validate(items.itemSchema), items.createItem);
router.patch('/:id', upload.single('image'), validate(items.itemUpdateSchema), items.updateItem);
router.delete('/:id', items.deleteItem);
router.post('/:itemId/conversations', validate(messageSchema), startConversation);

export default router;
