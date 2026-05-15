import { defineConfig } from "vitepress";

export default defineConfig({
  title: "TestAI",
  description:
    "TypeScript testing helpers for AI-related developer artifacts: agents, projects, MCP vendor stubs, and harness composition.",
  lang: "en-US",
  head: [
    ["meta", { name: "theme-color", content: "#004A7C" }],
    ["link", { rel: "icon", href: "/favicon.ico", sizes: "any" }],
    ["link", { rel: "icon", href: "/favicon.png", type: "image/png", sizes: "32x32" }],
    ["link", { rel: "apple-touch-icon", href: "/apple-touch-icon.png" }],
    ["meta", { property: "og:image", content: "https://testingai.ai/logo.png" }],
  ],
  themeConfig: {
    logo: "/logo-icon.png",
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
    editLink: {
      pattern:
        "https://github.com/qelos-io/testai/edit/main/docs/:path",
    },
  },
});
