<template>
  <div class="text-disabled text-center my-10">
    <p class="mb-4">
      Page de présentation des Spray Walls de <strong>{{ gym.name }}</strong>
    </p>
    <p class="mb-4">
      Work In Progress
    </p>
  </div>
</template>

<script>
export default {
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Les Spray Walls de {name}',
        metaDescription: "Voir les Spray Walls de la salle d'escalade {name}"
      },
      en: {
        metaTitle: '{name} Spray Walls',
        metaDescription: 'See the Spray Walls of the climbing gym {name}'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle', { name: this.gym?.name }),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('metaDescription', { name: this.gym?.name }) },
        { hid: 'og:title', property: 'og:title', content: this.$t('metaTitle', { name: this.gym?.name }) },
        { hid: 'og:description', property: 'og:description', content: this.$t('metaDescription', { name: this.gym?.name }) }
      ]
    }
  }
}
</script>
