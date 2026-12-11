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

  head () {
    return {
      title: this.$t('meta.gyms.gym.sprayWalls.title', { name: this.gym?.name }),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('meta.gyms.gym.sprayWalls.description', { name: this.gym?.name }) },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.gyms.gym.sprayWalls.title', { name: this.gym?.name }) },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.gyms.gym.sprayWalls.description', { name: this.gym?.name }) }
      ]
    }
  }
}
</script>
