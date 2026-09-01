import { BrevoClient } from "@getbrevo/brevo";
import dotenv from "dotenv";

dotenv.config();

const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY || "",
});

export const transactionalEmailsApi = {
  sendTransacEmail: async (emailData) => {
    try {
      return await brevo.transactionalEmails.sendTransacEmail(emailData);
    } catch (error) {
      console.error("[Brevo] sendTransacEmail error:", error);
      return null;
    }
  },
};

export const sender = {
  email: process.env.BREVO_EMAIL || "notifications@havenhealth.com",
  name: "Haven Health",
};
