<template>
  <NuxtPwaManifest />
  <NuxtLoadingIndicator
    color="#31994E"
    :height="3"
  />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
const { locale } = useI18n()

useHead({
  htmlAttrs: { lang: locale }
})
</script>
