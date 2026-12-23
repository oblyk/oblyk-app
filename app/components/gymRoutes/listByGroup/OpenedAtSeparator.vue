<template>
  <div class="rounded-pill py-1 px-4 back-app-color mb-1 d-flex align-center">
    <v-icon start>
      {{ mdiCalendar }}
    </v-icon>
    <div class="font-weight-bold mr-auto">
      {{ date }}
    </div>
  </div>
</template>

<script>
import { mdiCalendar } from '@mdi/js'
import { DateHelpers } from '~/mixins/DateHelpers'

export default {
  name: 'OpenedAtSeparator',
  mixins: [DateHelpers],
  props: {
    openedAt: {
      type: String,
      required: true
    }
  },

  setup () {
    return {
      mdiCalendar
    }
  },

  computed: {
    date () {
      return this.weekDayAndFromNow(this.openedAt)
    }
  }
}
</script>
