<template>
  <v-card>
    <v-card-title class="link-card-title">
      {{ link.name }}
    </v-card-title>

    <v-card-text>
      <p class="mb-1">
        <v-icon size="small" start>
          {{ mdiLink }}
        </v-icon>
        <a :href="link.url">{{ link.url }}</a>
      </p>
      <p v-if="link.description" class="mb-4">
        <v-icon size="small" start>
          {{ mdiFormatAlignJustify }}
        </v-icon>
        {{ link.description }}
      </p>
      <owner-label
        :owner="link.user"
        :history="link.history"
        :edit-path="`${link.app_path}/edit?redirect_to=${redirectTo}`"
        :delete-function="deleteLink"
        :reports="{ type: 'Link', id: link.id }"
      />
    </v-card-text>
  </v-card>
</template>

<script>
import { mdiLink, mdiFormatAlignJustify } from '@mdi/js'
import OwnerLabel from '@/components/users/OwnerLabel'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'LinkCard',
  components: { OwnerLabel },
  props: {
    link: {
      type: Object,
      required: true
    },
    getLinks: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiLink,
      mdiFormatAlignJustify
    }
  },

  data () {
    return {
      redirectTo: this.$route.fullPath
    }
  },

  methods: {
    deleteLink () {
      if (confirm(this.$t('actions.areYouSur'))) {
        new OblykApi(this.$axios, this.$auth)
          .delete(`/links/${this.link.id}`)
          .then(() => {
            this.getLinks()
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'link')
          })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.link-card-title {
  font-size: 1em;
  padding-bottom: 0;
}
</style>
