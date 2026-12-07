<template>
  <contest-result-table
    v-if="contest"
    :contest="contest"
    printer
  />
</template>
<script>
import ContestResultTable from '~/components/contests/ContestResultTable.vue'
import { ContestConcern, useContestConcern } from '~/concerns/ContestConcern'

definePageMeta({ layout: 'blank' })

export default {
  components: { ContestResultTable },
  mixins: [ContestConcern],

  setup () {
    return useContestConcern()
  },

  data () {
    return {
      contest: null
    }
  }
}
</script>
<style>
.v-theme--light .v-main__wrap {
  background-color: white;
}
</style>
