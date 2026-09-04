/**
 * CareVia Healthcare Platform Email Templates
 * Responsive, accessible HTML email templates styled with CareVia's clinical brand identity.
 */

const baseEmailWrapper = (content, previewText = "CareVia Notification") => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CareVia Health</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      color: #0b1c30;
      background-color: #f8f9ff;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      max-width: 600px;
      margin: 24px auto;
      padding: 0 16px;
    }
    .card {
      background-color: #ffffff;
      border-radius: 12px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
      overflow: hidden;
      border: 1px solid #e2e8f0;
    }
    .header {
      background: linear-gradient(135deg, #00346f 0%, #006a61 100%);
      padding: 28px 24px;
      text-align: center;
    }
    .brand-title {
      color: #ffffff;
      margin: 0;
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.5px;
    }
    .brand-tagline {
      color: #e5eeff;
      margin: 6px 0 0 0;
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }
    .content {
      padding: 36px 32px;
    }
    .cta-btn {
      display: inline-block;
      background-color: #00346f;
      color: #ffffff !important;
      padding: 14px 28px;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 600;
      font-size: 15px;
      text-align: center;
      transition: background-color 0.2s ease;
    }
    .footer {
      background-color: #f8f9ff;
      padding: 20px 24px;
      text-align: center;
      border-top: 1px solid #e2e8f0;
      font-size: 12px;
      color: #64748b;
    }
    .code-badge {
      background-color: #eff4ff;
      border: 1px dashed #00346f;
      border-radius: 8px;
      padding: 18px;
      margin: 24px 0;
      text-align: center;
    }
    .code-text {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 34px;
      font-weight: 800;
      letter-spacing: 6px;
      color: #00346f;
    }
    .info-box {
      background-color: #eff4ff;
      border-left: 4px solid #006a61;
      border-radius: 0 8px 8px 0;
      padding: 16px;
      margin: 20px 0;
    }
  </style>
</head>
<body>
  <div style="display: none; max-height: 0px; overflow: hidden;">
    ${previewText}
  </div>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <h1 class="brand-title">CAREVIA</h1>
        <p class="brand-tagline">Healthcare Coordination Platform</p>
      </div>
      <div class="content">
        ${content}
      </div>
      <div class="footer">
        <p style="margin: 0 0 6px 0;">This email was sent by CareVia Healthcare Coordination Platform.</p>
        <p style="margin: 0;">&copy; ${new Date().getFullYear()} CareVia Technologies. All rights reserved.</p>
      </div>
    </div>
  </div>
</body>
</html>
`;

/**
 * 1. Email Verification Template (6-digit OTP)
 */
export const verificationEmailTemplate = (name, verificationToken) => {
  const content = `
    <h2 style="margin-top: 0; color: #0f172a; font-size: 20px; font-weight: 700;">Verify Your Email Address</h2>
    <p style="color: #475569; font-size: 15px;">Hello ${name || "there"},</p>
    <p style="color: #475569; font-size: 15px;">Welcome to CareVia. Please use the one-time verification code below to verify your account:</p>
    
    <div class="code-badge">
      <span class="code-text">${verificationToken}</span>
    </div>
    
    <p style="color: #64748b; font-size: 13px; margin-bottom: 6px;">⏱️ This verification code is valid for <strong>10 minutes</strong>.</p>
    <p style="color: #64748b; font-size: 13px; margin-top: 0;">If you did not register for a CareVia account, you can safely ignore this email.</p>
  `;
  return baseEmailWrapper(content, `Your CareVia verification code is ${verificationToken}`);
};

/**
 * 2. Welcome Email Template
 */
export const welcomeEmailTemplate = (name, accountType = "PATIENT") => {
  const isOrg = accountType === "ORGANIZATION";
  const content = `
    <h2 style="margin-top: 0; color: #0f172a; font-size: 22px; font-weight: 700;">Welcome to CareVia</h2>
    <p style="color: #475569; font-size: 15px;">Hello ${name || "there"},</p>
    <p style="color: #475569; font-size: 15px;">Your CareVia account has been successfully created and verified.</p>
    
    <div class="info-box">
      <p style="margin: 0 0 8px 0; font-weight: 600; color: #0f172a;">${isOrg ? "Healthcare Organization Portal" : "Patient Care Portal"}</p>
      <p style="margin: 0; color: #475569; font-size: 14px;">
        ${
          isOrg
            ? "Manage organizational workspaces, coordinate staff, review HMO partnerships, and access patient management tools."
            : "Access your clinical appointments, HMO coverages, prescriptions, and healthcare providers all in one place."
        }
      </p>
    </div>

    <p style="color: #475569; font-size: 14px;">You can now log in to your dashboard to get started.</p>
  `;
  return baseEmailWrapper(content, "Welcome to CareVia Health Platform");
};

/**
 * 3. Password Reset Request Template
 */
export const resetPasswordTemplate = (name, resetURL) => {
  const content = `
    <h2 style="margin-top: 0; color: #0f172a; font-size: 20px; font-weight: 700;">Password Reset Request</h2>
    <p style="color: #475569; font-size: 15px;">Hello ${name || "there"},</p>
    <p style="color: #475569; font-size: 15px;">We received a request to reset the password for your CareVia account. Click the button below to set a new password:</p>
    
    <div style="text-align: center; margin: 32px 0;">
      <a href="${resetURL}" class="cta-btn">Reset My Password</a>
    </div>
    
    <div class="info-box">
      <p style="margin: 0; font-size: 13px; color: #64748b;">
        This password reset link will expire in <strong>15 minutes</strong>. If you did not make this request, your account remains secure and no action is needed.
      </p>
    </div>
    <p style="color: #94a3b8; font-size: 12px; word-break: break-all; margin-top: 16px;">Direct link: ${resetURL}</p>
  `;
  return baseEmailWrapper(content, "CareVia Password Reset Request");
};

/**
 * 4. Password Reset Success Template
 */
export const resetSuccessTemplate = (name) => {
  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <div style="background-color: #dcfce7; color: #16a34a; width: 56px; height: 56px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 28px; font-weight: bold; line-height: 56px; text-align: center;">✓</div>
      <h2 style="margin: 16px 0 8px 0; color: #0f172a; font-size: 20px; font-weight: 700;">Password Successfully Changed</h2>
    </div>
    <p style="color: #475569; font-size: 15px;">Hello ${name || "there"},</p>
    <p style="color: #475569; font-size: 15px;">Your CareVia account password has been successfully updated. You can now use your new password to sign in.</p>
    
    <p style="color: #dc2626; font-size: 13px; margin-top: 20px;">⚠️ If you did not perform this change, please contact your organization administrator or CareVia support immediately.</p>
  `;
  return baseEmailWrapper(content, "Your CareVia password was successfully updated");
};

