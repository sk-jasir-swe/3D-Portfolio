import React from "react";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#050608",
          borderRadius: "40px",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "26px",
            right: "26px",
            width: "26px",
            height: "26px",
            borderRadius: "999px",
            backgroundColor: "#C8FF2E",
          }}
        />
        <span
          style={{
            fontSize: "78px",
            fontWeight: 800,
            letterSpacing: "-0.05em",
            color: "#F4F5F7",
          }}
        >
          SJ
        </span>
      </div>
    ),
    size
  );
}
