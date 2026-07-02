import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://TU-DOMINIO-DE-VERCEL.vercel.app";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/operador", "/mis-reservas"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}