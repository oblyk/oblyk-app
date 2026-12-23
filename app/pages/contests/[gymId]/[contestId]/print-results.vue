<template>
  <contest-result-table
    v-if="contest"
    :contest="contest"
    class="contest-print-results"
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
/* Global because .v-main belongs to the layout; :has() limits the rule to this page,
   since a loaded stylesheet stays in the document after navigating away. */
.v-theme--light .v-main:has(.contest-print-results) {
  background-color: white;
}
</style>
