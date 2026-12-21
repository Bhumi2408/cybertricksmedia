import { NextResponse } from "next/server";
import { saveLead } from "@/server/leads";
import { isDbConfigured } from "@/server/db";

export async function POST(req) {
  try {
    const data = await req.json();

    console.log("PAYMENT RECEIVED:", {
      payment_id: data.payment_id,
      amount: data.amount,
      name: `${data.first_name} ${data.last_name}`,
      company: data.company,
      email: data.email,
      mobile: data.mobile,
      payment_for: data.payment_for,
      at: new Date().toISOString(),
    });

    // Copy to Admin → Lead Inbox. Note: this is what the browser reported after Razorpay checkout —
    // always confirm the payment ID in the Razorpay dashboard.
    if (isDbConfigured()) {
      const s = (v) => (v === undefined || v === null ? "" : String(v));
      await saveLead({
        source: "payment",
        fields: {
          Name: `${s(data.first_name)} ${s(data.last_name)}`.trim(),
          Company: s(data.company),
          Email: s(data.email),
          Mobile: s(data.mobile),
          Amount: s(data.amount),
          "Payment for": s(data.payment_for),
          "Razorpay payment ID": s(data.payment_id),
          Address: [data.address, data.city, data.state, data.zip, data.country].filter(Boolean).join(", "),
          Details: s(data.details),
        },
        page: "/how-to-pay",
        ip: (req.headers.get("x-forwarded-for") || "").split(",")[0].trim(),
        ua: req.headers.get("user-agent") || "",
      }).catch((err) => console.error("[payment] lead not saved:", err.message));
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
