import { Linking } from "react-native";
import { router } from "expo-router";

export const TERMS_URL = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

export const PRIVACY_URL = "https://mmax.app/privacy";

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

export function openManageSubscriptions() {
  Linking.openURL(MANAGE_SUBSCRIPTIONS_URL).catch(() => {});
}
