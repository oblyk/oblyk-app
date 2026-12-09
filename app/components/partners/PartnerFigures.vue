<template>
  <p
    v-if="!loadingPartnerFigures"
    class="text-center mb-4"
  >
    <span v-html="$t('common.pages.partner.figuresGlobal', { global: globalCount })" />
    <span
      v-if="newWeekly > 1"
      v-html="$t('common.pages.partner.figuresWeekly', { weekly: newWeekly })"
    />
  </p>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'PartnerFigures',

  data () {
    return {
      loadingPartnerFigures: true,
      globalCount: null,
      newWeekly: null
    }
  },

  mounted () {
    this.getPartnerFigures()
  },

  methods: {
    getPartnerFigures () {
      this.loadingPartnerFigures = true
      new OblykApi(this.$axios, this.$auth)
        .get('/partners/figures')
        .then((resp) => {
          this.globalCount = resp.data.count_global
          this.newWeekly = resp.data.count_last_week
        })
        .finally(() => {
          this.loadingPartnerFigures = false
        })
    }
  }
}
</script>
