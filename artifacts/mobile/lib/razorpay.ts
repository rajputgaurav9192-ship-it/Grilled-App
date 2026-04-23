/**
 * Razorpay Standard Checkout HTML, rendered inside a WebView.
 * For production, you should create the order on a server using your secret key
 * and verify the payment signature server-side. The amount/currency are passed in.
 */

const KEY = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || "";

export type CheckoutParams = {
  amount: number; // in smallest unit (paise/cents)
  currency: string;
  email?: string;
  name?: string;
  description?: string;
};

export function buildCheckoutHtml(p: CheckoutParams): string {
  const safe = (s: string | undefined) => (s ?? "").replace(/"/g, '\\"');
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8" />
<style>
  html,body{margin:0;padding:0;background:#0a0a0a;color:#f5f1e8;font-family:-apple-system,system-ui,sans-serif;height:100%;}
  .wrap{display:flex;align-items:center;justify-content:center;height:100%;flex-direction:column;gap:16px;padding:24px;text-align:center;}
  .btn{background:#d4af37;color:#0a0a0a;border:none;padding:16px 32px;font-size:17px;font-weight:700;border-radius:14px;cursor:pointer;}
  .h{font-size:22px;font-weight:600;letter-spacing:0.2px;}
  .s{color:#8a8275;font-size:14px;line-height:1.5;}
</style></head>
<body>
<div class="wrap">
  <div class="h">Grilled Pro Subscription</div>
  <div class="s">${safe(p.description ?? "Unlimited recipes, premium AI generation.")}</div>
  <button id="pay" class="btn">Pay ${(p.amount / 100).toFixed(2)} ${p.currency}</button>
</div>
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
<script>
  function post(msg){
    if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(JSON.stringify(msg));}
  }
  var options = {
    key: "${safe(KEY)}",
    amount: ${p.amount},
    currency: "${safe(p.currency)}",
    name: "${safe(p.name ?? "Grilled Recipes")}",
    description: "${safe(p.description ?? "Pro Subscription")}",
    prefill: { email: "${safe(p.email)}" },
    theme: { color: "#d4af37", backdrop_color: "#0a0a0a" },
    handler: function(response){ post({ type:"success", response: response }); },
    modal: { ondismiss: function(){ post({ type:"dismiss" }); } }
  };
  var rzp = new Razorpay(options);
  rzp.on('payment.failed', function(r){ post({ type:"failed", error: r.error }); });
  document.getElementById('pay').addEventListener('click', function(){
    if(!"${safe(KEY)}"){ post({type:"error", message:"Missing Razorpay Key"}); return; }
    rzp.open();
  });
  // Auto-open
  setTimeout(function(){
    if("${safe(KEY)}") rzp.open();
  }, 350);
</script>
</body></html>`;
}

export const RAZORPAY_KEY_PRESENT = Boolean(KEY);

// Simple FX table to USD baseline so we can convert tiers per locale.
// In production use a live FX API.
const FX_TO_USD: Record<string, number> = {
  USD: 1, EUR: 1.07, GBP: 1.25, INR: 0.012, JPY: 0.0064, CNY: 0.14,
  CAD: 0.73, AUD: 0.66, BRL: 0.20, MXN: 0.058, AED: 0.27, SGD: 0.74,
};

export type PlanId = "basic" | "pro" | "yearly";

const USD_BASE: Record<PlanId, number> = {
  basic: 2.49, // weekly
  pro: 7.99, // monthly
  yearly: 56.99, // yearly
};

export function priceForCurrency(
  currency: string,
  plan: PlanId = "pro",
): { amount: number; display: string } {
  const usd = USD_BASE[plan];
  const fx = FX_TO_USD[currency.toUpperCase()] ?? 1;
  const local = usd / fx;
  let rounded: number;
  if (currency === "JPY") rounded = Math.round(local / 10) * 10;
  else if (currency === "INR") {
    rounded = Math.round(local / 10) * 10 - 1;
    if (rounded < local * 0.6) rounded = Math.round(local) - 0.01;
  } else {
    rounded = Math.round(local) - 0.01;
    if (rounded <= 0) rounded = Math.round(local * 100) / 100;
  }
  if (rounded <= 0) rounded = local;
  const minorUnits = currency === "JPY" ? Math.round(rounded) : Math.round(rounded * 100);
  const display = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: currency === "JPY" ? 0 : 2,
  }).format(rounded);
  return { amount: minorUnits, display };
}

export function currencyForLocale(locale: string | undefined): string {
  if (!locale) return "USD";
  const region = locale.split(/[-_]/)[1]?.toUpperCase();
  const map: Record<string, string> = {
    US: "USD", GB: "GBP", IN: "INR", JP: "JPY", CN: "CNY", DE: "EUR", FR: "EUR",
    ES: "EUR", IT: "EUR", PT: "EUR", BR: "BRL", MX: "MXN", AE: "AED", SG: "SGD",
    CA: "CAD", AU: "AUD",
  };
  return (region && map[region]) || "USD";
}
