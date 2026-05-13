import { defineConfig } from "vitepress";

export default defineConfig({
  title: "TestAI",
  description:
    "TypeScript testing helpers for AI-related developer artifacts: agents, projects, MCP vendor stubs, and harness composition.",
  head: [
    ["meta", { name: "theme-color", content: "#0d9488" }],
    ["link", { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }],
  ],
  themeConfig: {
    logo: "/logo.svg",
    nav: [
      { text: "Guide", link: "/guide/getting-started" },
      { text: "MCP", link: "/guide/mcp-stubs" },
      { text: "Preset projects", link: "/guide/preset-projects" },
      {
        text: "GitHub",
        link: "https://github.com/qelos-io/testai",
      },
    ],
    sidebar: [
      {
        text: "Introduction",
        items: [
          { text: "Getting started", link: "/guide/getting-started" },
          { text: "Installation", link: "/guide/installation" },
        ],
      },
      {
        text: "Core concepts",
        items: [
          { text: "Testing environment", link: "/guide/testing-environment" },
          { text: "Projects & fixtures", link: "/guide/projects" },
          { text: "Agents", link: "/guide/agents" },
          { text: "Vendor MCP stubs", link: "/guide/mcp-stubs" },
          { text: "Preset projects (pkg-*)", link: "/guide/preset-projects" },
        ],
      },
      {
        text: "Reference",
        items: [
          { text: "Monorepo layout", link: "/guide/monorepo" },
          { text: "Development", link: "/guide/development" },
        ],
      },
    ],
    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/qelos-io/testai",
      },
    ],
    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © testingai contributors",
    },
    search: {
      provider: "local",
    },
  },
});
