import { notificationConfig } from "../lib/notifications";
const keys = ["RESEND_API_KEY", "NOTIFICATION_FROM", "NOTIFICATION_EMAILS"];
if (keys.some((key) => process.env[key])) {
  try {
    const config = notificationConfig();
    console.log(
      `Notification configuration valid: ${config.recipients.length} distinct recipients. No email sent during build.`,
    );
  } catch (error) {
    console.error(
      error instanceof Error
        ? error.message
        : "Invalid notification configuration.",
    );
    process.exit(1);
  }
} else {
  console.log(
    "Notification credentials absent in this environment; no email will be sent.",
  );
}
