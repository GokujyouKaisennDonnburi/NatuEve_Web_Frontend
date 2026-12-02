"use client";

import { QRCodeSVG } from "qrcode.react";

import { SMARTPHONE_GUIDE_URL } from "@/constants/pwa";

// PC 画面からスマホへ URL を渡すための QR コード（#475）。
// QR はこの案内ページ自体を指す。URL は定数（本番 URL）に固定し、
// 検証環境でも QR を読んだ先が正規の案内ページになるようにする。
export function SmartphoneGuideQrCode() {
  return (
    <QRCodeSVG
      value={SMARTPHONE_GUIDE_URL}
      marginSize={2}
      role="img"
      aria-label="なちゅいべの案内ページURLのQRコード"
      className="h-40 w-40"
    />
  );
}
