import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://kameshkanna.github.io",
  redirects: {
    "/projects": "/#work",
    "/publications": "/#papers",
    "/writing": "/#writing",
  },
});
