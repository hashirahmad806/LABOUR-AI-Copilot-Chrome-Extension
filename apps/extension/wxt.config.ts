import { defineConfig } from "wxt";

export default defineConfig({
  manifest: {
    name: "LABOUR AI Copilot (Mock Development)",
    description: "Mock-first annotation review shell. LABOUR editor integration is not configured.",
    permissions: ["sidePanel"],
    host_permissions: ["http://localhost:8787/*", "http://127.0.0.1:8787/*"],
    action: {
      default_title: "Open LABOUR AI Copilot",
    },
    side_panel: {
      default_path: "sidepanel.html",
    },
  },
});
