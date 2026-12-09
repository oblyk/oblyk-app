<template>
  <div class="mt-2">
    <championship-result-table :championship="championship" />
  </div>
</template>

<script>
import ChampionshipResultTable from '~/components/championships/ChampionshipResultTable'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { ChampionshipResultTable },
  props: {
    championship: {
      type: Object,
      required: true
    }
  }
}
</script>
