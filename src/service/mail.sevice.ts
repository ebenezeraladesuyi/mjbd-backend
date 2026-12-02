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
    // inscription?: string; 
    lineTotal: number 
  }>;
  total: number;
}) {
  const itemsHtml = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:6px 8px;border-bottom:1px solid #eee">${i.productName}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee">${i.color} / ${i.size}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee">${i.quantity}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee">
          ${i.placement}${
            i.frontInscription ? ` · <strong>Front:</strong> "${i.frontInscription}"` : ""
          }${
            i.backInscription  ? ` · <strong>Back:</strong> "${i.backInscription}"`  : ""
          }
        </td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee">₦${i.lineTotal.toLocaleString()}</td>
      </tr>`
    )
    .join("");

  await sendMail({
    to: [{ email: env.COMPANY_EMAIL }],
    subject: `🛒 New Order — ${order.orderId}`,
    htmlContent: `
      <h2>New Paid Order</h2>
      <p><strong>Order ID:</strong> ${order.orderId}</p>
      <p><strong>Customer:</strong> ${order.customer.name} (${order.customer.email}, ${order.customer.phone})</p>
      <p><strong>Ship to:</strong> ${order.customer.address}, ${order.customer.state ?? ""} ${order.customer.country}</p>
      <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:14px">
        <thead><tr style="background:#f5f5f5">
          <th align="left" style="padding:8px">Product</th>
          <th align="left" style="padding:8px">Color/Size</th>
          <th align="left" style="padding:8px">Qty</th>
          <th align="left" style="padding:8px">Placement / Inscriptions</th>
          <th align="left" style="padding:8px">Total</th>
        </tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <p style="margin-top:16px;font-size:18px"><strong>Total: ₦${order.total.toLocaleString()}</strong></p>
    `,
  });
}


export async function sendOrderConfirmationToCustomer(order: {
  orderId: string;
  customer: { name: string; email: string };
  total: number;
}) {
  await sendMail({
    to: [{ email: order.customer.email, name: order.customer.name }],
    subject: `Your MJBD Order — ${order.orderId}`,
    htmlContent: `
      <h2>Thank you, ${order.customer.name}!</h2>
      <p>Your order has been confirmed and is now in production.</p>
      <p><strong>Order ID:</strong> ${order.orderId}</p>
      <p><strong>Total Paid:</strong> ₦${order.total.toLocaleString()}</p>
      <p>You can track your order anytime at <a href="${env.CLIENT_URL}/track">${env.CLIENT_URL}/track</a> using your Order ID.</p>
      <br/><p>— MJBD</p>
    `,
  });
}

export async function sendStatusUpdateToCustomer(order: {
  orderId: string;
  customer: { name: string; email: string };
  status: string;
}) {
  await sendMail({
    to: [{ email: order.customer.email, name: order.customer.name }],
    subject: `Order ${order.orderId} — ${order.status}`,
    htmlContent: `
      <h2>Order Update</h2>
      <p>Hi ${order.customer.name}, your order <strong>${order.orderId}</strong> status is now:</p>
      <p style="font-size:18px;padding:12px;background:#f5f5f5;border-radius:8px"><strong>${order.status}</strong></p>
      <p>Track anytime at <a href="${env.CLIENT_URL}/track">${env.CLIENT_URL}/track</a>.</p>
      <br/><p>— MJBD</p>
    `,
  });
}