import {
  type Request,
  type Response,
  type NextFunction,
} from "express";

import { getCurrentUserService, loginService,updateProfileService} from "./auth.service.js";
import { loginInput, UpdateProfileInput } from "./auth.validation.js";

import { MESSAGES } from '../../constants/messages.js';
import { StatusCodes } from "http-status-codes";

// const COOKIE_MAX_AGE = 86400000;

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const logindata = req.body as loginInput

    const result = await loginService(logindata);

    // tried cookie approach but using localStorage for now
    // res.cookie('accessToken', result.token, {
    //   httpOnly: true,
    //   sameSite: 'lax',
    //   maxAge: COOKIE_MAX_AGE,
    //   path: '/'
    // });

    return res.status(StatusCodes.OK).json({
      statusCode: StatusCodes.OK,
      token: result.token,
      tokenType: result.tokenType,
      message: MESSAGES.SUCCESS.LOGIN_SUCCESS,
      expiresIn: result.expiresIn,
      data: result.data
    });
  } catch (error) {
    if (
      error instanceof Error &&
      'statusCode' in error &&
      typeof error.statusCode === 'number'
    ) {
      const statusCode = error.statusCode;
      // also tried clearing cookie on 401 but removed
      // if (statusCode ===StatusCodes.UNAUTHORIZED) {     
      //    res.clearCookie('accessToken', {
      //    httpOnly: true,
      //    sameSite: 'lax',
      //    path: '/',
      //    });
      // }

      return res.status(statusCode).json({
        success: false,
        statusCode,
        message:
          statusCode === StatusCodes.UNAUTHORIZED
            ? MESSAGES.ERROR.INVALID_CREDENTIALS
            : MESSAGES.ERROR.AUTH_CONFIG_ERROR,
      });
    }

    return next(error);
  }
}

export const getCurrentUser = async ( req: Request, res: Response, next: NextFunction ) => {
  try {
    if (!req.user?.id) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success:false,
        message: MESSAGES.ERROR.NOT_AUTHENTICATED,
      });
    }
  
    const userData = await getCurrentUserService(req.user.id);
    return res.status(StatusCodes.OK).json({
      success:true,
      message: MESSAGES.SUCCESS.USERS_RETRIEVED,
      data:userData
    });
  } catch (error) {
    return next(error);
  }
};

export const updateProfile = async ( req: Request , res: Response , next: NextFunction)=>{
  try{
    if(!req.user?.id){
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.ERROR.NOT_AUTHENTICATED,
      });
    }

    const input = req.body as UpdateProfileInput
    const result = await updateProfileService(req.user.id , input);

    return res.status(StatusCodes.OK).json({
      success: true,
      message : "Profile updated successfully",
      data: result.data
    });
    }catch(error){
      if (
      error instanceof Error &&
      'statusCode' in error &&
      typeof error.statusCode === 'number'
    ) {
      return res.status(error.statusCode).json({
        success: false,
        statusCode: error.statusCode,
        message: error.message,
      });
    }

    return next(error);
  }
}