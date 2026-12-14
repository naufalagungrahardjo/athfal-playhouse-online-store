import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const escapeHtml = (value: unknown): string => {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Supabase credentials not configured");
    }

    const body = await req.json().catch(() => ({}));
    const orderId = body?.orderId;
    const lookupToken = body?.lookupToken;
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!orderId || typeof orderId !== "string" || !UUID_RE.test(orderId) ||
        !lookupToken || typeof lookupToken !== "string" || !UUID_RE.test(lookupToken)) {
      return new Response(
        JSON.stringify({ success: false, error: "orderId and lookupToken are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // SECURITY: Fetch ALL email content from the database — never trust the request body.
    // This prevents attackers from spoofing email content (customer name, items, totals, etc.)
    // by calling this endpoint with a valid orderId and arbitrary payload.
    const { data: orderRow, error: orderLookupError } = await supabaseAdmin
      .from("orders")
      .select("id, customer_name, customer_email, customer_phone, customer_address, child_name, child_age, child_birthdate, guardian_status, notes, payment_method, total_amount, subtotal, tax_amount, discount_amount, promo_code, created_at")
      .eq("id", orderId)
      .eq("lookup_token", lookupToken)
      .maybeSingle();
    if (orderLookupError || !orderRow) {
      return new Response(
        JSON.stringify({ success: false, error: "Order not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // SECURITY: Only allow alerting on freshly-created orders (within 15 minutes of creation).
    // This limits the ability to repeatedly spam admins by replaying old orderIds.
    if (orderRow.created_at) {
      const ageMs = Date.now() - new Date(orderRow.created_at).getTime();
      if (ageMs > 15 * 60 * 1000) {
        return new Response(
          JSON.stringify({ success: false, error: "Order too old for alert" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // SECURITY: Idempotency — claim the alert atomically so the email is sent at most
    // once per order. This prevents attackers (or retries) from spamming admin inboxes
    // by repeatedly invoking this endpoint with a valid recent orderId.
    const { data: claimed, error: claimError } = await supabaseAdmin
      .from("orders")
      .update({ order_alert_sent_at: new Date().toISOString() })
      .eq("id", orderId)
      .is("order_alert_sent_at", null)
      .select("id");
    if (claimError) {
      throw new Error(`Failed to claim order alert: ${claimError.message}`);
    }
    if (!claimed || claimed.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "Alert already sent for this order" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: dbItems } = await supabaseAdmin
      .from("order_items")
      .select("product_name, product_price, quantity, session_name, installment_plan_name")
      .eq("order_id", orderId);

    const customerName = orderRow.customer_name;
    const customerEmail = orderRow.customer_email;
    const customerPhone = orderRow.customer_phone;
    const customerAddress = orderRow.customer_address;
    const childName = orderRow.child_name;
    const childAge = orderRow.child_age;
    const childBirthdate = orderRow.child_birthdate;
    const guardianStatus = orderRow.guardian_status;
    const notes = orderRow.notes;
    const paymentMethod = orderRow.payment_method;
    const totalAmount = orderRow.total_amount;
    const subtotal = orderRow.subtotal;
    const taxAmount = orderRow.tax_amount;
    const discountAmount = orderRow.discount_amount;
    const promoCode = orderRow.promo_code;
    const items = dbItems || [];

    const { data: alertAdmins, error: adminError } = await supabaseAdmin
      .from("admin_accounts")
      .select("email")
      .eq("order_alerts", true);

    if (adminError) {
      throw new Error(`Failed to fetch alert recipients: ${adminError.message}`);
    }

    if (!alertAdmins || alertAdmins.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No alert recipients configured" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const recipientEmails = alertAdmins.map((a: any) => a.email);

    // Format items list
    const itemsList = items?.map((item: any) => {
      const details: string[] = [];
      if (item.session_name) details.push(`Session: ${escapeHtml(item.session_name)}`);
      if (item.installment_plan_name) details.push(`Plan: ${escapeHtml(item.installment_plan_name)}`);
      const detailsHtml = details.length > 0
        ? `<br><span style="color: #555; font-size: 13px;">&nbsp;&nbsp;${details.join(" &bull; ")}</span>`
        : "";
      return `• ${escapeHtml(item.product_name)} x${escapeHtml(item.quantity)} - Rp ${Number(item.product_price * item.quantity).toLocaleString("id-ID")}${detailsHtml}`;
    }).join("<br>") || "No items";

    const formattedTotal = `Rp ${Number(totalAmount).toLocaleString("id-ID")}`;
    const formattedSubtotal = `Rp ${Number(subtotal || 0).toLocaleString("id-ID")}`;
    const formattedTax = `Rp ${Number(taxAmount || 0).toLocaleString("id-ID")}`;
    const formattedDiscount = discountAmount ? `Rp ${Number(discountAmount).toLocaleString("id-ID")}` : null;
    const shortId = String(orderId).slice(0, 8).toUpperCase();

    // Format child info section
    let childInfoSection = "";
    if (childName || childAge || childBirthdate || guardianStatus) {
      childInfoSection = `
          <tr>
            <td colspan="2" style="padding: 12px; background: #fff3f4; border-top: 2px solid #e91e63;">
              <h4 style="margin: 0 0 8px 0; color: #e91e63; font-size: 14px;">👶 Child Information</h4>
            </td>
          </tr>
          ${childName ? `
          <tr style="background: #fff3f4;">
            <td style="padding: 8px; font-weight: bold; color: #555; width: 35%;">Child Name</td>
            <td style="padding: 8px;">${escapeHtml(childName)}</td>
          </tr>` : ""}
          ${childAge ? `
          <tr style="background: #fff3f4;">
            <td style="padding: 8px; font-weight: bold; color: #555;">Child Age</td>
            <td style="padding: 8px;">${escapeHtml(childAge)}</td>
          </tr>` : ""}
          ${childBirthdate ? `
          <tr style="background: #fff3f4;">
            <td style="padding: 8px; font-weight: bold; color: #555;">Child Birthdate</td>
            <td style="padding: 8px;">${escapeHtml(new Date(childBirthdate).toLocaleDateString("id-ID"))}</td>
          </tr>` : ""}
          ${guardianStatus ? `
          <tr style="background: #fff3f4;">
            <td style="padding: 8px; font-weight: bold; color: #555;">Guardian Status</td>
            <td style="padding: 8px;">${escapeHtml(guardianStatus)}</td>
          </tr>` : ""}
      `;
    }

    const isPlayspace = !!notes && String(notes).includes("[Reservasi Playspace]");
    let playspaceSection = "";
    if (isPlayspace) {
      const rows = String(notes).split("\n").map((l: string) => l.trim())
        .filter((l: string) => l && l !== "[Reservasi Playspace]" && l.includes(":"))
        .map((l: string, i: number) => {
          const k = l.indexOf(":");
          return `<tr${i % 2 === 0 ? ' style="background: #fff5f8;"' : ""}>
            <td style="padding: 8px; font-weight: bold; color: #555; width: 35%;">${escapeHtml(l.slice(0, k).trim())}</td>
            <td style="padding: 8px;">${escapeHtml(l.slice(k + 1).trim() || "-")}</td>
          </tr>`;
        }).join("");
      playspaceSection = `
        <h3 style="color: #333; margin: 20px 0 10px 0;">🎉 Informasi Reservasi Playspace</h3>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; border: 1px solid #f8bbd0;">${rows}</table>`;
    }

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #e91e63; border-bottom: 2px solid #e91e63; padding-bottom: 10px;">
          🛒 New Order Alert
        </h2>
        <p>A new order has been placed on Athfal Playhouse!</p>
        
        <h3 style="color: #333; margin: 20px 0 10px 0;">📋 Order Details</h3>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
          <tr style="background: #f9f9f9;">
            <td style="padding: 8px; font-weight: bold; color: #555; width: 35%;">Order ID</td>
            <td style="padding: 8px;">#${escapeHtml(shortId)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold; color: #555;">Payment Method</td>
            <td style="padding: 8px;">${escapeHtml(paymentMethod || "N/A")}</td>
          </tr>
          ${promoCode ? `
          <tr style="background: #f9f9f9;">
            <td style="padding: 8px; font-weight: bold; color: #555;">Promo Code Used</td>
            <td style="padding: 8px;">${escapeHtml(promoCode)}</td>
          </tr>` : ""}
        </table>

        <h3 style="color: #333; margin: 20px 0 10px 0;">👤 Customer Information</h3>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
          <tr style="background: #f0f8ff;">
            <td style="padding: 8px; font-weight: bold; color: #555; width: 35%;">Name</td>
            <td style="padding: 8px;">${escapeHtml(customerName || "N/A")}</td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold; color: #555;">Email</td>
            <td style="padding: 8px;">${escapeHtml(customerEmail || "N/A")}</td>
          </tr>
          <tr style="background: #f0f8ff;">
            <td style="padding: 8px; font-weight: bold; color: #555;">Phone</td>
            <td style="padding: 8px;">${escapeHtml(customerPhone || "N/A")}</td>
          </tr>
          ${customerAddress ? `
          <tr>
            <td style="padding: 8px; font-weight: bold; color: #555; vertical-align: top;">Address</td>
            <td style="padding: 8px; white-space: pre-line;">${escapeHtml(customerAddress)}</td>
          </tr>` : ""}
          ${isPlayspace ? "" : childInfoSection}
          ${notes && !isPlayspace ? `
          <tr style="background: #fffbe6;">
            <td style="padding: 8px; font-weight: bold; color: #555; vertical-align: top;">Notes</td>
            <td style="padding: 8px; white-space: pre-line;">${escapeHtml(notes)}</td>
          </tr>` : ""}
        </table>
        ${playspaceSection}

        <h3 style="color: #333; margin: 20px 0 10px 0;">💰 Payment Summary</h3>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
          <tr style="background: #f9f9f9;">
            <td style="padding: 8px; font-weight: bold; color: #555; width: 35%;">Subtotal</td>
            <td style="padding: 8px;">${formattedSubtotal}</td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold; color: #555;">Tax</td>
            <td style="padding: 8px;">${formattedTax}</td>
          </tr>
          ${formattedDiscount ? `
          <tr style="background: #f9f9f9;">
            <td style="padding: 8px; font-weight: bold; color: #555;">Discount</td>
            <td style="padding: 8px; color: #e91e63;">-${formattedDiscount}</td>
          </tr>` : ""}
          <tr style="background: #e91e63; color: white;">
            <td style="padding: 12px; font-weight: bold;">Total Amount</td>
            <td style="padding: 12px; font-weight: bold; font-size: 16px;">${formattedTotal}</td>
          </tr>
        </table>

        <h3 style="color: #333; margin: 20px 0 10px 0;">📦 Items Ordered</h3>
        <div style="background: #f9f9f9; padding: 16px; border-radius: 8px; line-height: 1.8;">
          ${itemsList}
        </div>

        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0 20px 0;">
        <p style="color: #999; font-size: 12px; line-height: 1.5;">
          This is an automated notification from Athfal Playhouse order system.<br>
          You can disable these alerts in Admin → Accounts.
        </p>
      </div>
    `;

    // Send email via Resend
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Athfal Playhouse <halo@athfalplayhouse.com>",
        to: recipientEmails,
        subject: `🛒 New Order #${shortId} - ${(customerName || "Guest").toString().slice(0, 100)} (${formattedTotal})`,
        html: htmlBody,
      }),
    });

    const resendData = await resendRes.json();

    if (!resendRes.ok) {
      throw new Error(`Resend API error [${resendRes.status}]: ${JSON.stringify(resendData)}`);
    }

    return new Response(
      JSON.stringify({ success: true, emailsSent: recipientEmails.length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Order alert email error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