/**
 * 5. Staff Organization Invitation Template
 */
export const staffInvitationTemplate = (orgName, role, inviteURL) => {
  const content = `
    <h2 style="margin-top: 0; color: #0f172a; font-size: 20px; font-weight: 700;">You're Invited to Join ${orgName}</h2>
    <p style="color: #475569; font-size: 15px;">Hello,</p>
    <p style="color: #475569; font-size: 15px;">
      You have been invited to join <strong>${orgName}</strong> on the CareVia platform with the role of:
    </p>

    <div style="background-color: #f0fdfa; border: 1px solid #99f6e4; border-radius: 8px; padding: 14px 18px; margin: 20px 0; text-align: center;">
      <span style="font-size: 18px; font-weight: 700; color: #006a61; letter-spacing: 0.5px;">${role}</span>
    </div>

    <p style="color: #475569; font-size: 14px;">Click the button below to accept the invitation and activate your organization workspace access:</p>

    <div style="text-align: center; margin: 28px 0;">
      <a href="${inviteURL}" class="cta-btn">Accept Invitation & Join</a>
    </div>

    <p style="color: #64748b; font-size: 13px;">⏱️ This invitation link expires in <strong>48 hours</strong>.</p>
    <p style="color: #94a3b8; font-size: 12px; word-break: break-all;">Direct link: ${inviteURL}</p>
  `;
  return baseEmailWrapper(content, `Invitation to join ${orgName} on CareVia`);
};

