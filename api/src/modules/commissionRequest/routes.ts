import { Router } from 'express';
import {
  authenticateToken,
  authorizeRole,
} from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { ROLES } from '../../constants/roles.js';
import {
  createCommissionRequestSchema,
  commissionRequestIdParamSchema,
} from './validation.js';
import {
  create,
  getMyRequests,
  getById,
} from './controller.js';

const router = Router();

router.use(authenticateToken);

router.post(
  '/',
  authorizeRole(ROLES.AGENT),
  validate(createCommissionRequestSchema),
  create,
);

router.get(
  '/my',
  authorizeRole(ROLES.AGENT),
  getMyRequests,
);

router.get(
  '/:id',
  authorizeRole(ROLES.AGENT, ROLES.COMMISSION_MANAGER, ROLES.ADMIN),
  validate(commissionRequestIdParamSchema, 'request'),
  getById,
);

export default router;