<template>
  <v-container>
    <publication-list
      v-if="gym"
      :publishable="gym"
      publishable-type="Gym"
    />
  </v-container>
</template>
<script>
import PublicationList from '~/components/publications/PublicationList'

definePageMeta({ scrollToTop: true })

export default {
  components: { PublicationList },
  props: {
    gym: {
      type: Object,
      required: true
    }
  }
}
</script>
