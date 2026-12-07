<template>
  <v-container>
    <spinner v-if="!gym" />
    <div v-else>
      <v-breadcrumbs :items="breadcrumbs" />
      <h1 class="mb-0">
        {{ $t('components.openingSheet.list') }}
        <indoor-subscription-up-btn
          v-if="gym.plan !== 'full_package'"
          :gym="gym"
          :small="false"
        />
      </h1>
      <p class="subtitle-2 text--disabled">
        {{ $t('components.openingSheet.explain') }}
      </p>
      <indoor-subscription-lock-alert
        feature="openingSheet"
        :gym="gym"
      />
      <div class="text-right mb-3">
        <v-btn
          v-if="!showArchive"
          text
          outlined
          @click="getArchives()"
        >
          <v-icon left>
            {{ mdiArchive }}
          </v-icon>
          {{ $t('common.archives') }}
        </v-btn>
        <v-btn
          v-if="showArchive"
          outlined
          text
          @click="closeArchives()"
        >
          {{ $t('common.archives') }}
          <v-icon right>
            {{ mdiClose }}
          </v-icon>
        </v-btn>
        <v-btn
          v-if="!showArchive"
          elevation="0"
          :to="`${gym.app_paths.admin}/opening-sheets/new`"
          :disabled="gym.plan === 'free'"
          color="primary"
        >
          <v-icon left>
            {{ mdiFilePlusOutline }}
          </v-icon>
          {{ $t('actions.newSheet') }}
        </v-btn>
      </div>
      <v-skeleton-loader
        v-if="loadingSheets"
        type="list-item-two-line"
      />
      <v-list
        v-if="!loadingSheets && sheets.length > 0"
        rounded
      >
        <v-list-item
          v-for="(sheet, sheetIndex) in sheets"
          :key="`sheet-index-${sheetIndex}`"
        >
          <v-list-item-content>
            <v-list-item-title>
              <nuxt-link :to="sheet.app_admin_path">
                {{ sheet.title }} | {{ humanizeDate(sheet.history.created_at) }}
              </nuxt-link>
            </v-list-item-title>
            <v-list-item-subtitle>
              <cite v-if="sheet.archived_at">
                {{ $t('common.archivedOn', { date: humanizeDate(sheet.archived_at) }) }}
              </cite>
              {{ sheet.description }}
            </v-list-item-subtitle>
          </v-list-item-content>
          <v-list-item-action>
            <v-menu offset-y>
              <template #activator="{ on, attrs }">
                <v-btn
                  icon
                  text
                  v-bind="attrs"
                  v-on="on"
                >
                  <v-icon>
                    {{ mdiDotsVertical }}
                  </v-icon>
                </v-btn>
              </template>
              <v-list>
                <v-list-item :to="`${sheet.app_admin_path}/print`">
                  <v-list-item-icon>
                    <v-icon>{{ mdiPrinter }}</v-icon>
                  </v-list-item-icon>
                  <v-list-item-title>
                    {{ $t('actions.print') }}
                  </v-list-item-title>
                </v-list-item>
                <v-list-item @click="deleteSheet(sheet)">
                  <v-list-item-icon>
                    <v-icon>{{ mdiTrashCan }}</v-icon>
                  </v-list-item-icon>
                  <v-list-item-title class="red--text">
                    {{ $t('actions.delete') }}
                  </v-list-item-title>
                </v-list-item>
                <v-list-item @click="archiveSheet(sheet)">
                  <v-list-item-icon>
                    <v-icon>{{ mdiArchive }}</v-icon>
                  </v-list-item-icon>
                  <v-list-item-title class="red--text">
                    {{ sheet.archived_at ? $t('actions.unArchive') : $t('actions.archive') }}
                  </v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </v-list-item-action>
        </v-list-item>
      </v-list>
      <p
        v-if="sheets.length === 0 && !loadingSheets"
        class="my-5 text-center text--disabled"
      >
        {{ $t('components.openingSheet.noSheet') }}
      </p>
    </div>
  </v-container>
</template>

<script>
import {
  mdiDotsVertical,
  mdiTrashCan,
  mdiPrinter,
  mdiFilePlusOutline,
  mdiArchive,
  mdiClose
} from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import { DateHelpers } from '~/mixins/DateHelpers'
import Spinner from '~/components/layouts/Spiner'
import OblykApi from '~/services/oblyk-api/OblykApi'
import IndoorSubscriptionUpBtn from '~/components/indoorSubscription/IndoorSubscriptionUpBtn.vue'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { IndoorSubscriptionLockAlert, IndoorSubscriptionUpBtn, Spinner },
  mixins: [GymFetchConcern, DateHelpers],

  setup () {
    return useGymFetchConcern()
  },

  data () {
    return {
      loadingSheets: false,
      sheets: [],
      showArchive: false,

      mdiDotsVertical,
      mdiTrashCan,
      mdiPrinter,
      mdiFilePlusOutline,
      mdiArchive,
      mdiClose
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "Les fiches d'ouvertures"
      },
      en: {
        metaTitle: 'Opening sheets'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          text: this.gym?.name,
          disable: true
        },
        {
          text: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          text: "Fiche d'ouvertures",
          to: `${this.gym?.app_paths?.admin}/opening-sheets`,
          exact: true
        }
      ]
    }
  },

  mounted () {
    this.getSheets()
  },

  methods: {
    getArchives () {
      this.showArchive = true
      this.sheets = []
      this.getSheets(true)
    },

    closeArchives () {
      this.showArchive = false
      this.sheets = []
      this.getSheets()
    },

    getSheets (archive = false) {
      this.loadingSheets = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_opening_sheets`, {
          archived: archive
        })
        .then((resp) => {
          this.sheets = []
          for (const sheet of resp.data) {
            this.sheets.push(sheet)
          }
        })
        .finally(() => {
          this.loadingSheets = false
        })
    },

    deleteSheet (sheet) {
      if (confirm('Êtes-vous sûr de vouloir supprimer cette fiche ?')) {
        this.loadingSheets = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.$route.params.gymId}/gym_opening_sheets/${sheet.id}`)
          .finally(() => {
            this.getSheets()
          })
      }
    },

    archiveSheet (sheet) {
      if (sheet.archived_at && confirm('Êtes-vous sûr de vouloir désarchiver cette fiche ?')) {
        this.loadingAction = true
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.$route.params.gymId}/gym_opening_sheets/${sheet.id}/unarchived`)
          .finally(() => {
            this.getSheets(true)
          })
      } else if (confirm('Êtes-vous sûr de vouloir archiver cette fiche ?')) {
        this.loadingAction = true
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.$route.params.gymId}/gym_opening_sheets/${sheet.id}/archived`)
          .finally(() => {
            this.getSheets()
          })
      }
    }
  }
}
</script>
