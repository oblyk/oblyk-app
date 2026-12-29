<template>
  <div>
    <page-header :title="contest?.name || ''" />
    <v-container style="min-height: 200vh">
      <spinner v-if="!contest" />
      <div v-else>
        <v-row>
          <v-col
            cols="12"
            lg="7"
          >
            <v-sheet class="pa-2 rounded full-height d-flex flex-column">
              <div>
                <v-row>
                  <v-col cols="6">
                    <div class="border pa-2 px-3 mb-3 rounded full-height">
                      <h3>Compétiteurs, Compétitrices</h3>
                      <p class="text-headline-large text-lg-display-medium my-4 font-weight-bold">
                        {{ contest.contest_participants_count || 0 }} <small class="font-weight-regular"> / {{ contest.total_capacity || '∞' }}</small>
                      </p>
                    </div>
                  </v-col>
                  <v-col cols="6">
                    <dl>
                      <dt>{{ $t('models.contest.start_date') }}</dt>
                      <dd class="mb-4">
                        <v-chip
                          size="small"
                          @click="openEditModal()"
                        >
                          {{ humanizeDate(contest.start_date) }}
                        </v-chip>
                      </dd>
                      <div
                        v-if="contest.start_date !== contest.end_date"
                        class="mb-4"
                      >
                        <dt>{{ $t('models.contest.end_date') }}</dt>
                        <dd>
                          <v-chip
                            size="small"
                            @click="openEditModal()"
                          >
                            {{ humanizeDate(contest.end_date) }}
                          </v-chip>
                        </dd>
                      </div>
                      <dt>Période d'inscription</dt>
                      <dd>
                        <v-chip
                          size="small"
                          @click="openEditModal()"
                        >
                          {{ humanizeDate(contest.subscription_start_date, 'DATE_SHORT') }} au {{ humanizeDate(contest.subscription_end_date, 'DATE_SHORT') }}
                        </v-chip>
                      </dd>
                    </dl>
                  </v-col>
                </v-row>
                <p class="text-decoration-underline mb-1 mt-4">
                  Présentation du contest :
                </p>
                <div
                  v-if="contest.description"
                  class="pa-2 rounded-sm back-app-color d-flex align-end"
                >
                  <div>
                    <markdown-text :text="contest.description" />
                  </div>
                  <div class="ml-auto">
                    <v-btn
                      icon
                      variant="text"
                      size="small"
                      @click="openEditModal()"
                    >
                      <v-icon size="small">
                        {{ mdiPencil }}
                      </v-icon>
                    </v-btn>
                  </div>
                </div>
                <div class="rounded-sm border pa-2 mt-2">
                  <div
                    v-if="contest.team_contest"
                    class="mb-0"
                  >
                    {{ $t('models.contest.participant_per_team') }}:
                    <v-chip
                      size="small"
                      @click="openEditModal()"
                    >
                      {{ contest.participant_per_team }}
                    </v-chip>
                  </div>
                  <div class="mb-0">
                    {{ $t('models.contest.authorise_public_subscription') }}:
                    <v-chip
                      size="small"
                      @click="openEditModal()"
                    >
                      {{ contest.authorise_public_subscription ? 'oui' : 'non' }}
                    </v-chip>
                  </div>
                  <div class="mb-0">
                    {{ $t('models.contest.private') }}:
                    <v-chip
                      size="small"
                      @click="openEditModal()"
                    >
                      {{ contest.private ? 'oui' : 'non' }}
                    </v-chip>
                  </div>
                  <div class="mb-0">
                    {{ $t('models.contest.hide_results') }}:
                    <v-chip
                      size="small"
                      @click="openEditModal()"
                    >
                      {{ contest.hide_results ? 'oui' : 'non' }}
                    </v-chip>
                  </div>
                  <div class="mb-0">
                    {{ $t('models.contest.optional_gender') }}:
                    <v-chip
                      size="small"
                      @click="openEditModal()"
                    >
                      {{ contest.optional_gender ? 'oui' : 'non' }}
                    </v-chip>
                  </div>
                </div>

                <!-- FFME CONTEST CARD -->
                <ffme-contest-card
                  ref="ffmeContestCard"
                  :contest="contest"
                />

                <!-- CONTEST ARCHIVED -->
                <v-alert
                  v-if="contest.archived_at !== null"
                  variant="tonal"
                  type="info"
                  class="mt-3"
                >
                  <div class="d-flex">
                    <div>Contest archivé.</div>
                    <v-btn
                      :loading="loadingArchive"
                      variant="outlined"
                      size="small"
                      theme="light"
                      class="ml-auto"
                      @click="archived(false)"
                    >
                      <v-icon start>
                        {{ mdiBookshelf }}
                      </v-icon>
                      {{ $t('actions.unArchive') }}
                    </v-btn>
                  </div>
                </v-alert>

                <!-- UNPUBLISH CONTEST -->
                <v-alert
                  v-if="contest.draft && contest.archived_at === null"
                  variant="tonal"
                  type="warning"
                  class="mt-4"
                >
                  Ce contest n'est pas publié. Publiez-le quand vous aurez fini de le paramétrer.
                  <div class="text-center mt-2">
                    <v-btn
                      :loading="loadingPublish"
                      variant="outlined"
                      size="small"
                      color="amber-darken-3"
                      @click="draft(false)"
                    >
                      <v-icon start>
                        {{ mdiPublish }}
                      </v-icon>
                      {{ $t('actions.publish') }}
                    </v-btn>
                  </div>
                </v-alert>
              </div>
              <div class="text-right mt-auto pt-2">
                <v-btn
                  variant="outlined"
                  :to="contest.app_path"
                >
                  <v-icon start>
                    {{ mdiEarth }}
                  </v-icon>
                  Page publique
                </v-btn>
                <contest-tombola :contest="contest" />
                <v-btn
                  variant="outlined"
                  :to="contest.rankers_app_path"
                >
                  <v-icon
                    start
                    color="red"
                  >
                    {{ mdiRecord }}
                  </v-icon>
                  Résultat en direct
                </v-btn>
                <v-menu>
                  <template #activator="{ props }">
                    <v-btn
                      :loading="loadingAction"
                      variant="outlined"
                      v-bind="props"
                    >
                      Plus
                      <v-icon end>
                        {{ mdiDotsVertical }}
                      </v-icon>
                    </v-btn>
                  </template>
                  <v-list>
                    <v-list-item @click="openEditModal()">
                      <template #prepend>
                        <v-icon>
                          {{ mdiPencil }}
                        </v-icon>
                      </template>
                      <v-list-item-title>
                        {{ $t('actions.edit') }}
                      </v-list-item-title>
                    </v-list-item>
                    <v-list-item
                      @click="contestQrCode()"
                    >
                      <template #prepend>
                        <v-icon>
                          {{ mdiQrcode }}
                        </v-icon>
                      </template>
                      <v-list-item-title>
                        Télécharger le QrCode du contest
                      </v-list-item-title>
                    </v-list-item>
                    <v-list-item
                      href="https://oblyk.github.io/app-user-doc/docs/indoor/contest/"
                      target="_blank"
                    >
                      <template #prepend>
                        <v-icon>
                          {{ mdiFileDocumentOutline }}
                        </v-icon>
                      </template>
                      <v-list-item-title>
                        {{ $t('common.documentation') }}
                      </v-list-item-title>
                    </v-list-item>
                    <v-divider />
                    <v-list-item @click="openFfmeContestForm">
                      <template #prepend>
                        <v-icon>
                          {{ oblykFfmeVerticalSeries }}
                        </v-icon>
                      </template>
                      <v-list-item-title>
                        Vertical Series By FFME
                      </v-list-item-title>
                    </v-list-item>
                    <v-divider />
                    <v-list-item
                      v-if="contest.draft"
                      @click="draft(false)"
                    >
                      <template #prepend>
                        <v-icon>
                          {{ mdiPublish }}
                        </v-icon>
                      </template>
                      <v-list-item-title>
                        {{ $t('actions.publish') }}
                      </v-list-item-title>
                    </v-list-item>
                    <v-list-item
                      v-else
                      @click="draft(true)"
                    >
                      <template #prepend>
                        <v-icon>
                          {{ mdiPublishOff }}
                        </v-icon>
                      </template>
                      <v-list-item-title class="text-red">
                        {{ $t('actions.unPublish') }}
                      </v-list-item-title>
                    </v-list-item>
                    <v-list-item
                      v-if="contest.archived_at === null"
                      @click="archived(contest.archived_at === null)"
                    >
                      <template #prepend>
                        <v-icon>
                          {{ mdiBookshelf }}
                        </v-icon>
                      </template>
                      <v-list-item-title class="text-red">
                        {{ contest.archived_at === null ? $t('actions.archive') : $t('actions.unArchive') }}
                      </v-list-item-title>
                    </v-list-item>
                    <v-list-item
                      v-else
                      @click="archived(true)"
                    >
                      <template #prepend>
                        <v-icon>
                          {{ mdiPublishOff }}
                        </v-icon>
                      </template>
                      <v-list-item-title class="text-red">
                        {{ $t('actions.unPublish') }}
                      </v-list-item-title>
                    </v-list-item>
                    <v-list-item
                      @click="deleteModal = true"
                    >
                      <template #prepend>
                        <v-icon>
                          {{ mdiDelete }}
                        </v-icon>
                      </template>
                      <v-list-item-title class="text-red">
                        {{ $t('actions.delete') }}
                      </v-list-item-title>
                    </v-list-item>
                  </v-list>
                </v-menu>

                <!-- Edit modal -->
                <v-dialog
                  v-model="editModal"
                  width="700"
                >
                  <v-card>
                    <v-card-title class="d-flex align-center">
                      <div>
                        Modifier {{ contest.name }}
                      </div>
                      <v-spacer />
                      <v-btn
                        icon
                        variant="text"
                        @click="editModal = false"
                      >
                        <v-icon>
                          {{ mdiClose }}
                        </v-icon>
                      </v-btn>
                    </v-card-title>
                    <div class="px-4 pb-4">
                      <contest-form
                        :gym="contest.gym"
                        :contest="contest"
                        :callback="successEdit"
                        submit-methode="put"
                      />
                    </div>
                  </v-card>
                </v-dialog>

                <!-- Delete modal -->
                <v-dialog
                  v-model="deleteModal"
                  width="700"
                >
                  <v-card>
                    <v-card-title class="d-flex align-center">
                      <div>
                        Supprimer - {{ contest.name }}
                      </div>
                      <v-spacer />
                      <v-btn
                        icon
                        variant="text"
                        @click="deleteModal = false"
                      >
                        <v-icon>
                          {{ mdiClose }}
                        </v-icon>
                      </v-btn>
                    </v-card-title>
                    <div class="px-4 pb-4">
                      <div
                        v-if="!contest.draft"
                        class="text-center my-4 text-disabled"
                      >
                        Vous ne pouvez pas supprimer un contest publié.
                      </div>
                      <div v-else>
                        <p class="mb-4">
                          Vous êtes sur le point de supprimer <strong>{{ contest.name }}</strong>.<br>
                          Votre contest ne sera plus accéssible ni par vous, ni par les participant·e·s.
                        </p>
                        <p class="text-red font-weight-bold text-center mb-4">
                          Aucun retour n'est possible !
                        </p>
                        <v-text-field
                          v-model="unlockWord"
                          variant="outlined"
                          class="mt-4"
                          :label="`Tapez : '${$t('actions.delete').toLowerCase()}' pour déverrouiller la suppression`"
                        />
                        <div class="text-right">
                          <v-btn
                            elevation="0"
                            :disabled="unlockWord === null || $t('actions.delete').toLowerCase() !== unlockWord.toLowerCase()"
                            color="red"
                            class="text-white"
                            @click="deleteContest()"
                          >
                            {{ $t('actions.delete') }}
                          </v-btn>
                        </div>
                      </div>
                    </div>
                  </v-card>
                </v-dialog>
              </div>
            </v-sheet>
          </v-col>

          <!-- Cover part -->
          <v-col
            cols="12"
            lg="5"
          >
            <v-sheet class="pa-2 rounded full-height d-flex flex-column">
              <div>
                <v-img
                  v-if="contest.attachments.banner.attached"
                  :lazy-src="imageVariant(contest.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })"
                  :src="imageVariant(contest.attachments.banner, { fit: 'scale-down', width: 1920, height: 1920 })"
                  class="rounded-sm"
                  cover
                >
                  <template #placeholder>
                    <v-row
                      class="fill-height align-center justify-center"
                    >
                      <v-progress-circular
                        indeterminate
                        color="grey-lighten-5"
                      />
                    </v-row>
                  </template>
                </v-img>
                <div
                  v-else
                  class="text-center py-5"
                >
                  <v-icon size="large">
                    {{ mdiTrophy }}
                  </v-icon>
                </div>
              </div>
              <div class="mt-auto pt-2">
                <v-btn
                  variant="outlined"
                  class="rounded-sm"
                  block
                  @click="coverModal = true"
                >
                  {{ $t('actions.uploadIllustration') }}
                </v-btn>
                <v-dialog
                  v-model="coverModal"
                  width="500"
                >
                  <v-card>
                    <v-card-title class="d-flex align-center">
                      <div>
                        {{ $t('actions.uploadIllustration') }}
                      </div>
                      <v-spacer />
                      <v-btn
                        icon
                        variant="text"
                        @click="coverModal = false"
                      >
                        <v-icon>
                          {{ mdiClose }}
                        </v-icon>
                      </v-btn>
                    </v-card-title>
                    <div class="px-4 pb-4">
                      <contest-banner-form
                        :contest="contest"
                        :callback="successEdit"
                      />
                    </div>
                  </v-card>
                </v-dialog>
              </div>
            </v-sheet>
          </v-col>
        </v-row>

        <!-- Tabs -->
        <v-tabs
          id="contest-tabs"
          inset
          grow
          class="mt-4"
        >
          <v-tab
            exact
            color="indoor"
            :to="contest.app_admin_path"
            replace
          >
            <v-icon start>
              {{ mdiDatabase }}
            </v-icon>
            Structure
          </v-tab>
          <v-tab
            exact
            color="indoor"
            :to="`${contest.app_admin_path}/time-line`"
            replace
          >
            <v-icon start>
              {{ mdiTimelineClock }}
            </v-icon>
            Programme
          </v-tab>
          <v-tab
            exact
            color="indoor"
            :to="`${contest.app_admin_path}/participants`"
            replace
          >
            <v-icon start>
              {{ mdiAccountMultiple }}
            </v-icon>
            Participant·e·s
          </v-tab>
          <v-tab
            v-if="contest.team_contest"
            exact
            color="indoor"
            :to="`${contest.app_admin_path}/teams`"
            replace
          >
            <v-icon start>
              {{ mdiAccountGroup }}
            </v-icon>
            Équipes
          </v-tab>
          <v-tab
            exact
            color="indoor"
            :to="`${contest.app_admin_path}/judges`"
            replace
          >
            <v-icon start>
              {{ mdiGavel }}
            </v-icon>
            Juges
          </v-tab>
          <v-tab
            exact
            color="indoor"
            :to="`${contest.app_admin_path}/results`"
            replace
          >
            <v-icon start>
              {{ mdiPodium }}
            </v-icon>
            Résultats
          </v-tab>
          <v-tab
            exact
            color="indoor"
            :to="`${contest.app_admin_path}/statistics`"
            replace
          >
            <v-icon start>
              {{ mdiChartLine }}
            </v-icon>
            Stats
          </v-tab>
        </v-tabs>
        <nuxt-page
          :page-key="$route.params.contestId"
          :contest="contest"
          :edit-contest-modal="openEditModal"
        />
      </div>
    </v-container>
  </div>
