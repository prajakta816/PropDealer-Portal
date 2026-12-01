
import { Router } from 'express';

import {
  createUserSchema,
  updateUserSchema,
  userIdParamSchema,
  listUsersQuerySchema
} from './users.validation.js';
import {
  createUser,
  getAllUsers,
  updateUser,
} from './users.controller.js';


import { validate } from '../../middleware/validate.middleware.js';
import { authenticateToken, authorizeRole } from '../../middleware/auth.middleware.js';

import { ROLES } from '../../constants/roles.js';

const router = Router();

router.get(
  '/',
  authenticateToken,
  authorizeRole(ROLES.ADMIN),
  validate(listUsersQuerySchema, 'request'),
  getAllUsers,
);

router.post(
  '/',
  authenticateToken,
  authorizeRole(ROLES.ADMIN, ROLES.AGENT),
  validate(createUserSchema),
  createUser,
);

router.patch(
  '/:id',
  authenticateToken,
  authorizeRole(ROLES.ADMIN),
  validate(userIdParamSchema, 'request'),
  validate(updateUserSchema),
  updateUser,
);



export default router;
