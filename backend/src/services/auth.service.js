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

const createVerificationToken = () => String(crypto.randomInt(100000, 1000000));
const verificationTokenExpiry = () => new Date(Date.now() + 10 * 60 * 1000);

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
    await prisma.pendingSignup.deleteMany({
      where: { verificationTokenExpiry: { lt: new Date() } },
    });
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new AppError("An account with this email already exists", 409);
    }

    if (invitationToken) {
      const invitation = await prisma.organizationInvitation.findUnique({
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

    const passwordHash = await bcrypt.hash(password, 12);
    const verificationToken = createVerificationToken();
    const pendingSignup = await prisma.pendingSignup.upsert({
      where: { email: normalizedEmail },
      create: {
        firstName,
        lastName,
        email: normalizedEmail,
        password: passwordHash,
        accountType,
        invitationToken: invitationToken || null,
        verificationToken,
        verificationTokenExpiry: verificationTokenExpiry(),
      },
      update: {
        firstName,
        lastName,
        password: passwordHash,
        accountType,
        invitationToken: invitationToken || null,
        verificationToken,
        verificationTokenExpiry: verificationTokenExpiry(),
      },
    });

    await sendVerificationEmail(
      `${pendingSignup.firstName} ${pendingSignup.lastName}`.trim(),
      pendingSignup.email,
      verificationToken,
    );

    return { email: pendingSignup.email };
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
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    if (!user.isEmailVerified) {
      throw new AppError("Please verify your email before signing in", 403);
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
    const normalizedEmail = email?.toLowerCase().trim();
    const pendingSignup = await prisma.pendingSignup.findFirst({
      where: {
        verificationToken: token,
        ...(normalizedEmail ? { email: normalizedEmail } : {}),
      },
    });

    if (pendingSignup) {
      if (new Date() > new Date(pendingSignup.verificationTokenExpiry)) {
        throw new AppError("Verification token has expired", 400);
      }

      let invitation = null;
      if (pendingSignup.invitationToken) {
        invitation = await prisma.organizationInvitation.findUnique({
          where: { token: pendingSignup.invitationToken },
        });

        if (
          !invitation ||
          invitation.status !== "PENDING" ||
          new Date() > new Date(invitation.expiresAt) ||
          invitation.email.toLowerCase() !== pendingSignup.email
        ) {
          throw new AppError("Invitation is invalid or has expired", 400);
        }
      }

      const user = await prisma.$transaction(async (tx) => {
        if (invitation) {
          const acceptedInvitation = await tx.organizationInvitation.updateMany({
            where: {
              id: invitation.id,
              status: "PENDING",
              expiresAt: { gt: new Date() },
            },
            data: { status: "ACCEPTED" },
          });
          if (acceptedInvitation.count !== 1) {
            throw new AppError("Invitation is invalid or has expired", 400);
          }
        }

        const createdUser = await tx.user.create({
          data: {
            uuid: uuidv4(),
            firstName: pendingSignup.firstName,
            lastName: pendingSignup.lastName,
            email: pendingSignup.email,
            accountType: pendingSignup.accountType,
            password: pendingSignup.password,
            isEmailVerified: true,
          },
        });

        if (invitation) {
          await tx.organizationMember.create({
            data: {
              userId: createdUser.id,
              organizationId: invitation.organizationId,
              role: invitation.role,
              status: "ACTIVE",
            },
          });
        }

        const consumedSignup = await tx.pendingSignup.deleteMany({
          where: {
            id: pendingSignup.id,
            verificationToken: token,
            verificationTokenExpiry: { gt: new Date() },
          },
        });
        if (consumedSignup.count !== 1) {
          throw new AppError("Invalid or expired verification token", 400);
        }
        return createdUser;
      });

      return sanitizeUser(user);
    }

    const user = await prisma.user.findFirst({
      where: {
        verificationToken: token,
        ...(normalizedEmail ? { email: normalizedEmail } : {}),
      },
    });

    if (!user) throw new AppError("Invalid or expired verification token", 400);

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
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError("An account with this email already exists", 409);
    }
    throw new AppError("internal server error", 500);
  }
};

export const resendVerificationEmailService = async ({ email }) => {
  try {
    const normalizedEmail = email.toLowerCase().trim();
    const pendingSignup = await prisma.pendingSignup.findUnique({
      where: { email: normalizedEmail },
    });

    if (pendingSignup) {
      const verificationToken = createVerificationToken();
      const updatedSignup = await prisma.pendingSignup.update({
        where: { id: pendingSignup.id },
        data: {
          verificationToken,
          verificationTokenExpiry: verificationTokenExpiry(),
        },
      });

      await sendVerificationEmail(
        `${updatedSignup.firstName} ${updatedSignup.lastName}`.trim(),
        updatedSignup.email,
        verificationToken,
      );
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (!user || user.isEmailVerified) return;

    const verificationToken = createVerificationToken();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        verificationToken,
        verificationTokenExpiry: verificationTokenExpiry(),
      },
    });
    await sendVerificationEmail(
      `${user.firstName} ${user.lastName}`.trim(),
      user.email,
      verificationToken,
    );
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Unable to resend verification email", 500);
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
