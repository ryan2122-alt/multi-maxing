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

export const SUPPORT_EMAIL = "support@mmax.app";

export const MANAGE_SUBSCRIPTIONS_URL = "https://apps.apple.com/account/subscriptions";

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

export function openManageSubscriptions() {
  Linking.openURL(MANAGE_SUBSCRIPTIONS_URL).catch(() => {});
}
