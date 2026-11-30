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
  listCommissionRequestsQuerySchema,
  reviewCommissionRequestSchema,
} from './validation.js';
import {
  create,
  getMyRequests,
  getAll,
  getById,
  review,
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
  validate(listCommissionRequestsQuerySchema, 'request'),
  getMyRequests,
);

router.get(
  '/',
  authorizeRole(ROLES.COMMISSION_MANAGER, ROLES.ADMIN),
  validate(listCommissionRequestsQuerySchema, 'request'),
  getAll,
);

router.get(
  '/:id',
  authorizeRole(ROLES.AGENT, ROLES.COMMISSION_MANAGER, ROLES.ADMIN),
  validate(commissionRequestIdParamSchema, 'request'),
  getById,
);

router.patch(
  '/:id/review',
  authorizeRole(ROLES.COMMISSION_MANAGER),
  validate(commissionRequestIdParamSchema, 'request'),
  validate(reviewCommissionRequestSchema),
  review,
);

export default router;