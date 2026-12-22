import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const yapilandirma = [
  ...nextVitals,
  ...nextTs,
  { ignores: [".next/**", "out/**", "node_modules/**", ".preview/**", ".wrangler/**", ".icerik/**", "yedekler/**", "next-env.d.ts"] },
  {
    // Yönetim paneli bilinçli olarak tam sayfa geçişi kullanır: her /admin isteği sunucudaki oturum kapısından
    // (functions/admin/_middleware.ts) geçer; istemci tarafı yönlendirme bu denetimi atlardı. Görseller kullanıcı yüklemesidir
    // (R2), statik dışa aktarımda next/image iyileştiricisi yoktur.
    files: ["src/app/admin/**", "src/yonetim/**"],
    rules: {
      "@next/next/no-html-link-for-pages": "off",
      "@next/next/no-location-assign-relative-destination": "off",
      "@next/next/no-img-element": "off",
    },
  },
];

export default yapilandirma;
