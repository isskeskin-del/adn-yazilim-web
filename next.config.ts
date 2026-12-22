import type { NextConfig } from "next";

// Statik dışa aktarım: tüm sayfalar derlemede HTML olarak üretilir (SEO için tam sunucu tarafı çıktı, düşük maliyetli statik barındırma).
// Form uç noktası Next.js'te değil, functions/api/talep.ts (Cloudflare Pages Function) içindedir.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
};
export default config;
