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
    <v-row>
      <v-col>
        <v-btn
          block
          class="w-100"
          color="primary"
          variant="outlined"
          :loading="exportingAscents"
          @click="exportToCsv('ascents')"
        >
          <v-icon start>
            {{ mdiCheckAll }}
          </v-icon>
          {{ $t('components.user.exportAscents') }}
        </v-btn>
      </v-col>
      <v-col>
        <v-btn
          block
          color="primary"
          variant="outlined"
          :loading="exportingProjects"
          @click="exportToCsv('projects')"
        >
          <v-icon start>
            {{ mdiCodeBrackets }}
          </v-icon>
          {{ $t('components.user.exportProjects') }}
        </v-btn>
      </v-col>
    </v-row>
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
