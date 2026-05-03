import { Router, type IRouter } from "express";

const router: IRouter = Router();

const SHELL = (title: string, body: string) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title} · M-Max</title>
  <meta name="robots" content="index,follow" />
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    html,body { margin:0; padding:0; background:#0A0A0F; color:#E5E5E7;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
      -webkit-font-smoothing: antialiased; }
    a { color:#A78BFA; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 760px; margin: 0 auto; padding: 56px 24px 96px; }
    header { display:flex; align-items:center; gap:14px; margin-bottom: 36px; }
    .logo { width:40px; height:40px; border-radius:10px; background:
      conic-gradient(from 0deg, #00E5A0, #00C2FF, #7A2DFF, #FF2D9A, #FF7A1A, #FFD400, #00E5A0);
      display:flex; align-items:center; justify-content:center; }
    .logo span { font-weight:900; color:#fff; font-size:18px; text-shadow:0 1px 2px rgba(0,0,0,.4); }
    .brand { font-size:18px; font-weight:800; letter-spacing:-0.2px; }
    h1 { font-size: 32px; line-height: 1.18; margin: 0 0 8px; letter-spacing:-0.5px; }
    .updated { color:#888; font-size:13px; margin-bottom: 32px; }
    h2 { font-size: 20px; margin: 36px 0 10px; color:#fff; }
    h3 { font-size: 15px; margin: 20px 0 6px; color:#fff; font-weight: 700; }
    p, li { font-size: 15px; line-height: 1.6; color:#C7C7CE; }
    ul { padding-left: 20px; }
    .callout { background:#7C3AED14; border:1px solid #7C3AED44; border-radius:14px;
      padding:14px 16px; margin: 16px 0 24px; }
    .callout p { color:#E5E5E7; margin:0; font-size:14px; }
    code { background:#16161E; border:1px solid #2A2A36; border-radius:6px; padding:2px 6px; font-size:13px; }
    footer { margin-top: 60px; padding-top:24px; border-top:1px solid #20202A; color:#666; font-size:13px; display:flex; gap:18px; flex-wrap:wrap; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div class="logo"><span>M</span></div>
      <div class="brand">Multi-Max</div>
    </header>
    ${body}
    <footer>
      <a href="/api/privacy">Privacy</a>
      <a href="/api/support">Support</a>
      <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Terms of Use (EULA)</a>
      <span style="margin-left:auto">© Multi-Max</span>
    </footer>
  </div>
</body>
</html>`;

const PRIVACY_BODY = `
  <h1>Privacy Policy</h1>
  <div class="updated">Last updated: May 03, 2026</div>

  <div class="callout">
    <p><strong>Summary:</strong> Multi-Max processes your face photos entirely on your device. We do not upload, store on our servers, or share any face data, photos, or biometric information with anyone, ever.</p>
  </div>

  <h2>Face Data — Required Disclosure</h2>
  <p>This section answers, in order, the standard questions about face data collection and use. The same information is repeated in greater detail in Section&nbsp;1 below.</p>
  <ul>
    <li><strong>What face data does the app collect?</strong> Two still photographs of the user's own face (one front-facing, one side-profile) captured via the device camera. No face geometry, face print, face mesh, ARKit face anchor, or any other biometric template is collected, derived, or stored.</li>
    <li><strong>What is the face data used for?</strong> The two photographs are processed entirely on the user's device by an on-device cosmetic self-assessment routine. The routine returns numeric scores (e.g. skin clarity, hydration, jawline definition) and short text tips that are displayed only inside the app on the same device. Face data is never used for identity matching, authentication, advertising, training models, or any other purpose.</li>
    <li><strong>Will the face data be shared with any third parties? Where will it be stored?</strong> No. Face data is never shared with any third party — not with the developer, not with advertisers, not with analytics providers, not with cloud services. The captured photos are stored only in the app's local sandboxed storage on the user's own device. Nothing is transmitted off the device.</li>
    <li><strong>How long will face data be retained?</strong> Until the user deletes it. Each photo can be removed individually by tapping Delete on its row in the scan history, or wiped in bulk via Settings → Reset App Data, or removed entirely by uninstalling the app. There is no server-side copy to delete because none is ever created.</li>
    <li><strong>Where in the privacy policy is this explained?</strong> In Section&nbsp;1 ("Face Data") of this Privacy Policy, which is reachable from the App Store Connect Privacy Policy URL, from inside the app at Settings → Privacy Policy, and from every paywall screen.</li>
  </ul>

  <h2>1. Face Data</h2>
  <h3>What face data we collect</h3>
  <p>When you choose to run a scan, the M-Max app uses your device camera to capture a front-facing photo and a side-profile photo of your own face. The photos themselves are the only "face data" the app handles.</p>

  <h3>How we use face data</h3>
  <p>The captured photos are processed <strong>entirely on your device</strong> by an on-device AI analysis routine that produces a personal self-assessment score across a small number of categories (e.g. skin clarity, hydration, jawline definition). The result is shown only to you, in the app, on your device.</p>

  <h3>Third parties</h3>
  <p>Face data is <strong>never shared with any third party</strong>. The photos and the analysis results are not sent to Multi-Max servers, to the developer, to advertisers, to analytics providers, or to anyone else.</p>

  <h3>Storage location and retention</h3>
  <p>The captured photo file is stored in your device's local app storage so you can review the photo alongside its score in your scan history. It is referenced in the app's local database (AsyncStorage) by file path. <strong>The photo file and the analysis result remain on your device only</strong> — they are never uploaded to any server, never sent to the developer, and never shared with any third party. Both are removed when you delete the scan from inside the app, tap "Reset App Data" in the Progress tab, or uninstall the app.</p>

  <h3>Biometric identification</h3>
  <p>M-Max does not perform face recognition, identity matching, face-print extraction, or any other biometric identification. The analysis is purely cosmetic/aesthetic self-assessment and does not generate a unique identifier from your face.</p>

  <h2>2. What we store on your device</h2>
  <p>The following is stored locally in your device's app storage only:</p>
  <ul>
    <li>Your scan history (numeric scores, text tips, timestamps)</li>
    <li>Your level, XP, streaks, badges, and completed habits</li>
    <li>Your chosen username</li>
    <li>Your subscription / purchase entitlement state (cached from Apple StoreKit)</li>
  </ul>
  <p>You can clear all of this at any time from <strong>Progress → Reset App Data</strong>, or by uninstalling the app.</p>

  <h2>3. What we do NOT do</h2>
  <ul>
    <li>We do not upload your face photos.</li>
    <li>We do not run face recognition or identity matching.</li>
    <li>We do not share, sell, rent, or trade your personal data.</li>
    <li>We do not include third-party advertising SDKs or analytics tracking SDKs.</li>
    <li>We do not request the App Tracking Transparency (ATT) prompt because we do not track you across apps or websites.</li>
  </ul>

  <h2>4. Permissions</h2>
  <p><strong>Camera</strong> — required only when you choose to run a scan, so the app can capture the front and side photos used for on-device analysis. You may revoke camera access at any time in iOS Settings → M-Max → Camera.</p>

  <h2>5. Purchases</h2>
  <p>All purchases are processed by Apple via StoreKit. Receipts are validated by Apple. We do not see your payment details. You can manage or cancel subscriptions at any time in iOS Settings → your Apple ID → Subscriptions.</p>

  <h2>6. Children</h2>
  <p>M-Max is intended for users aged 13+ and is not directed to children under 13. We do not knowingly collect data from children under 13.</p>

  <h2>7. Self-only use</h2>
  <p>M-Max is intended for personal self-assessment of your own face. You agree not to use the app to capture, score, or evaluate other people without their explicit consent.</p>

  <h2>8. Contact</h2>
  <p>Questions or data requests: <a href="mailto:support@mmax.app">support@mmax.app</a></p>
`;

const SUPPORT_BODY = `
  <h1>Support</h1>
  <div class="updated">We're here to help.</div>

  <div class="callout">
    <p>The fastest way to reach us is by email — we usually reply within 1 business day.</p>
  </div>

  <h2>Email support</h2>
  <p><a href="mailto:support@mmax.app"><strong>support@mmax.app</strong></a></p>
  <p>When emailing, please include:</p>
  <ul>
    <li>Your device model and iOS version</li>
    <li>The app version (visible in <strong>Progress → Settings</strong>)</li>
    <li>A short description of what happened, with a screenshot if possible</li>
  </ul>

  <h2>Subscriptions &amp; billing</h2>
  <p>Subscriptions are managed by Apple. To view, change, or cancel your subscription:</p>
  <ul>
    <li>Open <strong>iOS Settings</strong></li>
    <li>Tap your Apple&nbsp;ID at the top</li>
    <li>Tap <strong>Subscriptions</strong></li>
    <li>Select <strong>Multi-Max</strong></li>
  </ul>
  <p>For refund requests, use Apple's <a href="https://reportaproblem.apple.com">Report a Problem</a> page — Apple processes all refunds for App Store purchases.</p>

  <h2>Common questions</h2>

  <h3>How do I restore a previous purchase?</h3>
  <p>Open the app, tap any paywall, and tap <strong>Restore Purchases</strong>. Make sure you're signed in with the same Apple ID you originally used.</p>

  <h3>Are my face photos uploaded?</h3>
  <p>No. All photos are processed entirely on your device and never leave it. See our <a href="/api/privacy">Privacy Policy</a> for full details.</p>

  <h3>How do I delete all my data?</h3>
  <p>In the app: <strong>Progress → Reset App Data</strong>. This wipes scans, scores, tips, streaks, badges, and your username. Uninstalling the app also removes all locally-stored data.</p>

  <h3>The scan isn't working / app crashed.</h3>
  <p>Make sure you've granted camera permission in iOS Settings → M-Max → Camera. If a scan still fails, fully close and reopen the app. If the issue persists, email us with the steps you took.</p>

  <h2>Legal</h2>
  <ul>
    <li><a href="/api/privacy">Privacy Policy</a></li>
    <li><a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Terms of Use (EULA)</a></li>
  </ul>
`;

router.get(["/privacy", "/privacy.html"], (_req, res) => {
  res.set("Content-Type", "text/html; charset=utf-8");
  res.send(SHELL("Privacy Policy", PRIVACY_BODY));
});

router.get(["/support", "/support.html"], (_req, res) => {
  res.set("Content-Type", "text/html; charset=utf-8");
  res.send(SHELL("Support", SUPPORT_BODY));
});

export default router;
