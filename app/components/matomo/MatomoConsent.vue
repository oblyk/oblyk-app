<template>
  <div>
    <v-checkbox
      v-model="refused"
      :label="$t('components.matomoConsent.label')"
      :disabled="disabled"
      hide-details
      @update:model-value="saveRefusal"
    />
  </div>
</template>

<script>
import { isMatomoRefused, saveMatomoRefusal } from '~/services/matomo/matomoRefusal'

export default {
  name: 'MatomoConsent',

  data () {
    return {
      refused: false,
      disabled: true
    }
  },

  mounted () {
    this.refused = isMatomoRefused()
    this.disabled = false
  },

  methods: {
    saveRefusal (refused) {
      saveMatomoRefusal(refused)
      // Shows what the browser really kept
      this.refused = isMatomoRefused()
    }
  }
}
</script>
