<template>
  <v-btn
    v-if="!inMyTickList"
    variant="outlined"
    color="primary"
    :loading="loadingAdd"
    @click="addInTickList()"
  >
    <v-icon start>
      {{ mdiCropFree }}
    </v-icon>
    {{ $t('actions.addInMyTickList') }}
  </v-btn>
</template>

<script>
import { mdiCropFree } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'AddInTickListBtn',
  props: {
    cragRoute: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiCropFree
    }
  },

  data () {
    return {
      loadingAdd: false
    }
  },

  computed: {
    inMyTickList () {
      const tickList = this.$auth.user.tick_list || []
      return (tickList.includes(this.cragRoute.id))
    }
  },

  methods: {
    addInTickList () {
      this.loadingAdd = true
      new OblykApi(this.$axios, this.$auth)
        .post('/tick_lists', { crag_route_id: this.cragRoute.id })
        .then((resp) => {
          this.$auth.fetchUser()
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'tickList')
        })
        .then(() => {
          this.loadingAdd = false
        })
    }
  }
}
</script>
