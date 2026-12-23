<template>
  <div>
    <div class="text-right mt-2">
      <v-btn
        variant="tonal"
        color="indoor"
        @click="addJudgeModal = true"
      >
        Ajouter un juge
      </v-btn>
    </div>

    <!-- Add Modal -->
    <v-dialog
      v-model="addJudgeModal"
      width="600"
    >
      <v-card>
        <v-card-title class="d-flex align-center">
          <div>
            Ajouter un juge
          </div>
          <v-spacer />
          <v-btn
            icon
            variant="text"
            @click="addJudgeModal = false"
          >
            <v-icon>
              {{ mdiClose }}
            </v-icon>
          </v-btn>
        </v-card-title>
        <div class="px-4 pb-4">
          <contest-judge-form
            v-if="contest"
            :contest="contest"
            :callback="formCallback"
            submit-methode="post"
          />
        </div>
      </v-card>
    </v-dialog>

    <!-- Show judge -->
    <v-dialog
      v-model="showModal"
      width="700"
    >
      <contest-judge-card
        :contest="contest"
        :contest-judge-id="judgeId"
        :close-callback="closeJudgeModal"
        :index-callback="getJudges"
      />
    </v-dialog>

    <v-sheet class="mt-2 pa-4 rounded">
      <v-text-field
        v-model="search"
        :append-inner-icon="mdiMagnify"
        :label="$t('actions.search')"
        variant="outlined"
        hide-details
        density="compact"
      />
      <v-data-table
        :loading="loadingJudges"
        :headers="judgeHeaders"
        :items="judgeItems"
        :search="search"
      >
        <template #[`item.name`]="{ item }">
          <v-chip @click="showJudgeModal(item.id)">
            {{ item.name }}
          </v-chip>
        </template>
      </v-data-table>
    </v-sheet>
  </div>
</template>

<script>
import { mdiMagnify, mdiClose } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import ContestJudgeForm from '~/components/contests/forms/ContestJudgeForm'
import ContestJudgeCard from '~/components/contests/ContestJudgeCard'

definePageMeta({ middleware: ['auth', 'gym-admin'] })

export default {
  components: { ContestJudgeCard, ContestJudgeForm },

  props: {
    contest: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiMagnify,
      mdiClose
    }
  },

  data () {
    return {
      formMethode: 'post',
      addJudgeModal: false,
      showModal: false,
      judgeId: null,
      loadingJudges: true,
      refreshKey: 0,
      judgeFormKey: 0,
      judges: [],
      search: null,
      judgeHeaders: [
        {
          title: this.$t('models.contestJudge.name'),
          align: 'start',
          sortable: true,
          key: 'name'
        },
        {
          title: 'Code',
          align: 'start',
          sortable: true,
          filterable: false,
          key: 'code'
        },
        {
          title: 'Ligne attachées',
          align: 'start',
          sortable: true,
          filterable: false,
          key: 'contest_routes_length'
        }
      ]
    }
  },

  computed: {
    judgeItems () {
      const refreshKey = this.refreshKey
      const judges = []
      for (const judge of this.judges) {
        judges.push({
          id: judge.id,
          name: judge.name,
          code: judge.code,
          contest_routes_length: judge.contest_routes.length,
          refreshKey
        })
      }
      return judges
    }
  },

  mounted () {
    this.getJudges()
  },

  methods: {
    getJudges () {
      this.loadingJudges = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/contests/${this.$route.params.contestId}/contest_judges`)
        .then((resp) => {
          this.judges = []
          for (const judge of resp.data) {
            this.judges.push(judge)
          }
        })
        .finally(() => {
          this.loadingJudges = false
        })
    },

    showJudgeModal (judgeId) {
      this.judgeId = judgeId
      this.showModal = true
    },

    formCallback (judge) {
      this.addJudgeModal = false
      this.judges.push(judge)
    },

    closeJudgeModal () {
      this.showModal = false
    }
  }
}
</script>
