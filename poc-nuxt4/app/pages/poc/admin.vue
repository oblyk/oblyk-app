<template>
  <v-container>
    <v-alert type="success" variant="outlined">
      Page réservée aux super admins (middlewares « auth » puis « admin ») : accès autorisé.
    </v-alert>
    <nuxt-link to="/poc/session">
      Retour à la session
    </nuxt-link>
  </v-container>
</template>

<script>
definePageMeta({ middleware: ['auth', 'admin'] })

export default {
  head () {
    return { title: 'Admin (preuve de concept)' }
  }
}
</script>
