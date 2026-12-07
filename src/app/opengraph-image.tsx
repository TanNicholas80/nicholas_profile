import { ImageResponse } from "next/og";

export const alt = "Nicholas — Full-Stack Software Engineer & Digital Architect";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#080808",
          color: "#F2F2F0",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          backgroundImage:
            "radial-gradient(ellipse at top right, rgba(201,169,110,0.18), transparent 58%)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(255,255,255,0.12)",
            paddingBottom: "24px",
          }}
        >
          <span
            style={{
              fontSize: "22px",
              letterSpacing: "0.2em",
              fontWeight: 600,
              color: "#F2F2F0",
            }}
          >
            NICHOLAS.
          </span>
          <span
            style={{
              fontSize: "15px",
              letterSpacing: "0.22em",
              color: "#C9A96E",
            }}
          >
            ( PORTFOLIO — 2026 )
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "74px",
              lineHeight: 0.98,
              letterSpacing: "-0.03em",
              fontWeight: 500,
              color: "#F2F2F0",
            }}
          >
            Engineering enduring digital systems.
          </div>
          <div style={{ fontSize: "24px", color: "#A1A1AA", maxWidth: "820px" }}>
            Full-Stack Software Engineer — Next.js · TypeScript · PostgreSQL · GSAP
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "20px",
            fontSize: "15px",
            letterSpacing: "0.18em",
            color: "#8E8E93",
          }}
        >
          <span>FULL-STACK ENGINEER</span>
          <span style={{ color: "#C9A96E" }}>SURAKARTA · INDONESIA</span>
        </div>
      </div>
    ),
    { ...size },
  );
}

