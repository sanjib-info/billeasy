const vercelProductionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
  || (process.env.VERCEL_ENV === "production" ? process.env.VERCEL_URL : undefined);

const configuredUrl = process.env.SITE_URL
  || (vercelProductionHost ? `https://${vercelProductionHost}` : "http://localhost:3000");

const parsedUrl = new URL(configuredUrl);
if (!["http:", "https:"].includes(parsedUrl.protocol)
  || parsedUrl.username || parsedUrl.password || parsedUrl.pathname !== "/"
  || parsedUrl.search || parsedUrl.hash) {
  throw new Error("SITE_URL must be an http(s) origin without a path or credentials.");
}

export const siteUrl = parsedUrl.origin;
export const isPreviewDeployment = process.env.VERCEL_ENV === "preview";

export const publicOpenGraphImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "BillEasy free billing for small shops, with a sample receipt",
};
