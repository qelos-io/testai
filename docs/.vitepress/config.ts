import { defineConfig } from "vitepress";
import type { HeadConfig, PageData } from "vitepress";
import llmstxt from "vitepress-plugin-llms";

const SITE_ORIGIN = "https://testingai.ai";
const SITE_NAME = "TestAI";
const DEFAULT_DESCRIPTION =
  "TypeScript testing helpers for AI-related developer artifacts: agents, projects, MCP vendor stubs, and harness composition.";
const OG_IMAGE = `${SITE_ORIGIN}/logo.png`;

function pageCanonical(relativePath: string): string {
  const slug = relativePath.replace(/\.md$/, "");
  if (slug === "index") {
    return `${SITE_ORIGIN}/`;
  }
  return `${SITE_ORIGIN}/${slug}.html`;
}

function socialHead(pageData: PageData): HeadConfig[] {
  const url = pageCanonical(pageData.relativePath);
  const description = pageData.description || DEFAULT_DESCRIPTION;
  const socialTitle =
    pageData.frontmatter.layout === "home"
      ? SITE_NAME
      : `${pageData.title} | ${SITE_NAME}`;
  return [
    ["link", { rel: "canonical", href: url }],
    ["meta", { property: "og:url", content: url }],
    ["meta", { property: "og:title", content: socialTitle }],
    ["meta", { property: "og:description", content: description }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:title", content: socialTitle }],
    ["meta", { name: "twitter:description", content: description }],
    ["meta", { name: "twitter:image", content: OG_IMAGE }],
  ];
}

export default defineConfig({
  title: SITE_NAME,
  description: DEFAULT_DESCRIPTION,
  lang: "en-US",
  head: [
    ["meta", { name: "theme-color", content: "#004A7C" }],
    ["meta", { name: "robots", content: "index, follow" }],
    ["meta", { name: "keywords", content: "TestAI, testing, TypeScript, MCP, AI agents, Vitest, test harness, Claude Code" }],
    ["meta", { property: "og:site_name", content: SITE_NAME }],
    ["meta", { property: "og:locale", content: "en_US" }],
    ["meta", { property: "og:image", content: OG_IMAGE }],
    ["meta", { property: "og:image:alt", content: `${SITE_NAME} logo` }],
    ["link", { rel: "icon", href: "/favicon.ico", sizes: "any" }],
    ["link", { rel: "icon", href: "/favicon.png", type: "image/png", sizes: "32x32" }],
    ["link", { rel: "apple-touch-icon", href: "/apple-touch-icon.png" }],
  ],
  sitemap: {
    hostname: SITE_ORIGIN,
  },
  vite: {
    plugins: [
      llmstxt({
        domain: SITE_ORIGIN,
        description: DEFAULT_DESCRIPTION,
        title: SITE_NAME,
      }),
    ],
  },
  transformPageData(pageData) {
    const head = [...(pageData.frontmatter.head ?? []), ...socialHead(pageData)];
    return {
      frontmatter: {
        ...pageData.frontmatter,
        head,
      },
    };
  },
  transformHead(ctx) {
    if (ctx.page !== "index.md") {
      return;
    }
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_ORIGIN,
      description: ctx.description || DEFAULT_DESCRIPTION,
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_ORIGIN,
        logo: { "@type": "ImageObject", url: OG_IMAGE },
      },
    };
    return [
      [
        "script",
        { type: "application/ld+json" },
        JSON.stringify(jsonLd),
      ] as HeadConfig,
    ];
  },
  themeConfig: {
    logo: "/logo-icon.png",
    nav: [
      { text: "Guide", link: "/guide/getting-started" },
      { text: "Examples", link: "/guide/examples" },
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
          { text: "Examples", link: "/guide/examples" },
        ],
      },
      {
        text: "Core concepts",
        items: [
          { text: "Testing environment", link: "/guide/testing-environment" },
          { text: "Projects & fixtures", link: "/guide/projects" },
          { text: "Agents", link: "/guide/agents" },
          { text: "Vendor MCP stubs", link: "/guide/mcp-stubs" },
          { text: "Built-in tools", link: "/guide/builtin-tools" },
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
