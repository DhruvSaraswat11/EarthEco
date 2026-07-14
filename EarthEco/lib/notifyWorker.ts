// Sends an SMS to the demo worker whenever a user submits e-waste.
// Uses Fast2SMS's Quick SMS route ("q") — works for Indian numbers without
// DLT template registration, good for demos/internal alerts.
// Get a free API key from https://www.fast2sms.com (Dev API section).
//
// To go live later with your own DLT-approved sender ID + message template,
// switch route: "q" to route: "dlt" and pass sender_id + message (template id).

interface SubmissionSmsInfo {
  brand?: string;
  model?: string;
  category?: string;
  location?: string;
  siteName?: string;
  type: string;
}

export async function notifyWorker(info: SubmissionSmsInfo): Promise<void> {
  const rawPhone = process.env.WORKER_PHONE;
  const apiKey = process.env.FAST2SMS_API_KEY;

  if (!rawPhone) {
    console.warn("notifyWorker: WORKER_PHONE not set in .env.local — skipping SMS.");
    return;
  }
  if (!apiKey) {
    console.warn("notifyWorker: FAST2SMS_API_KEY not set in .env.local — skipping SMS.");
    return;
  }

  // Fast2SMS Quick SMS expects a bare 10-digit Indian number — strip +91/91 if present.
  const phone = rawPhone.replace(/^\+?91/, "").replace(/\D/g, "");

  const item = [info.brand, info.model].filter(Boolean).join(" ") || info.category || "a device";
  const place = info.siteName || info.location || "unspecified location";
  const action = info.type === "dropoff" ? "Drop-off scheduled" : "New pickup request";

  const message = `ReCircuit: ${action} - ${item} (${info.category ?? "n/a"}) at ${place}. Check your dashboard for details.`;

  try {
    const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: apiKey,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        route: "q",
        message,
        language: "english",
        flash: "0",
        numbers: phone,
      }),
    });
    const data = await res.json();
    if (!data.return) {
      console.error("notifyWorker: Fast2SMS failed:", data.message || data);
    } else {
      console.log("notifyWorker: SMS sent to worker, request id:", data.request_id);
    }
  } catch (err) {
    console.error("notifyWorker: request failed:", err);
  }
}
