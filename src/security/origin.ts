/** Exact server-configured origins; never trust client-supplied forwarding headers. */
export function isTrustedOrigin(
  origin: string | null,
  requestUrl: string,
  config: { siteUrl?: string; previewHost?: string; directHost?: string } = {},
): boolean {
  if (!origin) return false;
  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }
  if (
    !["http:", "https:"].includes(parsed.protocol) ||
    parsed.origin !== origin
  )
    return false;
  const trusted = new Set([new URL(requestUrl).origin]);
  // Next may build requestUrl with the bind address (0.0.0.0). Validate the
  // normal Host header for direct requests; do not use X-Forwarded-Host.
  if (config.directHost) {
    try {
      const direct = new URL(
        `${new URL(requestUrl).protocol}//${config.directHost}`,
      );
      if (
        direct.host === config.directHost &&
        direct.pathname === "/" &&
        !direct.username &&
        !direct.password
      )
        trusted.add(direct.origin);
    } catch {
      /* Invalid Host grants no access. */
    }
  }
  if (config.siteUrl) {
    try {
      const site = new URL(config.siteUrl);
      if (
        ["http:", "https:"].includes(site.protocol) &&
        !site.username &&
        !site.password
      )
        trusted.add(site.origin);
    } catch {
      /* Invalid configuration grants no access. */
    }
  }
  if (config.previewHost) {
    try {
      const preview = new URL(`https://${config.previewHost}`);
      if (
        preview.host === config.previewHost &&
        preview.pathname === "/" &&
        !preview.username &&
        !preview.password
      )
        trusted.add(preview.origin);
    } catch {
      /* Invalid configuration grants no access. */
    }
  }
  return trusted.has(origin);
}
