<script setup lang="ts">
import DefaultTheme from "vitepress/theme";
import { useData } from "vitepress";

const { frontmatter } = useData();
const showBadges = frontmatter.value.layout !== "home";
</script>

<template>
  <DefaultTheme.Layout>
    <template v-if="showBadges" #doc-before>
      <div class="doc-badges">
        <a href="https://github.com/qelos-io/testai/actions/workflows/ci.yml"
          ><img
            src="https://github.com/qelos-io/testai/actions/workflows/ci.yml/badge.svg"
            alt="CI"
        /></a>
        <a href="https://www.npmjs.com/package/@testingai/testai"
          ><img
            src="https://img.shields.io/npm/v/@testingai/testai"
            alt="npm version"
        /></a>
        <a href="https://opensource.org/licenses/MIT"
          ><img
            src="https://img.shields.io/badge/License-MIT-blue.svg"
            alt="License: MIT"
        /></a>
        <a href="https://nodejs.org/"
          ><img
            src="https://img.shields.io/node/v/@testingai/testai"
            alt="Node"
        /></a>
        <a href="https://github.com/qelos-io/testai"
          ><img
            src="https://img.shields.io/github/stars/qelos-io/testai?style=social"
            alt="GitHub"
        /></a>
      </div>
    </template>
  </DefaultTheme.Layout>
</template>
