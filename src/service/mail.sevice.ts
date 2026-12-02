import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

const BREVO_API = "https://api.brevo.com/v3/smtp/email";

interface MailParams {
  to: Array<{ email: string; name?: string }>;
  subject: string;
  htmlContent: string;
}

async function sendMail(params: MailParams): Promise<void> {
  const res = await fetch(BREVO_API, {
    method: "POST",
    headers: {
      "api-key": env.BREVO_API_KEY,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: "MJBD", email: env.MAIL_FROM },
      to: params.to,
      subject: params.subject,
      htmlContent: params.htmlContent,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    logger.error(`Brevo send failed (${res.status}): ${text}`);
    // Don't throw — email failure should not block order flow
  }
}

/* ============================================================
   Shared layout wrapper — keeps all emails on-brand and consistent
   ============================================================ */
function wrapLayout(opts: { preheader?: string; body: string }): string {
  const { preheader = "MJBD — Making JESUS a Big Deal", body } = opts;
  return `
<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <title>MJBD</title>
</head>
<body style="margin:0;padding:0;background:#F4F4F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#09032F;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F4F5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px -12px rgba(9,3,47,0.15);">

          <!-- Header -->
          <tr>
            <td style="background:#09032F;padding:32px 40px;text-align:center;">
              <div style="font-size:26px;font-weight:900;letter-spacing:0.28em;color:#FFFFFF;margin:0;">
                MJBD
              </div>
              <div style="height:3px;width:56px;background:#ED3237;margin:12px auto 0;border-radius:2px;"></div>
              <div style="font-size:10px;font-weight:700;letter-spacing:0.3em;color:rgba(255,255,255,0.55);margin-top:10px;text-transform:uppercase;">
                Making JESUS a Big Deal
              </div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              ${body}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#09032F;padding:28px 40px;text-align:center;">
              <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:0.25em;color:rgba(255,255,255,0.55);text-transform:uppercase;">
                Kingdom Streetwear · Worldwide Delivery
              </p>
              <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.4);line-height:1.6;">
                © ${new Date().getFullYear()} MJBD · <a href="${env.CLIENT_URL}" style="color:#ED3237;text-decoration:none;font-weight:600;">Visit store</a>
              </p>
            </td>
          </tr>
        </table>

        <p style="margin:20px auto 0;max-width:600px;font-size:11px;color:#9CA3AF;text-align:center;line-height:1.5;">
          You're receiving this email because of a recent order on MJBD.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/* ---------- Shared bits ---------- */
function heading(text: string): string {
  return `<h1 style="margin:0 0 8px;font-size:26px;line-height:1.25;font-weight:900;color:#09032F;">${text}</h1>`;
}

function subheading(text: string): string {
  return `<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:rgba(9,3,47,0.65);">${text}</p>`;
}

function infoPill(label: string, value: string): string {
  return `
  <td style="padding:6px;">
    <div style="border:1px solid rgba(9,3,47,0.1);border-radius:12px;padding:14px 16px;">
      <div style="font-size:10px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:rgba(9,3,47,0.5);margin-bottom:6px;">
        ${label}
      </div>
      <div style="font-size:16px;font-weight:800;color:#09032F;word-break:break-word;">
        ${value}
      </div>
    </div>
  </td>`;
}

function ctaButton(href: string, label: string): string {
  return `
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 0;">
    <tr>
      <td style="background:#ED3237;border-radius:999px;">
        <a href="${href}" style="display:inline-block;padding:14px 28px;font-size:13px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#FFFFFF;text-decoration:none;">
          ${label}
        </a>
      </td>
    </tr>
  </table>`;
}

/* ---------- Templates ---------- */

export async function sendNewOrderToCompany(order: {
  orderId: string;
  customer: { name: string; email: string; phone: string; address: string; country: string; state?: string };
  items: Array<{
    productName: string;
    color: string;
    size: string;
    quantity: number;
    placement: string;
    frontInscription?: string;
    backInscription?: string;
    lineTotal: number;
  }>;
  total: number;
}) {
  const itemsHtml = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:14px 10px;border-bottom:1px solid rgba(9,3,47,0.08);font-size:14px;color:#09032F;font-weight:700;">
          ${i.productName}
        </td>
        <td style="padding:14px 10px;border-bottom:1px solid rgba(9,3,47,0.08);font-size:13px;color:rgba(9,3,47,0.75);">
          ${i.color} / ${i.size}
        </td>
        <td style="padding:14px 10px;border-bottom:1px solid rgba(9,3,47,0.08);font-size:13px;color:rgba(9,3,47,0.75);text-align:center;">
          ${i.quantity}
        </td>
        <td style="padding:14px 10px;border-bottom:1px solid rgba(9,3,47,0.08);font-size:13px;color:rgba(9,3,47,0.75);">
          <div style="font-weight:700;color:#09032F;margin-bottom:2px;">${i.placement}</div>
          ${i.frontInscription ? `<div><span style="color:#ED3237;font-weight:700;">Front:</span> "${i.frontInscription}"</div>` : ""}
          ${i.backInscription ? `<div><span style="color:#ED3237;font-weight:700;">Back:</span> "${i.backInscription}"</div>` : ""}
        </td>
        <td style="padding:14px 10px;border-bottom:1px solid rgba(9,3,47,0.08);font-size:14px;color:#09032F;font-weight:800;text-align:right;white-space:nowrap;">
          ₦${i.lineTotal.toLocaleString()}
        </td>
      </tr>`
    )
    .join("");

  const body = `
    <div style="display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(237,50,55,0.1);font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:#ED3237;margin-bottom:16px;">
      New Paid Order
    </div>
    ${heading("A new order just came in.")}
    ${subheading("A customer has completed payment. Please review and begin production.")}

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:8px;">
      <tr>
        ${infoPill("Order ID", order.orderId)}
        ${infoPill("Total", `₦${order.total.toLocaleString()}`)}
      </tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      <tr>
        ${infoPill("Customer", `${order.customer.name}<br/><span style="font-weight:500;font-size:12px;color:rgba(9,3,47,0.6)">${order.customer.email} · ${order.customer.phone}</span>`)}
      </tr>
      <tr>
        ${infoPill("Ship To", `${order.customer.address}<br/><span style="font-weight:500;font-size:12px;color:rgba(9,3,47,0.6)">${order.customer.state ?? ""} ${order.customer.country}</span>`)}
      </tr>
    </table>

    <div style="font-size:10px;font-weight:800;letter-spacing:0.25em;text-transform:uppercase;color:rgba(9,3,47,0.5);margin-bottom:6px;">
      Order Items
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      <thead>
        <tr style="background:#09032F;">
          <th align="left" style="padding:10px;font-size:10px;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:#FFFFFF;">Product</th>
          <th align="left" style="padding:10px;font-size:10px;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:#FFFFFF;">Color / Size</th>
          <th align="center" style="padding:10px;font-size:10px;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:#FFFFFF;">Qty</th>
          <th align="left" style="padding:10px;font-size:10px;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:#FFFFFF;">Placement / Inscription</th>
          <th align="right" style="padding:10px;font-size:10px;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:#FFFFFF;">Total</th>
        </tr>
      </thead>
      <tbody>${itemsHtml}</tbody>
    </table>
  `;

  await sendMail({
    to: [{ email: env.COMPANY_EMAIL }],
    subject: `🛒 New Order — ${order.orderId}`,
    htmlContent: wrapLayout({ preheader: `New paid order ${order.orderId}`, body }),
  });
}

export async function sendOrderConfirmationToCustomer(order: {
  orderId: string;
  customer: { name: string; email: string };
  total: number;
}) {
  const body = `
    <div style="display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(237,50,55,0.1);font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:#ED3237;margin-bottom:16px;">
      Order Confirmed
    </div>
    ${heading(`Thank you, ${order.customer.name}!`)}
    ${subheading("Your payment was received and your order is now in production. We'll keep you updated at every step.")}

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        ${infoPill("Order ID", order.orderId)}
        ${infoPill("Total Paid", `₦${order.total.toLocaleString()}`)}
      </tr>
    </table>

    <div style="margin-top:24px;padding:20px;border-radius:12px;background:rgba(9,3,47,0.04);border-left:3px solid #ED3237;">
      <p style="margin:0;font-size:13px;line-height:1.6;color:rgba(9,3,47,0.75);">
        <strong style="color:#09032F;">What happens next?</strong><br/>
        Your order moves through production, quality checks, and delivery. Track it anytime using your Order ID.
      </p>
    </div>

    ${ctaButton(`${env.CLIENT_URL}/track`, "Track Your Order")}
  `;

  await sendMail({
    to: [{ email: order.customer.email, name: order.customer.name }],
    subject: `Your MJBD Order — ${order.orderId}`,
    htmlContent: wrapLayout({ preheader: `Your MJBD order ${order.orderId} is confirmed`, body }),
  });
}

export async function sendStatusUpdateToCustomer(order: {
  orderId: string;
  customer: { name: string; email: string };
  status: string;
}) {
  const body = `
    <div style="display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(9,3,47,0.06);font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:#09032F;margin-bottom:16px;">
      Order Update
    </div>
    ${heading("Your order has moved.")}
    ${subheading(`Hi ${order.customer.name}, here's the latest on <strong style="color:#09032F;">${order.orderId}</strong>.`)}

    <div style="margin:8px 0 0;padding:24px;border-radius:14px;background:#09032F;text-align:center;">
      <div style="font-size:10px;font-weight:800;letter-spacing:0.3em;text-transform:uppercase;color:rgba(255,255,255,0.5);margin-bottom:10px;">
        Current Status
      </div>
      <div style="font-size:22px;font-weight:900;color:#FFFFFF;letter-spacing:0.02em;">
        ${order.status}
      </div>
      <div style="height:3px;width:40px;background:#ED3237;margin:14px auto 0;border-radius:2px;"></div>
    </div>

    ${ctaButton(`${env.CLIENT_URL}/track`, "View Full Timeline")}
  `;

  await sendMail({
    to: [{ email: order.customer.email, name: order.customer.name }],
    subject: `Order ${order.orderId} — ${order.status}`,
    htmlContent: wrapLayout({ preheader: `Order ${order.orderId} is now ${order.status}`, body }),
  });
}