<template>
  <v-btn
    v-if="inMyTickList"
    variant="text"
    color="red"
    :loading="loadingDelete"
    @click="removeFromTickList()"
  >
    <v-icon start>
      {{ mdiDelete }}
    </v-icon>
    {{ $t('actions.removeFromMyTickList') }}
  </v-btn>
</template>

<script>
import { mdiDelete } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'RemoveFromTickListBtn',
  props: {
    cragRoute: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiDelete
    }
  },

  data () {
    return {
      loadingDelete: false
    }
  },

  computed: {
    inMyTickList () {
      const tickList = this.$auth.user.tick_list || []
      return (tickList.includes(this.cragRoute.id))
    }
  },

  methods: {
    removeFromTickList () {
      this.loadingDelete = true
      new OblykApi(this.$axios, this.$auth)
        .delete('/tick_lists', { crag_route_id: this.cragRoute.id })
        .then((resp) => {
          this.$auth.fetchUser()
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'tickList')
        })
        .finally(() => {
          this.loadingDelete = false
        })
    }
  }
}
</script>
