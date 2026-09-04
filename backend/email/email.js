import { transactionalEmailsApi, sender } from "./brevo.config.js";
import {
  verificationEmailTemplate,
  welcomeEmailTemplate,
  resetPasswordTemplate,
  resetSuccessTemplate,
  staffInvitationTemplate,
  patientOnboardingTemplate,
  partnershipRequestTemplate,
  appointmentNotificationTemplate,
} from "./emailTemplates.js";

/**
 * 1. Send Email Verification (OTP)
 */
export const sendVerificationEmail = async (name, email, verificationToken) => {
  try {
    const emailData = {
      subject: `Verify Your CareVia Email [${verificationToken}]`,
      htmlContent: verificationEmailTemplate(name, verificationToken),
      sender,
      to: [{ email, name }],
    };

    const data = await transactionalEmailsApi.sendTransacEmail(emailData);
    console.log("[Brevo] Verification email sent to:", email);
    return data;
  } catch (err) {
    console.error("[Brevo] Verification email error:", err?.response?.body || err);
    // Don't crash auth flow if mailer fails in dev, but log error
    return null;
  }
};

/**
 * 2. Send Welcome Email
 */
export const sendWelcomeEmail = async (email, name, accountType = "PATIENT") => {
  try {
    const emailData = {
      subject: "Welcome to CareVia Healthcare",
      htmlContent: welcomeEmailTemplate(name, accountType),
      sender,
      to: [{ email, name }],
    };

    const data = await transactionalEmailsApi.sendTransacEmail(emailData);
    console.log("[Brevo] Welcome email sent to:", email);
    return data;
  } catch (err) {
    console.error("[Brevo] Welcome email error:", err?.response?.body || err);
    return null;
  }
};

/**
 * 3. Send Password Reset Email
 */
export const sendPasswordResetEmail = async (name, email, resetURL) => {
  try {
    const emailData = {
      subject: "Reset Your CareVia Account Password",
      htmlContent: resetPasswordTemplate(name, resetURL),
      sender,
      to: [{ email, name }],
    };

    const data = await transactionalEmailsApi.sendTransacEmail(emailData);
    console.log("[Brevo] Password reset email sent to:", email);
    return data;
  } catch (err) {
    console.error("[Brevo] Password reset email error:", err?.response?.body || err);
    return null;
  }
};

/**
 * 4. Send Password Reset Success Confirmation
 */
export const sendResetSuccessEmail = async (email, name) => {
  try {
    const emailData = {
      subject: "Your CareVia Password Was Successfully Changed",
      htmlContent: resetSuccessTemplate(name),
      sender,
      to: [{ email, name }],
    };

    const data = await transactionalEmailsApi.sendTransacEmail(emailData);
    console.log("[Brevo] Reset success email sent to:", email);
    return data;
  } catch (err) {
    console.error("[Brevo] Reset success email error:", err?.response?.body || err);
    return null;
  }
};

/**
 * 5. Send Staff Organization Invitation Email
 */
export const sendStaffInvitationEmail = async (email, orgName, role, inviteURL) => {
  try {
    const emailData = {
      subject: `Invitation: Join ${orgName} on CareVia as ${role}`,
      htmlContent: staffInvitationTemplate(orgName, role, inviteURL),
      sender,
      to: [{ email }],
    };

    const data = await transactionalEmailsApi.sendTransacEmail(emailData);
    console.log("[Brevo] Staff invitation sent to:", email);
    return data;
  } catch (err) {
    console.error("[Brevo] Staff invitation error:", err?.response?.body || err);
    return null;
  }
};

/**
 * 6. Send Patient Hospital Onboarding Email
 */
export const sendPatientOnboardingEmail = async (
  email,
  patientName,
  hospitalName,
  hospitalNumber,
  activationURL
) => {
  try {
    const emailData = {
      subject: `Your Patient Portal Registration at ${hospitalName} (${hospitalNumber})`,
      htmlContent: patientOnboardingTemplate(patientName, hospitalName, hospitalNumber, activationURL),
      sender,
      to: [{ email, name: patientName }],
    };

    const data = await transactionalEmailsApi.sendTransacEmail(emailData);
    console.log("[Brevo] Patient onboarding email sent to:", email);
    return data;
  } catch (err) {
    console.error("[Brevo] Patient onboarding email error:", err?.response?.body || err);
    return null;
  }
};

/**
 * 7. Send Partnership Request Email (HMO <-> Employer / Hospital)
 */
export const sendPartnershipRequestEmail = async (
  email,
  fromOrgName,
  toOrgName,
  partnershipType,
  responseURL
) => {
  try {
    const emailData = {
      subject: `Healthcare Partnership Request from ${fromOrgName}`,
      htmlContent: partnershipRequestTemplate(fromOrgName, toOrgName, partnershipType, responseURL),
      sender,
      to: [{ email }],
    };

    const data = await transactionalEmailsApi.sendTransacEmail(emailData);
    console.log("[Brevo] Partnership request email sent to:", email);
    return data;
  } catch (err) {
    console.error("[Brevo] Partnership request email error:", err?.response?.body || err);
    return null;
  }
};

/**
 * 8. Send Appointment Notification Email
 */
export const sendAppointmentNotificationEmail = async (
  email,
  patientName,
  hospitalName,
  scheduledAt,
  service,
  status
) => {
  try {
    const emailData = {
      subject: `Appointment ${status} - ${hospitalName}`,
      htmlContent: appointmentNotificationTemplate(patientName, hospitalName, scheduledAt, service, status),
      sender,
      to: [{ email, name: patientName }],
    };

    const data = await transactionalEmailsApi.sendTransacEmail(emailData);
    console.log("[Brevo] Appointment notification sent to:", email);
    return data;
  } catch (err) {
    console.error("[Brevo] Appointment notification email error:", err?.response?.body || err);
    return null;
  }
};
