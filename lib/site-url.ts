type SiteUrlEnvironment = {
  NEXT_PUBLIC_APP_URL?: string;
  NODE_ENV?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  VERCEL_URL?: string;
};

function parseHttpUrl(rawUrl: string): URL {
  const url = new URL(rawUrl);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("The application URL must use http or https.");
  }
  return url;
}

function vercelUrl(hostname: string): string {
  return /^https?:\/\//u.test(hostname) ? hostname : `https://${hostname}`;
}

export function getSiteUrl(environment: SiteUrlEnvironment = process.env): URL {
  if (environment.NEXT_PUBLIC_APP_URL) {
    return parseHttpUrl(environment.NEXT_PUBLIC_APP_URL);
  }

  const vercelHostname =
    environment.VERCEL_PROJECT_PRODUCTION_URL ?? environment.VERCEL_URL;
  if (vercelHostname) {
    return parseHttpUrl(vercelUrl(vercelHostname));
  }

  if (environment.NODE_ENV === "production") {
    throw new Error(
      "A production application URL is required. Set NEXT_PUBLIC_APP_URL or a Vercel URL environment variable."
    );
  }

  return new URL("http://localhost:3000");
}
