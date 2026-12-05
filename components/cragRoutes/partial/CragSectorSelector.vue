<template>
  <div>
    <v-skeleton-loader
      v-if="loadingCragSectors"
      class="mx-auto"
      type="actions"
    />
    <v-select
      v-if="!loadingCragSectors"
      v-model="cragSectorId"
      :items="cragSectors"
      hide-details
      item-value="id"
      item-text="nameAndGap"
      :prepend-inner-icon="mdiTextureBox"
      :label="$t('components.cragSector.sectors')"
      outlined
      @change="onChange()"
    />
  </div>
</template>

<script>
import { mdiTextureBox } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import CragSector from '@/models/CragSector'

export default {
  name: 'CragSectorSelector',
  props: {
    value: {
      type: [String, Number],
      default: null
    },
    crag: {
      type: Object,
      default: null
    },
    cragSector: {
      type: Object,
      default: null
    },
    isFilter: {
      type: Boolean,
      default: false
    }
  },

  data () {
    return {
      mdiTextureBox,
      cragSectorId: (this.cragSector || {}).id || 0,
      loadingCragSectors: true,
      cragSectors: []
    }
  },

  mounted () {
    this.getCragSectors()
  },

  methods: {
    getCragSectors () {
      this.loadingCragSectors = true
      const cragId = this.crag ? this.crag.id : this.cragSector.crag_id

      this.cragSectors = [
        {
          nameAndGap: this.$t('components.cragSector.allSectors'), id: 0
        }
      ]
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${cragId}/crag_sectors`)
        .then((resp) => {
          for (const sector of resp.data) {
            this.cragSectors.push(new CragSector({ attributes: sector }))
          }
        })
        .catch((err) => {
          this.$root.$emit('alertFromApiError', err, 'cragSector')
        })
        .finally(() => {
          this.loadingCragSectors = false
        })
    },

    onChange () {
      if (this.isFilter) {
        this.$emit('input', this.cragSectorId)
        return
      }

      if (this.cragSectorId === 0) {
        if (this.crag) {
          this.router.push(`${this.crag.app_path}/routes`)
        } else {
          this.$router.push(`${this.cragSector.crag.app_path}/routes`)
        }
      } else {
        for (const sector of this.cragSectors) {
          if (sector.id === this.cragSectorId) {
            this.$router.push(sector.path)
          }
        }
      }
    }
  }
}
</script>
