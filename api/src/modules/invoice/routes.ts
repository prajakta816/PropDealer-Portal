import { Router } from 'express';
import {
    authenticateToken,
    authorizeRole,
} from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { ROLES } from '../../constants/roles.js';
import {
    createInvoiceSchema,
    invoiceIdParamSchema,
    listInvoicesQuerySchema,
    markInvoicePaidSchema,
} from './validation.js';
import {
    create,
    getAll,
    getById,
    getEligibleRequests,
    markPaid,
} from './controller.js';

const router = Router();

router.use(authenticateToken);

router.get(
    '/',
    authorizeRole(ROLES.ADMIN, ROLES.COMMISSION_MANAGER, ROLES.AGENT),
    validate(listInvoicesQuerySchema, 'request'),
    getAll,
);

// this route must be before /:id otherwise express thinks 'eligible-requests' is an id
router.get(
    '/eligible-requests',
    authorizeRole(ROLES.ADMIN, ROLES.COMMISSION_MANAGER),
    getEligibleRequests,
);

router.get(
    '/:id',
    authorizeRole(ROLES.ADMIN, ROLES.COMMISSION_MANAGER, ROLES.AGENT),
    validate(invoiceIdParamSchema, 'request'),
    getById,
);

router.post(
    '/',
    authorizeRole(ROLES.ADMIN, ROLES.COMMISSION_MANAGER),
    validate(createInvoiceSchema),
    create,
);

router.patch(
    '/:id/pay',
    authorizeRole(ROLES.ADMIN, ROLES.COMMISSION_MANAGER),
    validate(invoiceIdParamSchema, 'request'),
    validate(markInvoicePaidSchema),
    markPaid,
);

export default router;