export type PlatformId = "youtube" | "instagram" | "facebook" | "tiktok" | "vimeo" | "google-drive" | "dropbox" | "internet-archive";

export type PlatformDefinition = {
  id: PlatformId;
  name: string;
  domains: string[];
  category: "video" | "social" | "cloud-storage" | "public-archive";
  authorization: string;
  capabilities: string[];
  limitations: string;
  integrationStatus: "not-configured";
};

export const platformCatalog: PlatformDefinition[] = [
  {
    id: "youtube", name: "YouTube", domains: ["youtube.com", "youtu.be"], category: "video",
    authorization: "Official YouTube Data API for public metadata; creator-owned media must be exported through YouTube Studio or another owner-authorized route.",
    capabilities: ["Public video metadata lookup (API key required)", "Open the original video"],
    limitations: "The Data API is not a general-purpose video download API. Vidora does not extract streams or bypass YouTube restrictions.",
    integrationStatus: "not-configured",
  },
  {
    id: "instagram", name: "Instagram", domains: ["instagram.com"], category: "social",
    authorization: "Official Meta Instagram Platform APIs for eligible professional accounts, with explicit account-owner authorization.",
    capabilities: ["Authorized professional-account media management where Meta grants the required permissions"],
    limitations: "Personal-account access and general-purpose downloading are not provided. Requires a Meta developer app, app review where applicable and approved scopes.",
    integrationStatus: "not-configured",
  },
  {
    id: "facebook", name: "Facebook", domains: ["facebook.com", "fb.watch"], category: "social",
    authorization: "Official Meta Graph API with user/page permissions and any required app review.",
    capabilities: ["Authorized Page and account media workflows allowed by granted permissions"],
    limitations: "Private content and arbitrary video downloads are not supported. Requires Meta app credentials, review and owner consent.",
    integrationStatus: "not-configured",
  },
  {
    id: "tiktok", name: "TikTok", domains: ["tiktok.com"], category: "social",
    authorization: "TikTok for Developers APIs and approved OAuth scopes for the connected account.",
    capabilities: ["Authorized account profile and media metadata where approved by TikTok"],
    limitations: "API access depends on product approval and scopes. No scraping, stream extraction or restrictions bypass.",
    integrationStatus: "not-configured",
  },
  {
    id: "vimeo", name: "Vimeo", domains: ["vimeo.com"], category: "video",
    authorization: "Vimeo API with an account-authorized OAuth token and the appropriate owner/file scopes.",
    capabilities: ["Authorized account metadata", "Owner-enabled downloadable files when Vimeo exposes them"],
    limitations: "Requires OAuth app credentials and owner permission. No public-page scraping or access-control bypass.",
    integrationStatus: "not-configured",
  },
  {
    id: "google-drive", name: "Google Drive", domains: ["drive.google.com", "docs.google.com"], category: "cloud-storage",
    authorization: "Google OAuth consent and Drive API scopes granted by the file owner.",
    capabilities: ["List authorized files", "Import files the connected account can access"],
    limitations: "Shared/private files require the connected account's permission. OAuth consent and token storage are not configured yet.",
    integrationStatus: "not-configured",
  },
  {
    id: "dropbox", name: "Dropbox", domains: ["dropbox.com", "dl.dropboxusercontent.com"], category: "cloud-storage",
    authorization: "Dropbox OAuth and the user's approved file access.",
    capabilities: ["List authorized files", "Import files available to the connected account"],
    limitations: "OAuth app keys and secure token storage are not configured yet; shared-link access must follow Dropbox permissions.",
    integrationStatus: "not-configured",
  },
  {
    id: "internet-archive", name: "Internet Archive", domains: ["archive.org"], category: "public-archive",
    authorization: "Internet Archive metadata and item APIs, subject to each item's rights and access terms.",
    capabilities: ["Public item metadata", "Download files explicitly offered by the item"],
    limitations: "Public availability does not automatically mean unrestricted reuse. Check item-level rights and file availability.",
    integrationStatus: "not-configured",
  },
];

export function matchPlatform(hostname: string): PlatformDefinition | undefined {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  return platformCatalog.find((platform) =>
    platform.domains.some((domain) => host === domain || host.endsWith("." + domain)),
  );
}
