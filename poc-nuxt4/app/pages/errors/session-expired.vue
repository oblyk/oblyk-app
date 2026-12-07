<!-- Preuve de concept : page d'erreur minimale (la vraie page sera portée en phase 3) -->
<template>
  <v-container>
    <v-alert type="error" variant="outlined">
      /errors/session-expired
      <span v-if="$route.query.gym_name"> — gym_name={{ $route.query.gym_name }}</span>
      <span v-if="$route.query.role"> — role={{ $route.query.role }}</span>
    </v-alert>
    <nuxt-link to="/">
      Accueil de la preuve de concept
    </nuxt-link>
  </v-container>
</template>
