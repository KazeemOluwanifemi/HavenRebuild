CREATE TABLE "pending_signups" (
    "id" SERIAL NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "accountType" "AccountType" NOT NULL,
    "invitationToken" TEXT,
    "verificationToken" TEXT NOT NULL,
    "verificationTokenExpiry" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pending_signups_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "pending_signups_email_key" ON "pending_signups"("email");
CREATE UNIQUE INDEX "pending_signups_verificationToken_key" ON "pending_signups"("verificationToken");
CREATE INDEX "pending_signups_verificationTokenExpiry_idx" ON "pending_signups"("verificationTokenExpiry");
