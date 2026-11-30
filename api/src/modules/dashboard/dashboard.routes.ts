import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { prisma } from '../../../prisma/prisma.js';
import { authenticateToken } from '../../middleware/auth.middleware.js';
import { ROLES } from '../../constants/roles.js';
import { DEAL_STATUS } from '../../constants/property.js';
import { COMMISSION_REQUEST_STATUS } from '../../constants/commission.js';
import { INVOICE_STATUS } from '../../constants/invoice.js';

const router = Router();

router.use(authenticateToken);

router.get('/stats', async (req, res, next) => {
  try {
    const { id: actorId, role } = req.user!;

    if (role === ROLES.ADMIN) {
      const totalUsers = await prisma.user.count();
      const totalBuyers = await prisma.buyer.count();
      const totalProperties = await prisma.property.count();
      const closedDeals = await prisma.deal.count({
        where: { status: DEAL_STATUS.CLOSED },
      });
      const pendingInvoices = await prisma.invoice.count({
        where: { status: INVOICE_STATUS.PENDING },
      });
      const paidInvoices = await prisma.invoice.count({
        where: { status: INVOICE_STATUS.PAID },
      });

      return res.status(StatusCodes.OK).json({
        success: true,
        message: 'Dashboard stats retrieved successfully',
        data: {
          totalUsers,
          totalBuyers,
          totalProperties,
          closedDeals,
          pendingInvoices,
          paidInvoices,
        },
      });
    }

    if (role === ROLES.AGENT) {
      const totalProperties = await prisma.property.count();
      const myClosedDeals = await prisma.deal.count({
        where: { createdById: actorId, status: DEAL_STATUS.CLOSED },
      });
      const myActiveCommissions = await prisma.commissionRequest.count({
        where: { agentId: actorId, status: COMMISSION_REQUEST_STATUS.ACTIVE },
      });
      const myApprovedCommissions = await prisma.commissionRequest.count({
        where: { agentId: actorId, status: COMMISSION_REQUEST_STATUS.APPROVED },
      });
      const myPendingInvoices = await prisma.invoice.count({
        where: { agentId: actorId, status: INVOICE_STATUS.PENDING },
      });
      const myPaidInvoices = await prisma.invoice.count({
        where: { agentId: actorId, status: INVOICE_STATUS.PAID },
      });

      return res.status(StatusCodes.OK).json({
        success: true,
        message: 'Dashboard stats retrieved successfully',
        data: {
          totalProperties,
          myClosedDeals,
          myActiveCommissions,
          myApprovedCommissions,
          myPendingInvoices,
          myPaidInvoices,
        },
      });
    }

    if (role === ROLES.COMMISSION_MANAGER) {
      const activeCommissions = await prisma.commissionRequest.count({
        where: { status: COMMISSION_REQUEST_STATUS.ACTIVE },
      });
      const approvedCommissions = await prisma.commissionRequest.count({
        where: { status: COMMISSION_REQUEST_STATUS.APPROVED },
      });
      const rejectedCommissions = await prisma.commissionRequest.count({
        where: { status: COMMISSION_REQUEST_STATUS.REJECTED },
      });
      const pendingInvoices = await prisma.invoice.count({
        where: { status: INVOICE_STATUS.PENDING },
      });
      const paidInvoices = await prisma.invoice.count({
        where: { status: INVOICE_STATUS.PAID },
      });

      return res.status(StatusCodes.OK).json({
        success: true,
        message: 'Dashboard stats retrieved successfully',
        data: {
          activeCommissions,
          approvedCommissions,
          rejectedCommissions,
          pendingInvoices,
          paidInvoices,
        },
      });
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Dashboard stats retrieved successfully',
      data: {},
    });
  } catch (error) {
    next(error);
  }
});

export default router;
