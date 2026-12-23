<template>
  <div>
    <p class="mb-4" v-html="$t('components.user.exportExplain')" />
    <p class="mb-4" v-html="$t('components.user.explainGradeValue')" />
    <p class="mb-4">
      {{ $t('components.user.gradeMoreInformation') }} :
      <nuxt-link to="/grades">
        {{ $t('common.pages.grade.title') }}
      </nuxt-link>
    </p>
    <div class="d-flex justify-end ga-2">
      <v-btn
        variant="text"
        :loading="exportingAscents"
        @click="exportToCsv('ascents')"
      >
        <v-icon start>
          {{ mdiCheckAll }}
        </v-icon>
        {{ $t('components.user.exportAscents') }}
      </v-btn>
      <v-btn
        variant="text"
        :loading="exportingProjects"
        @click="exportToCsv('projects')"
      >
        <v-icon start>
          {{ mdiCodeBrackets }}
        </v-icon>
        {{ $t('components.user.exportProjects') }}
      </v-btn>
    </div>
  </div>
</template>

<script>
import { mdiCheckAll, mdiCodeBrackets } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'ExportAscentsOrProjectsForm',

  setup () {
    return {
      mdiCheckAll,
      mdiCodeBrackets
    }
  },

  data () {
    return {
      exportingAscents: false,
      exportingProjects: false
    }
  },

  methods: {
    exportToCsv (type) {
      if (type === 'ascents') {
        this.exportingAscents = true
      } else {
        this.exportingProjects = true
      }

      new OblykApi(this.$axios, this.$auth)
        .get(
          '/ascent_crag_routes/export',
          { type },
          { format: '.csv', responseType: 'blob' }
        )
        .then((resp) => {
          const url = window.URL.createObjectURL(new Blob([resp.data]))
          const link = document.createElement('a')
          link.href = url
          link.setAttribute('download', `oblyk-export-${type}.csv`)
          document.body.appendChild(link)
          link.click()
        })
        .finally(() => {
          this.exportingAscents = false
          this.exportingProjects = false
        })
    }
  }
}
</script>
