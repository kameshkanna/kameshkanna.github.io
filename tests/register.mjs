import { registerHooks } from "node:module";

const source = new URL("../src/", import.meta.url);

registerHooks({
  /** Resolve the site's "@/" imports the way Astro does. */
  resolve(specifier, context, next) {
    return next(specifier.startsWith("@/") ? new URL(`${specifier.slice(2)}.ts`, source).href : specifier, context);
  },
});
