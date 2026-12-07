<template>
  <page-header
    :title="area.name"
    :back-to="backTo || '/outdoor'"
    :links="headerLinks"
  />
</template>
<script>
import PageHeader from '~/components/layouts/PageHeader'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

export default {
  name: 'AreaPageHeader',
  components: { PageHeader },
  props: {
    area: {
      type: Object,
      required: true
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore),

    headerLinks () {
      return [
        {
          to: this.area.app_path,
          title: this.$t('components.area.tabs.info')
        },
        {
          to: `${this.area.app_path}/crags`,
          title: this.$t('components.area.tabs.crags'),
          badge: this.area.crags_count > 0 ? this.area.crags_count : null
        },
        {
          to: `${this.area.app_path}/photos`,
          title: this.$t('components.area.tabs.photos')
        }
      ]
    },

    backTo () {
      return this.oblykEnvironmentStore.getPreviousHubs(this.$route.path, this.area.app_path)
    }
  }
}

</script>
