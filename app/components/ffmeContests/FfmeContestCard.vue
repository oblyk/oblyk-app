<template>
  <div>
    <div
      v-if="ffmeContest"
      class="border pl-2 my-2 rounded-sm"
    >
      <div
        class="mb-0 font-weight-bold d-flex align-center"
        @click="showDetail = !showDetail"
      >
        <v-icon size="large" start>
          {{ oblykFfmeVerticalSeries }}
        </v-icon>
        Vertical Series By FFME
        <v-btn
          class="ml-auto"
          icon
          variant="text"
        >
          <v-icon>
            {{ showDetail ? mdiChevronUp : mdiChevronDown }}
          </v-icon>
        </v-btn>
      </div>
      <div
        v-if="showDetail"
        class="pb-2 pr-2"
      >
        <div class="mb-0">
          {{ $t('models.ffmeContest.status') }} :
          <v-chip variant="outlined" size="small">
            {{ $t(`models.ffmeContest.statusSteps.${ffmeContest.status}`) }}
          </v-chip>
        </div>
        <p v-if="ffmeContest.status === 'draft'" class="mb-4">
          Vous pouvez envoyer les résultats entre le <strong class="text-decoration-underline">{{ humanizeDate(ffmeContest.min_send_date) }}</strong> et le <strong class="text-decoration-underline">mardi {{ humanizeDate(ffmeContest.max_send_date) }} à minuit</strong>.
        </p>
        <p v-else class="mb-4">
          Vous pouvez renvoyer les résultats pour correction jusqu'au <strong class="text-decoration-underline">mardi {{ humanizeDate(ffmeContest.max_send_date) }} à minuit</strong>.
        </p>
        <div class="d-flex">
          <v-btn
            v-if="ffmeContest.status !== 'draft'"
            color="primary"
            elevation="0"
            size="small"
            @click="linkResultModal = true"
          >
            Résultat
          </v-btn>
          <v-btn
            class="ml-auto"
            variant="text"
            size="small"
            @click="openModal"
          >
            <v-icon start size="small">
              {{ mdiPencil }}
            </v-icon>
            {{ $t('actions.edit') }}
          </v-btn>
          <v-btn
            variant="outlined"
            size="small"
            @click="openSendModal"
          >
            <v-icon start size="small">
              {{ mdiSend }}
            </v-icon>
            {{ ffmeContest.status !== 'result_sent' ? 'Envoyer les résultats' : 'Ré envoyer les résultats' }}
          </v-btn>
        </div>
      </div>
    </div>

    <!-- MY COMPET MODAL -->
    <v-dialog
      v-model="ffmeContestModal"
      max-width="800"
    >
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon start size="large">
            {{ oblykFfmeVerticalSeries }}
          </v-icon>
          <div>
            FFME Vertical Series
          </div>
          <v-spacer />
          <v-btn
            icon
            variant="text"
            @click="ffmeContestModal = false"
          >
            <v-icon>
              {{ mdiClose }}
            </v-icon>
          </v-btn>
        </v-card-title>
        <div class="px-4 pb-4">
          <p class="mb-4">Lier votre contest au Vertical Series de la FFME</p>
          <ffme-contest-form
            :contest="contest"
            :ffme-contest="ffmeContest"
            :submit-methode="contest.ffme_contest?.id ? 'put' : 'post'"
          />
        </div>
      </v-card>
    </v-dialog>

    <!-- SEND MODAL -->
    <v-dialog
      v-model="sendModal"
      max-width="500"
    >
      <v-card>
        <v-card-title>
          <v-icon start size="large">
            {{ oblykFfmeVerticalSeries }}
          </v-icon>
          Envoyez les résultats aux Vertical Series
        </v-card-title>
        <div class="px-4 pb-4">
          <p class="mb-4">Vérifions les points suivants :</p>
          <v-checkbox
            v-model="contestEnd"
            label="Votre contest est fini ?"
            hide-details
          />
          <v-checkbox
            v-model="finalsAreCompleted"
            label="Vous avez consigné les résultats des finals si vous en avez ?"
            hide-details
          />
          <v-checkbox
            v-model="rankingIsGood"
            label="Le classement général est bon ?"
            hide-details
          />
          <div class="text-center mt-4">
            <v-btn
              color="primary"
              elevation="O"
              :loading="loadingSendResults"
              :disabled="!(contestEnd && finalsAreCompleted && rankingIsGood)"
              @click="sendResults"
            >
              <v-icon start size="small">
                {{ mdiSend }}
              </v-icon>
              Envoyer !
            </v-btn>
          </div>
        </div>
      </v-card>
    </v-dialog>

    <!-- RESULT LINK MODAL -->
    <v-dialog
      v-model="linkResultModal"
      max-width="500"
    >
      <v-card>
        <v-card-title>
          <v-icon start size="large">
            {{ oblykFfmeVerticalSeries }}
          </v-icon>
          Les résultats
        </v-card-title>
        <div class="px-4 pb-4">
          <p class="mb-4">
            Vous pouvez consulter les résultats envoyé à la FFME via le bouton ci-dessous.
            Mais sachez que les résultats sont compilé dans la nuit du mardi, donc vous pourriez ne pas voir vos résultats instantanément.
          </p>
          <div class="text-center mt-4">
            <v-btn
              color="primary"
              elevation="O"
              :loading="loadingGetLink"
              @click="getLink"
            >
              <v-icon start size="small">
                {{ mdiOpenInNew }}
              </v-icon>
              Voir les résultats
            </v-btn>
          </div>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { mdiPencil, mdiSend, mdiChevronUp, mdiChevronDown, mdiOpenInNew, mdiClose } from '@mdi/js'
