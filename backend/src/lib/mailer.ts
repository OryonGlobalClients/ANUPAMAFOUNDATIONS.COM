import nodemailer from "nodemailer";

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export async function sendPasswordResetOtpEmail(params: {
  to: string;
  name: string;
  otp: string;
  accountType: "admin" | "member";
}): Promise<void> {
  if (!isSmtpConfigured()) {
    throw new Error("SMTP_NOT_CONFIGURED");
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const from =
    process.env.SMTP_FROM ||
    `"Anupama Foundation" <${process.env.SMTP_USER}>`;

  const portalLabel =
    params.accountType === "admin" ? "Admin Management Console" : "Member & Donor Portal";

  await transporter.sendMail({
    from,
    to: params.to,
    subject: `${params.otp} — Your Anupama Foundation Password Reset Code`,
    text: `Hello ${params.name},\n\nWe received a request to reset your password for the Anupama Foundation ${portalLabel}.\n\nYour 6-digit verification code is: ${params.otp}\n\nThis code expires in 10 minutes. If you did not request this, please ignore this email.\n\n— Anupama Foundation`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #E5E5E5; border-radius: 12px; overflow: hidden;">
        <div style="background-color: #650F13; padding: 20px 24px; color: #FFFFFF;">
          <h2 style="margin: 0; font-size: 18px;">Anupama Foundation</h2>
          <p style="margin: 4px 0 0; font-size: 12px; color: #FCE4E4;">${portalLabel} — Password Reset</p>
        </div>
        <div style="padding: 24px; background-color: #FFFFFF; color: #171717;">
          <p style="margin: 0 0 12px; font-size: 14px;">Hello <strong>${params.name}</strong>,</p>
          <p style="margin: 0 0 18px; font-size: 14px; color: #444444; line-height: 1.5;">
            Use the 6-digit verification code below to reset your password. This code is valid for <strong>10 minutes</strong>.
          </p>
          <div style="background-color: #FCE4E4; border: 1px solid #D95353; border-radius: 10px; padding: 16px; text-align: center; margin-bottom: 18px;">
            <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #650F13;">${params.otp}</span>
          </div>
          <p style="margin: 0; font-size: 12px; color: #666666;">
            If you did not request a password reset, you can safely ignore this email.
          </p>
        </div>
      </div>
    `,
  });
}
