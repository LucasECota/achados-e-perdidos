import { Router } from 'express';
import * as account from '../controllers/account.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', account.getAccount);
router.delete('/', validate(account.deleteAccountSchema), account.deleteAccount);

export default router;
