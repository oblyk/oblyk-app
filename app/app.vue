<template>
  <!-- Lien vers le manifeste PWA (@vite-pwa/nuxt) -->
  <NuxtPwaManifest />
  <!-- Barre de chargement entre les pages : loading: { color: '#31994E', height: '3px' } en Nuxt 2 -->
  <NuxtLoadingIndicator
    color="#31994E"
    :height="3"
  />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
