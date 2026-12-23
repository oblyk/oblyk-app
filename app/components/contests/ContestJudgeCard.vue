<template>
  <v-card :loading="loading">
    <v-card-title class="border-bottom d-flex">
      <div>
        {{ judge?.name || '...' }}
      </div>
      <v-btn
        class="ml-auto"
        icon
        variant="text"
        @click="closeCallback()"
      >
        <v-icon>
          {{ mdiClose }}
        </v-icon>
      </v-btn>
    </v-card-title>

    <!-- SHOW -->
    <div v-if="mode === 'show'">
      <v-card-text v-if="judge">
        <v-row>
          <v-col cols="12" md="8" class="d-flex flex-column">
            <div class="flex-shrink-0">
              <div>
                <strong>
                  Code :
                </strong>
                <v-chip class="pr-0">
                  {{ judge.code }}
                  <copy-btn
                    small
                    :message="judge.code"
                    class="ml-1"
                  />
                </v-chip>
              </div>
              <div class="mt-1 text-no-wrap">
                <strong>Lien vers l'interface du juge :</strong><br>
                <v-chip class="pr-0">
                  <a
                    :href="judgePath"
                    class="discrete-link text-truncate"
                    target="_blank"
                  >
                    {{ judgePath }}
                  </a>
                  <copy-btn
                    small
                    :message="judgePath"
                    class="ml-1"
                  />
                </v-chip>
              </div>
            </div>
            <v-sheet class="flex-grow-1 rounded back-app-color px-4 pt-2 pb-4 mt-2">
              <p class="mb-1">
                <strong>Aide :</strong><br>
                Partager le <u>lien</u> au juge, ou scanner le <u>QrCode</u> avec son téléphone pour qu'il puisse accéder à son interface.
              </p>
              <p>
                Il/elle aura besoin du <u>code</u> pour noter les résultats des participants.
              </p>
            </v-sheet>
          </v-col>
          <v-col cols="12" md="4">
            <v-skeleton-loader
              v-if="loadingQrCode"
              type="image"
            />
            <div v-else>
              <div
                class="judge-qr-code-svg-container"
                v-html="judgeQrCode"
              />
              <p class="text-center text-disabled">
                QrCode vers l'interface
              </p>
            </div>
          </v-col>
        </v-row>
        <v-sheet class="pa-1 rounded back-app-color mt-2">
          <p class="text-decoration-underline mb-1 px-2">
            Lignes attachées au juge :
          </p>
          <v-data-table
            :items="items"
            :items-per-page="-1"
            :headers="headers"
            hide-default-footer
            no-data-text="Vous n'avez pas encore rattaché de ligne aux juges, allez les épreuves et étapes de votre contest pour rattacher des lignes à vos juges."
          >
            <template
              #[`item.action`]="{ item }"
            >
              <v-btn
                icon
                variant="text"
                size="small"
                color="red"
                :disabled="deleting"
                @click="deleteRoute(item.id)"
              >
                <v-icon
                  color="red"
                  size="small"
                >
                  {{ mdiTrashCan }}
                </v-icon>
              </v-btn>
            </template>
          </v-data-table>
        </v-sheet>
      </v-card-text>
      <v-card-actions v-if="mode === 'show'">
        <v-btn
          variant="outlined"
          color="red"
          class="ml-auto"
          @click="deleteJudge(judge.id)"
        >
          <v-icon start>
            {{ mdiTrashCan }}
          </v-icon>
          {{ $t('actions.delete') }}
        </v-btn>
        <v-btn
          variant="outlined"
          @click="mode = 'edit'"
        >
          {{ $t('actions.edit') }}
        </v-btn>
      </v-card-actions>
    </div>

    <!-- EDIT -->
    <div v-if="judge && mode === 'edit'">
      <v-card-text>
        <contest-judge-form
          v-if="!loading && judge"
          :contest="contest"
          :contest-judge="judge"
          :callback="editCallback"
          submit-methode="put"
        />
      </v-card-text>
      <v-card-actions>
        <v-btn
          icon
          variant="text"
          @click="mode = 'show'"
        >
          <v-icon>
            {{ mdiArrowLeft }}
          </v-icon>
        </v-btn>
      </v-card-actions>
    </div>
  </v-card>