import { oblykFfmeVerticalSeries } from '~/assets/oblyk-icons'
import { DateHelpers } from '~/mixins/DateHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import FfmeContestForm from '~/components/ffmeContests/forms/FfmeContestForm'

export default {
  name: 'FfmeContestCard',
  components: { FfmeContestForm },
  mixins: [DateHelpers],
  props: {
    contest: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      oblykFfmeVerticalSeries,
      mdiPencil,
      mdiSend,
      mdiChevronUp,
      mdiChevronDown,
      mdiOpenInNew,
      mdiClose
    }
  },

  data () {
    return {
      showDetail: false,
      ffmeContest: null,
      loadingFfmeContest: false,
      ffmeContestModal: false,
      sendModal: false,
      loadingSendResults: false,
      loadingGetLink: false,
      linkResultModal: false,

      contestEnd: false,
      finalsAreCompleted: false,
      rankingIsGood: false
    }
  },

  mounted () {
    this.getFfmeContest()
  },

  methods: {
    getFfmeContest () {
      if (this.contest.ffme_contest?.id) {
        this.loadingFfmeContest = true
        new OblykApi(this.$axios, this.$auth)
          .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/ffme_contests/${this.contest.ffme_contest.id}`)
          .then((resp) => {
            this.ffmeContest = resp.data
          })
          .finally(() => {
            this.loadingFfmeContest = false
          })
      }
    },

    sendResults () {
      this.loadingSendResults = true
      new OblykApi(this.$axios, this.$auth)
        .post(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/ffme_contests/${this.ffmeContest.id}/send_results`)
        .then((resp) => {
          this.ffmeContest = resp.data
          this.sendModal = false
        })
        .finally(() => {
          this.loadingSendResults = false
        })
    },

    openModal () {
      this.ffmeContestModal = true
    },

    openSendModal () {
      this.sendModal = true
    },

    getLink () {
      this.loadingGetLink = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/ffme_contests/${this.ffmeContest.id}/link`)
        .then((resp) => {
          window.open(resp.data.link, '_blank').focus()
        })
        .finally(() => {
          this.loadingGetLink = false
          this.linkResultModal = false
        })
    }
  }
}
</script>
