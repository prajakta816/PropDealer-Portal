import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { env } from "../../config/env.js";
import { findUserByEmail, findUserById , findUserByIdWithPassword, updateUserProfile} from './auth.repository.js';
import type { loginInput , UpdateProfileInput } from "./auth.validation.js";
import type { LoginServiceResult , CurrentUserServiceResult, UpdateProfileServiceResult } from "./auth.types.js";

import { MESSAGES } from "../../constants/messages.js";
import { StatusCodes } from 'http-status-codes';

const JWT_EXPIRES_IN = '1d';

const DUMMY_HASH = '$2b$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234';

const createAuthError = (message: string, statusCode: number) => {
    const error = new Error(message) as Error & { statusCode: number };
    error.statusCode = statusCode;
    return error;
};

export const loginService = async (loginData: loginInput): Promise<LoginServiceResult> => {
    const user = await findUserByEmail(loginData.email);

    const hashToCompare = user?.passwordHash ?? DUMMY_HASH;
    const isPasswordValid = await bcrypt.compare(loginData.password, hashToCompare);

    if (!user || !isPasswordValid) {
        throw createAuthError(MESSAGES.ERROR.INVALID_CREDENTIALS, StatusCodes.UNAUTHORIZED);
    }

    const token = jwt.sign({ role: user.role }, env.JWT_SECRET, { subject: user.id, expiresIn: JWT_EXPIRES_IN });

    return {
        token,
        expiresIn: JWT_EXPIRES_IN,
        tokenType: 'Bearer',
        data: {
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};

export const getCurrentUserService = async(userId: string):Promise<CurrentUserServiceResult>=>{
    const user = await findUserById(userId);

    if(!user){
        throw createAuthError(MESSAGES.ERROR.USER_NOT_FOUND,StatusCodes.UNAUTHORIZED);
    }

    return{
        name:user.name,
        email:user.email,
        role:user.role
    }
}

export const updateProfileService = async (
    userId: string,
    input: UpdateProfileInput,
): Promise<UpdateProfileServiceResult> => {
    const existingUser = await findUserByIdWithPassword(userId);
    if (!existingUser) {
        throw createAuthError(MESSAGES.ERROR.USER_NOT_FOUND, StatusCodes.NOT_FOUND);
    }

    if (input.email && input.email !== existingUser.email) {
        const emailTaken = await findUserByEmail(input.email);
        if (emailTaken) {
            throw createAuthError('Email is already in use', StatusCodes.CONFLICT);
        }
    }

    const updateData: { name?: string; email?: string; passwordHash?: string } = {};
    if (input.name !== undefined) updateData.name = input.name;
    if (input.email !== undefined) updateData.email = input.email;

    if (input.newPassword) {
        const isCurrentValid = await bcrypt.compare(
            input.currentPassword ?? '',
            existingUser.passwordHash,
        );
        if (!isCurrentValid) {
            throw createAuthError('Current password is incorrect', StatusCodes.BAD_REQUEST);
        }
        updateData.passwordHash = await bcrypt.hash(input.newPassword, 10);
    }

    const updated = await updateUserProfile(userId, updateData);
    return { data: updated };
};