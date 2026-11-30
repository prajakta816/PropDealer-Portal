
import express from 'express';
import cookieParser from 'cookie-parser';

import authRouter from './modules/auth/auth.routes.js';
import usersRouter from './modules/users/users.routes.js';
import masterDataRouter from './modules/masterData/masterData.routes.js';
import buyersRouter from './modules/buyers/routes.js';
import propertiesRouter from './modules/property/routes.js';
import dealsRouter from './modules/deal/routes.js';
import commissionRequestsRouter from './modules/commissionRequest/routes.js';
import dashboardRouter from './modules/dashboard/dashboard.routes.js';
import invoicesRouter from './modules/invoice/routes.js';

import { prisma } from '../prisma/prisma.js';

import { MESSAGES } from './constants/messages.js';
import { StatusCodes } from 'http-status-codes';

import { errorHandler } from './middleware/error.js';

const app = express();

app.use(express.json());
app.use(cookieParser());

// just a test route
app.get('/', (req, res) => {
  res.status(StatusCodes.OK).json({
    status: 'success',
    message: 'hello world',
  });
});

// health check route
app.get('/api/health', (req, res) => {
  res.status(StatusCodes.OK).json({
    status: 'success',
    message: MESSAGES.SUCCESS.SERVER_RUNNING,
  });
});

// check if db is connected
app.get('/api/health/db', async (req, res) => {
  try {
    const users = await prisma.$queryRaw`SELECT 1 AS connected`;

    res.status(StatusCodes.OK).json({
      status: 'success',
      message: 'Database connectivity successful',
      data: users,
    });
  } catch (error) {
    console.error('Database connectivity failed:', error);

    res.status(StatusCodes.SERVICE_UNAVAILABLE).json({
      status: 'error',
      message: 'Database connectivity failed',
    });
  }
});

// user routes
app.use('/api/users', usersRouter);

//auth routes
app.use('/api/auth', authRouter);

//master data routes
app.use('/api/master-data', masterDataRouter);

//buyers routes
app.use('/api/buyers', buyersRouter);

//properties routes
app.use('/api/properties', propertiesRouter);

//deals routes
app.use('/api/deals', dealsRouter);

// commission requests routes
app.use('/api/commission-requests', commissionRequestsRouter);

// dashboard routes
app.use('/api/dashboard', dashboardRouter);
app.use('/api/invoices', invoicesRouter);

// error handler at the end
app.use(errorHandler);

export default app;

