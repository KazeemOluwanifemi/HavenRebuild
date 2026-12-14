import crypto from "crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../lib/prisma.js";
import { Prisma } from "../generated/prisma/client.ts";
import { AppError } from "./../utils/AppError.js";
import { v4 as uuidv4 } from "uuid";
import { generateCookies } from "../utils/cookies.js";
import { sendVerificationEmail } from "../../email/email.js";

const sanitizeUser = (user) => {
  const {
    password,
    verificationToken,
    verificationTokenExpiry,
    resetToken,
    resetTokenExpiry,
    ...sanitized
  } = user;
  return sanitized;
};

// signup service
export const signupService = async ({
  firstName,
  lastName,
  email,
  password,
  accountType,
  invitationToken,
}) => {
  try {
    const normalizedEmail = email.toLowerCase().trim();
    let invitation;

    if (invitationToken) {
      invitation = await prisma.organizationInvitation.findUnique({
        where: { token: invitationToken },
      });

      if (!invitation || invitation.status !== "PENDING") {
        throw new AppError("Invalid or already used invitation", 400);
      }
      if (new Date() > new Date(invitation.expiresAt)) {
        throw new AppError("Invitation token has expired", 400);
      }
      if (invitation.email.toLowerCase() !== normalizedEmail) {
        throw new AppError("Use the email address that received the invitation", 403);
      }
      if (accountType !== "MEMBER") {
        throw new AppError("Invited users must create a member account", 400);
      }
    }

    const salt = 12;
    const passwordHash = await bcrypt.hash(password, salt);
    const verificationToken = String(
      Math.floor(100000 + Math.random() * 900000),
    );
    const verificationTokenExpiry = new Date(Date.now() + 10 * 60 * 1000);
    const newUser = await prisma.user.create({
      data: {
        uuid: uuidv4(),
        firstName,
        lastName,
        email: normalizedEmail,
        accountType,
        password: passwordHash,
        verificationToken,
        verificationTokenExpiry,
      },
    });

    if (invitation) {
      await prisma.$transaction([
        prisma.organizationMember.create({
          data: {
            userId: newUser.id,
            organizationId: invitation.organizationId,
            role: invitation.role,
            status: "ACTIVE",
          },
        }),
        prisma.organizationInvitation.update({
          where: { id: invitation.id },
          data: { status: "ACCEPTED" },
        }),
      ]);
    }

    const userName = `${newUser.firstName} ${newUser.lastName}`.trim();
    await sendVerificationEmail(userName, newUser.email, verificationToken);

    console.log("user data persisted and sanitized")
    return sanitizeUser(newUser);
  } catch (error) {
    console.error("Signup service error:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        console.log(error.meta);
        throw new AppError(
          "cannot create an account with provided details",
          409,
        );
      }
    }
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError("internal server error", 500);
  }
};

// login service
export const loginService = async ({ email, password }, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    const token = generateCookies(user.id, res);

    return {
      user: sanitizeUser(user),
      token,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError("internal server error", 500);
  }
};

// verifyEmail service
export const verifyEmailService = async ({ token, email }) => {
  try {
    const whereClause = email
      ? { email, verificationToken: token }
      : { verificationToken: token };

    const user = await prisma.user.findFirst({
      where: whereClause,
    });

    if (!user) {
      throw new AppError("Invalid or expired verification token", 400);
    }

    if (
      user.verificationTokenExpiry &&
      new Date() > new Date(user.verificationTokenExpiry)
    ) {
      throw new AppError("Verification token has expired", 400);
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        verificationToken: null,
        verificationTokenExpiry: null,
      },
    });

    return sanitizeUser(updatedUser);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError("internal server error", 500);
  }
};

// forgotPassword service
export const forgotPasswordService = async ({ email }) => {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError("User with this email does not exist", 404);
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 mins expiry

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    return {
      resetToken,
      email: user.email,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError("internal server error", 500);
  }
};

// resetPassword service
export const resetPasswordService = async ({ token, password }) => {
  try {
    const user = await prisma.user.findUnique({
      where: { resetToken: token },
    });

    if (!user) {
      throw new AppError("Invalid or expired password reset token", 400);
    }

    if (user.resetTokenExpiry && new Date() > new Date(user.resetTokenExpiry)) {
      throw new AppError("Password reset token has expired", 400);
    }

    const salt = 12;
    const passwordHash = await bcrypt.hash(password, salt);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: passwordHash,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return { message: "Password reset successfully" };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError("internal server error", 500);
  }
};