</template>

<script>
import { mdiClose, mdiTrashCan, mdiArrowLeft } from '@mdi/js'
import CopyBtn from '~/components/ui/CopyBtn'
import ContestJudgeForm from '~/components/contests/forms/ContestJudgeForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  name: 'ContestJudgeCard',
  components: { ContestJudgeForm, CopyBtn },
  props: {
    contest: {
      type: Object,
      required: true
    },
    contestJudgeId: {
      type: [Number, String],
      required: true
    },
    closeCallback: {
      type: Function,
      default: null
    },
    indexCallback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiClose,
      mdiTrashCan,
      mdiArrowLeft
    }
  },

  data () {
    return {
      mode: 'show',
      judge: null,
      loading: true,
      deleting: false,
      loadingQrCode: true,
      judgeQrCode: null,
      headers: [
        {
          title: 'Numéro',
          align: 'start',
          sortable: true,
          key: 'number'
        },
        {
          title: 'Étape',
          align: 'start',
          sortable: true,
          filtrable: false,
          key: 'step'
        },
        {
          title: 'Catégories',
          align: 'start',
          sortable: true,
          filtrable: false,
          key: 'categories'
        },
        {
          title: 'Genre',
          align: 'start',
          sortable: true,
          filtrable: false,
          key: 'gender'
        },
        {
          title: '',
          align: 'start',
          sortable: false,
          filtrable: false,
          key: 'action'
        }
      ]
    }
  },

  computed: {
    items () {
      const routes = []
      for (const route of this.judge.routes_table) {
        const stageName = route.contest_stage.name ? route.contest_stage.name : this.$t(`models.climbs.${route.contest_stage.climbing_type}`)
        routes.push(
          {
            id: route.id,
            number: route.number,
            step: `${stageName}/${route.contest_stage_step.name}`,
            categories: route.contest_categories.map(cat => cat?.name).join(', '),
            gender: this.$t(`models.genres.${route.contest_route_group.genre_type}`),
            action: null
          }
        )
      }
      return routes
    },

    judgePath () {
      return `${AppEnv.appUrl}/contests/${this.contest.gym_id}/${this.contest.id}/${this.judge?.uuid}`
    }
  },

  watch: {
    contestJudgeId () {
      this.getContestJudge()
    }
  },

  mounted () {
    this.getContestJudge()
  },

  methods: {
    getContestJudge () {
      this.loading = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_judges/${this.contestJudgeId}`)
        .then((resp) => {
          this.judge = resp.data
          this.getJudgeQrCode()
        })
        .finally(() => {
          this.loading = false
        })
    },

    deleteJudge () {
      if (confirm("Êtes-vous sûr de vouloir supprimer ce juge ? Il n'y a aucun retour possible")) {
        this.loadingJudges = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_judges/${this.contestJudgeId}`)
          .finally(() => {
            this.closeCallback()
            this.indexCallback()
          })
      }
    },

    editCallback () {
      this.getContestJudge()
      this.mode = 'show'
    },

    deleteRoute (routeId) {
      this.deleting = true
      new OblykApi(this.$axios, this.$auth)
        .delete(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_judges/${this.judge.id}/delete_route`, {
          contest_route_id: routeId
        })
        .finally(() => {
          this.getContestJudge()
          this.deleting = false
        })
    },

    getJudgeQrCode () {
      this.loadingQrCode = false
      new OblykApi(this.$axios, this.$auth)
        .get('/tools/qr_coder', {
          message: this.judgePath
        })
        .then((resp) => {
          this.judgeQrCode = resp.data
        })
        .finally(() => {
          this.loadingQrCode = false
        })
    }
  }
}
</script>

<style lang="scss">
.judge-qr-code-svg-container {
  width: 100%;
  overflow: hidden;
  svg {
    height: 100%;
    width: 100%;
  }
}
</style>
