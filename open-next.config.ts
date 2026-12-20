import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Pages are either fixed at build time or made per request, so no paid cache storage is needed.
export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache });
