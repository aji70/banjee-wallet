import { ImageResponse } from "next/og";

export const alt = "BANJEE Wallets — Naira, USDC and bill payments, from WhatsApp to the web";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#f4f5f3",
        color: "#0f1512",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 18,
            background: "#0a7a4e",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 40,
            fontWeight: 700,
          }}
        >
          B
        </div>
        <div style={{ fontSize: 36, fontWeight: 700 }}>BANJEE Wallets</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            fontSize: 68,
            fontWeight: 700,
            letterSpacing: -2,
            lineHeight: 1.08,
            maxWidth: 950,
          }}
        >
          Your BANJEE money, open whenever you need it.
        </div>
        <div style={{ fontSize: 30, color: "#58625d" }}>
          Naira · USDC · Transfers · Airtime, data, TV, electricity
        </div>
      </div>
    </div>,
    size,
  );
}
