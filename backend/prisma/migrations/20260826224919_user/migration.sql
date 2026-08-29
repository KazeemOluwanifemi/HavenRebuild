/*
  Warnings:

  - The values [HEALTH_COORDINATOR] on the enum `OrganizationRole` will be removed. If these variants are still used in the database, this will fail.
  - The values [PROVIDER] on the enum `OrganizationType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `logoUrl` on the `organizations` table. All the data in the column will be lost.
  - Added the required column `accountType` to the `users` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "AccountType" AS ENUM ('PATIENT', 'ORGANIZATION');

-- AlterEnum
BEGIN;
CREATE TYPE "OrganizationRole_new" AS ENUM ('ORG_ADMIN', 'STAFF', 'HMO_ADMIN', 'HMO_OFFICER', 'PROVIDER_ADMIN', 'DOCTOR');
ALTER TABLE "organization_members" ALTER COLUMN "role" TYPE "OrganizationRole_new" USING ("role"::text::"OrganizationRole_new");
ALTER TYPE "OrganizationRole" RENAME TO "OrganizationRole_old";
ALTER TYPE "OrganizationRole_new" RENAME TO "OrganizationRole";
DROP TYPE "public"."OrganizationRole_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "OrganizationType_new" AS ENUM ('EMPLOYER', 'HMO', 'HOSPITAL');
ALTER TABLE "organizations" ALTER COLUMN "type" TYPE "OrganizationType_new" USING ("type"::text::"OrganizationType_new");
ALTER TYPE "OrganizationType" RENAME TO "OrganizationType_old";
ALTER TYPE "OrganizationType_new" RENAME TO "OrganizationType";
DROP TYPE "public"."OrganizationType_old";
COMMIT;

-- AlterTable
ALTER TABLE "organizations" DROP COLUMN "logoUrl",
ADD COLUMN     "isIdentityVerified" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "accountType" "AccountType" NOT NULL;
