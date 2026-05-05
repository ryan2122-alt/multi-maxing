import { Linking } from "react-native";
import { router } from "expo-router";

// Apple's standard EULA — listed in the App Description in App Store Connect.
export const TERMS_URL = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

// IMPORTANT: This URL must be updated to your published Replit deployment domain
// once the app is deployed. Format: https://<your-deploy-domain>/api/privacy
// The route is implemented in artifacts/api-server/src/routes/legal.ts
export const PRIVACY_URL = "https://m-max.replit.app/api/privacy";

// Same as above for support — implemented at /api/support on the API server.
export const SUPPORT_URL = "https://m-max.replit.app/api/support";

export const SUPPORT_EMAIL = "support@mmamapp.com";

export const MANAGE_SUBSCRIPTIONS_URL = "https://apps.apple.com/account/subscriptions";

export const APP_NAME = "Multi-Max";
export const APP_VERSION = "1.0.1";
export const APP_BUILD = "8";
export const DEVELOPER_NAME = "M-Max Studio";
export const SUPPORT_HOURS = "Mon–Fri, replies within 24 hours";

export function openTerms() {
  Linking.openURL(TERMS_URL).catch(() => {});
}

export function openPrivacy() {
  router.push("/privacy");
}

export function openExternalPrivacy() {
  Linking.openURL(PRIVACY_URL).catch(() => {});
}

export function openSupport() {
  Linking.openURL(SUPPORT_URL).catch(() => {});
}

export function openContact() {
  router.push("/contact");
}

export function openSafety() {
  router.push("/safety");
}

export function openManageSubscriptions() {
  Linking.openURL(MANAGE_SUBSCRIPTIONS_URL).catch(() => {});
}

export function openContactEmail(subject = "M-Max Support Request") {
  const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
  Linking.openURL(url).catch(() => {});
}

export function openReportEmail(kind: "content" | "tip" | "user", refId?: string) {
  const subject = `M-Max Report: ${kind}${refId ? ` (${refId})` : ""}`;
  const body =
    `Please describe the concern below. Our team will review within 24 hours and remove any inappropriate content.\n\n` +
    `Type: ${kind}\n` +
    (refId ? `Reference: ${refId}\n` : "") +
    `\nDetails:\n`;
  const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  Linking.openURL(url).catch(() => {});
}