</template>

<script>
import {
  mdiTrophy,
  mdiTrophyAward,
  mdiEarth,
  mdiTimelineClock,
  mdiDatabase,
  mdiAccountMultiple,
  mdiPodium,
  mdiPublish,
  mdiPublishOff,
  mdiDotsVertical,
  mdiPencil,
  mdiRecord,
  mdiQrcode,
  mdiDelete,
  mdiBookshelf,
  mdiAccountGroup,
  mdiChartLine,
  mdiGavel,
  mdiFileDocumentOutline,
  mdiClose
} from '@mdi/js'
import { oblykFfmeVerticalSeries } from '~/assets/oblyk-icons'
import { ContestConcern, useContestConcern } from '~/concerns/ContestConcern'
import PageHeader from '~/components/layouts/PageHeader'
import { DateHelpers } from '~/mixins/DateHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import Spinner from '~/components/layouts/Spiner'
import MarkdownText from '~/components/ui/MarkdownText'
import ContestForm from '~/components/contests/forms/ContestForm'
import ContestBannerForm from '~/components/contests/forms/ContestBannerForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import ContestTombola from '~/components/contests/ContestTombola'
import FfmeContestCard from '~/components/ffmeContests/FfmeContestCard'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: {
    PageHeader,
    FfmeContestCard,
    ContestTombola,
    ContestBannerForm,
    ContestForm,
    MarkdownText,
    Spinner
  },
  mixins: [ContestConcern, DateHelpers, ImageVariantHelpers],

  setup () {
    return {
      ...useContestConcern(),
      mdiTrophy,
      mdiEarth,
      mdiTimelineClock,
      mdiDatabase,
      mdiAccountMultiple,
      mdiPodium,
      mdiPublish,
      mdiPublishOff,
      mdiDotsVertical,
      mdiPencil,
      mdiRecord,
      mdiQrcode,
      mdiDelete,
      mdiBookshelf,
      mdiAccountGroup,
      mdiChartLine,
      mdiGavel,
      mdiFileDocumentOutline,
      mdiTrophyAward,
      oblykFfmeVerticalSeries,
      mdiClose
    }
  },

  data () {
    return {
      editModal: false,
      deleteModal: false,
      coverModal: false,
      loadingPublish: false,
      unlockWord: null,
      loadingAction: false,
      loadingArchive: false
    }
  },

  methods: {
    successEdit () {
      window.location.reload()
    },

    openEditModal () {
      this.editModal = true
    },

    openFfmeContestForm () {
      this.$refs.ffmeContestCard.openModal()
    },

    draft (draft) {
      this.loadingPublish = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/draft`, {
          contest: { draft }
        })
        .then(() => {
          window.location.reload()
        })
        .catch(() => {
          this.loadingPublish = false
        })
    },

    archived (archived) {
      if (!archived || confirm('Êtes vous sûr de vouloir archiver ce contest ?')) {
        if (archived) {
          this.loadingAction = true
        } else {
          this.loadingArchive = true
        }
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/${archived ? 'archived' : 'unarchived'}`)
          .then(() => {
            if (archived) {
              this.$router.push(`${this.contest.gym.app_paths.admin}/contests`)
            } else {
              window.location.reload()
            }
          })
          .catch(() => {
            if (archived) {
              this.loadingAction = false
            } else {
              this.loadingArchive = false
            }
          })
      }
    },

    deleteContest () {
      this.loadingAction = true
      this.deleteModal = false
      new OblykApi(this.$axios, this.$auth)
        .delete(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}`)
        .then(() => {
          this.$backStack.leaveDeleted(`${this.contest.gym.app_paths.admin}/contests`, 'contestId')
        })
        .catch(() => {
          this.loadingAction = false
        })
    },

    contestQrCode () {
      new OblykApi(this.$axios, this.$auth)
        .get('/tools/qr_coder', { message: `${AppEnv.appUrl}${this.contest.app_path}` })
        .then((resp) => {
          const url = window.URL.createObjectURL(new Blob([resp.data]))
          const link = document.createElement('a')
          link.href = url
          link.setAttribute('download', `qr-code-${this.contest.slug_name}.svg`)
          document.body.appendChild(link)
          link.click()
        })
    }
  }
}
</script>
