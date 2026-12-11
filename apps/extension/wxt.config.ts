import { defineConfig } from "wxt";

export default defineConfig({
  manifest: {
    name: "LABOUR AI Copilot",
    description: "Local annotation workspace. LABOUR editor integration is not configured.",
    permissions: ["sidePanel"],
    action: {
      default_title: "Open LABOUR AI Copilot",
    },
    side_panel: {
      default_path: "sidepanel.html",
    },
  },
});
