export type PlatformId = "youtube" | "instagram" | "facebook" | "vimeo" | "internet-archive" | "whatsapp" | "telegram" | "sharechat" | "moj" | "josh" | "jiohotstar" | "threads" | "snapchat" | "x" | "pinterest" | "linkedin" | "reddit" | "discord" | "chingari";

export type PlatformDefinition = {
  id: PlatformId;
  name: string;
  domains: string[];
  category: "video" | "social" | "public-archive";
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
    limitations: "The Data API is not a general-purpose video download API. Videofoundery does not extract streams or bypass YouTube restrictions.",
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
    id: "whatsapp", name: "WhatsApp", domains: ["whatsapp.com", "wa.me"], category: "social",
    authorization: "WhatsApp Business Platform Cloud API for opted-in business messaging; shared links open in WhatsApp.",
    capabilities: ["Recognize WhatsApp invite and share links", "Open shared content in WhatsApp"],
    limitations: "Personal chats and private media are not readable by Videofoundery. Business API access requires Meta setup and user consent.",
    integrationStatus: "not-configured",
  },
  {
    id: "telegram", name: "Telegram", domains: ["t.me", "telegram.me", "telegram.org"], category: "social",
    authorization: "Telegram public links can be opened directly; bot workflows require a user-added bot and Telegram Bot API permissions.",
    capabilities: ["Recognize public channel, post and invite links", "Open public Telegram content"],
    limitations: "Private chats and private channel content are not accessible without explicit membership/authorization. Bot API is not a general personal-account media API.",
    integrationStatus: "not-configured",
  },
  {
    id: "sharechat", name: "ShareChat", domains: ["sharechat.com"], category: "social",
    authorization: "Public link recognition and official partner/API access only where ShareChat makes it available.",
    capabilities: ["Recognize ShareChat post and media links", "Open the original post"],
    limitations: "No assumed public download API or account connection; private content and restricted media remain unavailable.",
    integrationStatus: "not-configured",
  },
  {
    id: "moj", name: "Moj", domains: ["mojapp.in", "mojapp.com"], category: "social",
    authorization: "Public link recognition and official partner/API access only where Moj makes it available.",
    capabilities: ["Recognize Moj short-video links", "Open the original video"],
    limitations: "No assumed public download API or account connection; no scraping or access-control bypass.",
    integrationStatus: "not-configured",
  },
  {
    id: "josh", name: "Josh", domains: ["myjosh.in", "josh.in"], category: "social",
    authorization: "Public link recognition and official partner/API access only where Josh makes it available.",
    capabilities: ["Recognize Josh public content links", "Open the original post"],
    limitations: "Josh's current app focus includes live calls and chat; no assumed general-purpose media download API or account connection.",
    integrationStatus: "not-configured",
  },
  {
    id: "chingari", name: "Chingari", domains: ["chingari.io"], category: "social",
    authorization: "Public link recognition; use official Chingari APIs or partner access only if the provider makes them available.",
    capabilities: ["Recognize Chingari website links", "Open the original Chingari page"],
    limitations: "No assumed public download API or account connection. Respect paid content, privacy controls and creator permissions.",
    integrationStatus: "not-configured",
  },
  {
    id: "threads", name: "Threads", domains: ["threads.net"], category: "social",
    authorization: "Official Meta Threads API and approved OAuth permissions for eligible accounts.",
    capabilities: ["Recognize Threads post links", "Open the original post"],
    limitations: "API access is permission- and account-dependent; no scraping or arbitrary media extraction.",
    integrationStatus: "not-configured",
  },
  {
    id: "snapchat", name: "Snapchat", domains: ["snapchat.com"], category: "social",
    authorization: "Official Snap developer integrations where available and explicitly authorized.",
    capabilities: ["Recognize public Snapchat profile and Spotlight links", "Open the original Snapchat page"],
    limitations: "Private Snaps, chats and account media are not accessible through link recognition. No session-cookie or private-content extraction.",
    integrationStatus: "not-configured",
  },
  {
    id: "x", name: "X", domains: ["x.com", "twitter.com"], category: "social",
    authorization: "Official X API access under the applicable developer plan and account permissions.",
    capabilities: ["Recognize public post links", "Open the original post"],
    limitations: "API availability and media access depend on X developer access and terms; no scraping or private-post extraction.",
    integrationStatus: "not-configured",
  },
  {
    id: "pinterest", name: "Pinterest", domains: ["pinterest.com", "pin.it"], category: "social",
    authorization: "Official Pinterest API and approved scopes for the connected account.",
    capabilities: ["Recognize Pin and board links", "Open the original Pin"],
    limitations: "Private boards and restricted media require account permission; no scraping or access-control bypass.",
    integrationStatus: "not-configured",
  },
  {
    id: "linkedin", name: "LinkedIn", domains: ["linkedin.com"], category: "social",
    authorization: "Official LinkedIn APIs and approved products/scopes for the member or organization.",
    capabilities: ["Recognize public post and profile links", "Open the original LinkedIn page"],
    limitations: "API access is restricted by LinkedIn products and permissions; no scraping or private media extraction.",
    integrationStatus: "not-configured",
  },
  {
    id: "reddit", name: "Reddit", domains: ["reddit.com", "redd.it"], category: "social",
    authorization: "Official Reddit API using an approved app and the relevant user consent.",
    capabilities: ["Recognize public post links", "Open the original Reddit post"],
    limitations: "Respect Reddit API terms, subreddit rules and content-owner rights; no private-community or restricted-content extraction.",
    integrationStatus: "not-configured",
  },
  {
    id: "discord", name: "Discord", domains: ["discord.com", "discord.gg"], category: "social",
    authorization: "Discord OAuth2 and bot integrations with explicit user/server authorization.",
    capabilities: ["Recognize invite and shared message links", "Open the original Discord destination"],
    limitations: "Private server messages and attachments are not accessible unless the user authorizes a permitted bot/app workflow.",
    integrationStatus: "not-configured",
  },
  {
    id: "jiohotstar", name: "JioHotstar", domains: ["jiohotstar.com", "hotstar.com"], category: "video",
    authorization: "Official JioHotstar integrations or partner access only where explicitly provided by the service.",
    capabilities: ["Recognize JioHotstar content links", "Open the original title"],
    limitations: "Subscription streaming content is not downloadable through Videofoundery. DRM, stream extraction and copying protected content are not supported.",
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
    id: "internet-archive", name: "Internet Archive", domains: ["archive.org"], category: "public-archive",
    authorization: "Internet Archive metadata and item APIs, subject to each item's rights and access terms.",
    capabilities: ["Public item metadata", "Download files explicitly offered by the item"],
    limitations: "Public availability does not automatically mean unrestricted reuse. Check item-level rights and file availability.",
    integrationStatus: "not-configured",
  },
];

export function matchPlatform(hostname: string): PlatformDefinition | undefined {
  const host = hostname.toLowerCase().replace(/^www\\./, "");
  return platformCatalog.find((platform) =>
    platform.domains.some((domain) => host === domain || host.endsWith("." + domain)),
  );
}