/**
 * 6. Patient Hospital Onboarding Template
 */
export const patientOnboardingTemplate = (patientName, hospitalName, hospitalNumber, activationURL) => {
  const content = `
    <h2 style="margin-top: 0; color: #0f172a; font-size: 20px; font-weight: 700;">Welcome to ${hospitalName} Patient Portal</h2>
    <p style="color: #475569; font-size: 15px;">Hello ${patientName},</p>
    <p style="color: #475569; font-size: 15px;">
      You have been registered as a patient at <strong>${hospitalName}</strong> on the CareVia Healthcare network.
    </p>

    <div class="info-box">
      <p style="margin: 0; font-size: 14px; color: #0f172a;"><strong>Hospital Number:</strong> <span style="font-family: monospace; font-size: 16px; color: #00346f; font-weight: bold;">${hospitalNumber}</span></p>
      <p style="margin: 4px 0 0 0; font-size: 13px; color: #64748b;">Please keep this number handy for hospital visits and appointments.</p>
    </div>

    <p style="color: #475569; font-size: 14px;">Activate your CareVia patient account to schedule appointments, view prescriptions, and manage healthcare coverage:</p>

    <div style="text-align: center; margin: 28px 0;">
      <a href="${activationURL}" class="cta-btn">Activate Patient Account</a>
    </div>

    <p style="color: #94a3b8; font-size: 12px; word-break: break-all;">Direct link: ${activationURL}</p>
  `;
  return baseEmailWrapper(content, `Patient registration at ${hospitalName}`);
};

/**
 * 7. HMO-Employer / HMO-Provider Partnership Request Template
 */
export const partnershipRequestTemplate = (fromOrgName, toOrgName, partnershipType, responseURL) => {
  const content = `
    <h2 style="margin-top: 0; color: #0f172a; font-size: 20px; font-weight: 700;">New Healthcare Partnership Request</h2>
    <p style="color: #475569; font-size: 15px;">Hello ${toOrgName} Team,</p>
    <p style="color: #475569; font-size: 15px;">
      <strong>${fromOrgName}</strong> has sent a partnership request to connect with your organization as part of their <strong>${partnershipType}</strong> network on CareVia.
    </p>

    <div class="info-box">
      <p style="margin: 0; font-size: 14px; color: #0f172a;">Connecting organizations enables synchronized employee enrollment, plan coverage verification, and seamless clinical eligibility checks.</p>
    </div>

    <div style="text-align: center; margin: 28px 0;">
      <a href="${responseURL}" class="cta-btn">Review Partnership Request</a>
    </div>
  `;
  return baseEmailWrapper(content, `Partnership request from ${fromOrgName}`);
};

/**
 * 8. Appointment Status Notification Template
 */
export const appointmentNotificationTemplate = (patientName, hospitalName, scheduledAt, service, status) => {
  const content = `
    <h2 style="margin-top: 0; color: #0f172a; font-size: 20px; font-weight: 700;">Appointment Update</h2>
    <p style="color: #475569; font-size: 15px;">Hello ${patientName},</p>
    <p style="color: #475569; font-size: 15px;">There is an update regarding your appointment at <strong>${hospitalName}</strong>:</p>

    <div class="info-box">
      <p style="margin: 0 0 6px 0;"><strong>Status:</strong> <span style="font-weight: 700; color: #00346f;">${status}</span></p>
      <p style="margin: 0 0 6px 0;"><strong>Service:</strong> ${service}</p>
      <p style="margin: 0;"><strong>Scheduled Time:</strong> ${new Date(scheduledAt).toLocaleString()}</p>
    </div>

    <p style="color: #64748b; font-size: 13px;">Please arrive 15 minutes before your scheduled appointment time. If you need to reschedule or cancel, please visit the CareVia portal.</p>
  `;
  return baseEmailWrapper(content, `Appointment ${status.toLowerCase()} at ${hospitalName}`);
};
