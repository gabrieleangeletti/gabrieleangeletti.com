import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "gabrieleangeletti",
    compatibilityDate: "2026-05-15",
    compatibilityFlags: ["nodejs_compat"],
    observability: {
      enabled: true,
    },
    env: {
      VO2_API_BASE_URL: bindings.secret(),
      VO2_API_KEY: bindings.secret(),
    },
  },
});
