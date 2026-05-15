import node from "@astrojs/node";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "server",
  site: "http://121.43.244.6",
  security: {
    allowedDomains: [{ hostname: "121.43.244.6" }],
  },
  adapter: node({ mode: "standalone" }),
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: {
      theme: "github-dark",
      wrap: true
    }
  }
});
