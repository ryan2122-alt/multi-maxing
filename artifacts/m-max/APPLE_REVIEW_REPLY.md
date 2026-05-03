# Apple App Review — Reply for rev 8 / build 8 (rejection of May 03, 2026)

This file contains the exact text to paste back into App Store Connect (App Review reply box) **plus** the App Store Connect metadata fixes you must make before re-submitting. The code-side work is already done; the remaining items are configuration in App Store Connect.

---

## 1. App Store Connect metadata changes you must make BEFORE re-submitting

These are the items Apple flagged that cannot be fixed in code. Do these in App Store Connect, then re-submit the same build:

### A. Guideline 1.5 — Support URL is broken
- App Store Connect → App Information → **Support URL**
- Current (broken) value: `https://multi-max-support.vercel.app`
- Replace with: **`https://<your-deployed-replit-domain>/api/support`**
  - Use the domain shown in the Replit deploy panel. Open `/api/support` in a browser first and confirm it loads — it should show the "Support" page with the M-Max logo. The page is also reachable at `/api/privacy`, which you can use as the Privacy Policy URL.

### B. Guideline 3.1.2(c) — EULA link missing in App Description
You have two options. Pick **one**:

**Option 1 (easiest) — use Apple's Standard EULA:**
- App Store Connect → App Information → leave the **EULA** field blank (this means Apple's Standard EULA applies).
- App Store Connect → 1.0.1 version page → **App Description**: append a new paragraph at the bottom that reads exactly:

  > **Terms of Use (EULA):** This app is licensed under Apple's Standard End User License Agreement, available at https://www.apple.com/legal/internet-services/itunes/dev/stdeula/

**Option 2 — use a custom EULA:**
- App Store Connect → App Information → **EULA** → paste your custom EULA text.

### C. Guideline 2.1(b) — In-App Purchases not submitted with the build
- App Store Connect → In-App Purchases — open EACH of the four products:
  - Scan ($5.99/wk)
  - Coach + Plan ($4.99/mo)
  - All Access ($59.99/yr)
  - Full Potential ($5.99 one-time)
- For each product, fill in:
  - **Display name** and **description** (localized, English at minimum)
  - **Review screenshot** — a screenshot of the paywall taken on a real device (1290×2796 for iPhone 15 Pro Max, or simulator equivalent). Apple **requires** this attachment per IAP or it cannot be submitted with the build.
  - **Review notes** — paste: *"Tap any of the four price tiles on the paywall, then tap the purchase CTA. The product price block is shown directly above the CTA per guideline 3.1.2."*
- For each product, click **"Submit for Review"** so its status becomes "Waiting for Review" — then attach all four to the next build via the **In-App Purchases** section of the 1.0.1 version page.

### D. Guideline 2.1(b) — Sandbox payment error
This was likely caused by either (i) the IAP products being in "Missing Metadata" state during sandbox testing, or (ii) the Paid Apps Agreement not being active.
- Go to App Store Connect → **Business** and confirm the **Paid Apps Agreement** status is "Active" (not "Pending" or "Expired"). Sign it now if it's not active.
- After fixing C above, sandbox purchases will succeed.

---

## 2. Reply text to paste into the App Review message thread

Copy everything between the lines below into the App Review reply on App Store Connect.

---

Hello App Review Team,

Thank you for the detailed feedback. Below are the requested clarifications and the corrective actions we have taken for resubmission.

**Guideline 2.1 — Face data questions**

1. **What face data does the app collect?**
   Two still photographs of the user's own face captured via the device camera (one front-facing, one side-profile). The app does NOT collect face geometry, face prints, face meshes, ARKit face anchors, depth maps, or any biometric template. The two JPEG photos are the only face data the app handles.

2. **What is the face data used for?**
   The two photographs are processed entirely on the user's device by an on-device cosmetic self-assessment routine. The routine returns numeric scores (e.g. skin clarity, hydration, jawline definition) and short text tips that are displayed only inside the app, on the same device. Face data is never used for identity matching, authentication, advertising, model training, or any other purpose.

3. **Will the face data be shared with any third parties? Where will it be stored?**
   No. Face data is never shared with any third party — not with the developer, advertisers, analytics providers, or cloud services. The captured photos are stored only in the app's local sandboxed storage on the user's own device. Nothing is transmitted off the device. There are no analytics SDKs, advertising SDKs, or tracking SDKs in the app, which is why the app does not present the App Tracking Transparency prompt.

4. **How long will face data be retained?**
   Until the user deletes it. Each photo can be removed individually by tapping Delete on its row in the scan history (Progress tab), wiped in bulk via Settings → Reset App Data, or removed entirely by uninstalling the app. There is no server-side copy to delete because none is ever created.

5. **Where in the privacy policy is this explained? Quote the specific text.**
   The dedicated section is titled **"Face Data — Required Disclosure"** at the top of the Privacy Policy, immediately followed by a more detailed **Section 1 ("Face Data")**. The opening callout reads verbatim:

   > *"Multi-Max processes your face photos entirely on your device. We do not upload, store on our servers, or share any face data, photos, or biometric information with anyone, ever."*

   And Section 1 → "Storage location and retention" reads verbatim:

   > *"The captured photo file is stored in your device's local app storage so you can review the photo alongside its score in your scan history. It is referenced in the app's local database (AsyncStorage) by file path. The photo file and the analysis result remain on your device only — they are never uploaded to any server, never sent to the developer, and never shared with any third party. Both are removed when you delete the scan from inside the app, tap 'Reset App Data' in the Progress tab, or uninstall the app."*

   The Privacy Policy is reachable at the App Store Connect Privacy URL, in-app at Settings → Privacy Policy, and from every paywall.

**Guideline 1.5 — Support URL**
The previous Support URL has been replaced with our hosted Support page, which loads correctly and provides email contact, subscription management instructions, an FAQ, and links to the Privacy Policy and EULA. Please refresh the App Store Connect listing to see the updated URL.

**Guideline 3.1.2(c) — EULA link**
The Apple Standard EULA link has been added to the bottom of the App Description in App Store Connect. The EULA is also linked from inside the app on every paywall, in Settings → "Terms of Service (EULA)", and in the Contact, Safety, and Privacy pages.

**Guideline 2.1(b) — In-App Purchases**
All four In-App Purchase products (Scan, Coach+Plan, All Access, Full Potential) have been completed in App Store Connect with display name, description, review screenshot, and review notes, and have been submitted for review attached to this build. The Paid Apps Agreement is active. Sandbox purchase flow has been retested end-to-end.

We're happy to clarify further or jump on a call if anything else is unclear.

Thank you,
M-Max Studio

---

## 3. What was changed in the binary (rev 8 / build 8 stays — no rebuild required)

Code changes in this revision:
- Privacy Policy (both hosted at `/api/privacy` and in-app at `app/privacy.tsx`) now opens with a "Face Data — Required Disclosure" Q&A block that answers Apple's five face-data questions verbatim, in order, for easy quoting.

No native code changed, so the existing build artifact is still valid. Apple will re-review the same binary against the updated metadata + privacy policy.
