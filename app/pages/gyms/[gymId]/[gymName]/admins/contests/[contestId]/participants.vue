<template>
  <div>
    <div class="text-right mt-2">
      <v-btn
        variant="outlined"
        :loading="loadingExport"
        @click="importModal = true"
      >
        <v-icon start>
          {{ mdiImport }}
        </v-icon>
        Importer
      </v-btn>
      <v-btn
        variant="outlined"
        :loading="loadingExport"
        @click="exportParticipants()"
      >
        <v-icon start>
          {{ mdiExport }}
        </v-icon>
        Exporter
      </v-btn>
      <v-btn
        v-if="contestCategories"
        variant="tonal"
        color="indoor"
        @click="addModal = true"
      >
        Ajouter un·e participant·e
      </v-btn>

      <!-- Show modal -->
      <v-dialog
        v-model="showModal"
        width="800"
      >
        <v-card>
          <div class="pa-4">
            <contest-participant-card
              v-if="showModal && participantId"
              :ref="`participant-card-${participantId}`"
              :contest-participant-id="participantId"
              :contest="contest"
              :close-modal="closeModals"
            />
          </div>
        </v-card>
      </v-dialog>

      <!-- Edit Modal -->
      <v-dialog
        v-model="editModal"
        width="600"
      >
        <v-card>
          <v-card-title class="d-flex align-center">
            <div>
              {{ $t('actions.edit') }} {{ (participant || {}).first_name || '...' }}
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
            <p
              v-if="loadingParticipant || !contestCategories"
              class="text-center my-4"
            >
              {{ $t('common.loading') }}
            </p>
            <contest-participant-form
              v-else
              :ref="`edit-participant-form-${participant.id}`"
              :contest="contest"
              :contest-participant="participant"
              :contest-categories="contestCategories"
              :contest-teams="contestTeams"
              :callback="editCallback"
              submit-methode="put"
            />
          </div>
        </v-card>
      </v-dialog>

      <!-- Add Modal -->
      <v-dialog
        v-model="addModal"
        width="600"
      >
        <v-card>
          <v-card-title class="d-flex align-center">
            <div>
              Ajouter un participant
            </div>
            <v-spacer />
            <v-btn
              icon
              variant="text"
              @click="addModal = false"
            >
              <v-icon>
                {{ mdiClose }}
              </v-icon>
            </v-btn>
          </v-card-title>
          <div class="px-4 pb-4">
            <contest-participant-form
              :key="`add-participant-form-index-${participantFormKey}`"
              :contest="contest"
              :callback="addCallback"
              :contest-categories="contestCategories"
              :contest-teams="contestTeams"
              submit-methode="post"
            />
          </div>
        </v-card>
      </v-dialog>

      <!-- Participant QrCodeModal -->
      <v-dialog
        v-model="qrCodeModal"
        width="400"
      >
        <v-card>
          <v-card-title
            v-if="selectedParticipantQrCode"
            class="d-flex align-center"
          >
            <div>
              {{ selectedParticipantQrCode.first_name }} {{ selectedParticipantQrCode.last_name }}
            </div>
            <v-spacer />
            <v-btn
              icon
              variant="text"
              @click="qrCodeModal = false"
            >
              <v-icon>
                {{ mdiClose }}
              </v-icon>
            </v-btn>
          </v-card-title>
          <v-card-subtitle class="mb-2 mt-n3">
            <v-icon
              size="small"
              start
              class="vertical-align-sub"
            >
              {{ mdiAutoFix }}
            </v-icon>
            QrCode Magique de connexion
          </v-card-subtitle>
          <div class="px-4 pb-4">
            <v-skeleton-loader
              v-if="loadingQrCode"
              type="image"
            />
            <div v-else>
              <div
                class="participant-qr-code-svg-container"
                v-html="participantQrCode"
              />
              <p class="mt-3">
                <strong>Note : </strong> scanner ce QrCode avec le téléphone du participant pour lui permettre de renseigner ses résultats.
              </p>
            </div>
          </div>
        </v-card>
      </v-dialog>

      <!-- Import Modal -->
      <v-dialog
        v-model="importModal"
        width="600"
      >
        <v-card>
          <v-card-title>
            Importer des participants
          </v-card-title>
          <div class="px-6 pb-4">
            <p class="font-weight-bold mb-4">
              Pour importer des participants depuis un fichier merci de prendre connaissance des points suivants :
            </p>
            <p class="mb-4">
              <strong>1.</strong> Le fichier doit être au format .csv
            </p>
            <p class="mb-4">
              <strong>2.</strong> Les colonnes doivent être séparées par des points virgules (;)
            </p>
            <p class="mb-1">
              <strong>3.</strong> Le fichier doit comporter les éléments suivants <strong>strictement dans cet ordre</strong> :
            </p>
            <ul class="mb-1 pl-6">
              <li>Prénom</li>
              <li>Nom de famille</li>
              <li>Date de naissance</li>
              <li>Email</li>
              <li>Genre. Valeur possible : homme, femme</li>
              <li v-if="contestCategories && contestCategories.length > 0">
                Catégorie. Valeur possible : {{ contestCategories.map(cat => cat.name).join(', ') }}
              </li>
              <li v-if="contestWaves && contestWaves.length > 0">
                Vague. Valeur possible : {{ contestWaves.map(wave => wave.name).join(', ') }}
              </li>
            </ul>
            <v-btn
              variant="outlined"
              :loading="loadingImportTemplate"
              class="mb-3"
              @click="importTemplate"
            >
              Télécharger le modèle
            </v-btn>
            <p class="mb-4">
              <strong>4.</strong> La première ligne est dédiée aux entêtes donc elle n'est pas prise en compte dans l'import.<br>
              <strong>Autrement dit :</strong> le premier participant se trouve à la ligne 2 de votre fichier.
            </p>
            <p class="mb-4">
              <strong>Aussi</strong>, vous pouvez importer plusieurs fois le même fichier, les participants ne seront pas créé en doublon
            </p>
            <v-form
              class="border rounded-sm pa-4"
              enctype="multipart/form-data"
            >
              <v-file-input
                v-model="importFile"
                variant="outlined"
                truncate-length="15"
                hide-details
                placeholder="Fichier .csv à importer ..."
              />
              <v-checkbox
                v-model="sendEmail"
                label="Envoyer l'email de bienvenue aux nouveaux participants"
                class="mt-2"
                hide-details
              />
              <div class="text-right mt-3">
                <v-btn
                  variant="outlined"
                  :loading="loadingImport"
                  @click="submitImport"
                >
                  <v-icon start>
                    {{ mdiImport }}
                  </v-icon>
                  Importer
                </v-btn>
              </div>
            </v-form>
            <div
              v-if="importResults"
              class="mt-2"
            >
              <p class="font-weight-bold mb-2 text-decoration-underline">
                Résultat de l'import :
              </p>
              <p class="mb-1">
                Participants dans le fichier : <strong>{{ importResults.file_row_count }}</strong>
              </p>
              <p class="mb-1">
                Participants importés : <strong class="text-green">{{ importResults.created_count }}</strong>
              </p>
              <p class="mb-4">
                Participants déjà inscrits au contest : <strong class="text-blue">{{ importResults.already_imported_count }}</strong>
              </p>
              <div v-if="importResults.errors_count > 0">
                <p class="font-weight-bold mb-1 text-red">
                  {{ importResults.errors_count }} erreurs de validation :
                </p>
                <ul class="pl-6">
                  <li
                    v-for="(error, errorIndex) in importResults.errors"
                    :key="`error-index-${errorIndex}`"
                  >
                    {{ error }}
                  </li>
                </ul>
              </div>
              <div v-else>
                Aucune erreurs de d'import
              </div>
              <div class="text-right mt-3">
                <v-btn
                  variant="outlined"
                  @click="importModal = false"
                >
                  Fermer
                </v-btn>
              </div>
            </div>
          </div>
        </v-card>
      </v-dialog>
    </div>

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
        :loading="loadingParticipants"
        :headers="participantHeaders"
        :items="participantItems"
        :search="search"
      >
        <template #[`item.token`]="{ item }">
          <v-chip @click="showParticipantModal(item.id)">
            {{ item.token }}
          </v-chip>
        </template>
        <template #[`item.contest_team_name`]="{ item }">
          <span v-if="item.contest_team_name">
            {{ item.contest_team_name }}
          </span>
          <span
            v-else
            class="text-red-lighten-2 font-italic"
          >
            pas d'équipe !
          </span>
        </template>
        <template #[`item.actions`]="{ item }">
          <v-btn
            icon
            variant="text"
            @click="openQrCodeModal(item)"
          >
            <v-icon>
              {{ mdiQrcode }}
            </v-icon>
          </v-btn>
          <v-menu>
            <template #activator="{ props }">
              <v-btn
                icon
                variant="text"
                v-bind="props"
              >
                <v-icon>
                  {{ mdiDotsVertical }}
                </v-icon>
              </v-btn>
            </template>
            <v-list>
              <v-list-item @click="showParticipantModal(item.id)">
                <template #prepend>
                  <v-icon>
                    {{ mdiWindowRestore }}
                  </v-icon>
                </template>
                  {{ $t('actions.see') }}
              </v-list-item>
              <v-list-item @click="getParticipant(item.id, 'edit')">
                <template #prepend>
                  <v-icon>
                    {{ mdiPencil }}
                  </v-icon>
                </template>
                  {{ $t('actions.edit') }}
              </v-list-item>
              <v-divider />
              <v-list-item @click="deleteParticipant(item.id)">
                <template #prepend>
                  <v-icon>
                    {{ mdiTrashCan }}
                  </v-icon>
                </template>
                <div class="text-red">
                  {{ $t('actions.delete') }}
                </div>
              </v-list-item>
            </v-list>
          </v-menu>
        </template>
      </v-data-table>
    </v-sheet>
  </div>
</template>

<script>
import {
  mdiDotsVertical,
  mdiPencil,
  mdiTrashCan,
  mdiMagnify,
  mdiWindowRestore,
  mdiExport,
  mdiImport,
  mdiQrcode,
  mdiAutoFix,
  mdiClose
} from '@mdi/js'
import ContestParticipantForm from '~/components/contests/forms/ContestParticipantForm.vue'
import ContestParticipantCard from '~/components/contests/ContestParticipantCard.vue'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ middleware: ['auth', 'gym-admin'] })

export default {
  components: { ContestParticipantCard, ContestParticipantForm },

  props: {
    contest: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiDotsVertical,
      mdiPencil,
      mdiTrashCan,
      mdiMagnify,
      mdiWindowRestore,
      mdiExport,
      mdiImport,
      mdiQrcode,
      mdiAutoFix,
      mdiClose
    }
  },

  data () {
    return {
      editModal: false,
      showModal: false,
      addModal: false,
      qrCodeModal: false,
      importModal: false,
      loadingParticipant: true,
      loadingQrCode: true,
      participantQrCode: null,
      selectedParticipantQrCode: null,
      loadingExport: false,
      participant: null,
      participantId: null,
      loadingParticipants: true,
      refreshKey: 0,
      participantFormKey: 0,
      participants: [],
      search: null,
      contestCategories: null,
      contestWaves: null,
      contestTeams: null,
      loadingImport: false,
      importFile: null,
      importResults: null,
      sendEmail: true,
      loadingImportTemplate: false
    }
  },

  computed: {
    participantItems () {
      const refreshKey = this.refreshKey
      const participants = []
      for (const participant of this.participants) {
        let contestTeamName = null
        if (this.contest.team_contest && participant.contest_team_id !== null) {
          contestTeamName = `${participant.contest_team.name} (${participant.contest_team.number_of_participants}/${this.contest.participant_per_team})`
        }
        participants.push({
          id: participant.id,
          first_name: participant.first_name,
          last_name: participant.last_name,
          token: participant.token,
          affiliation: participant.affiliation,
          wave: participant.contest_wave?.name,
          synchronise_with_ffme_contest: participant.synchronise_with_ffme_contest ? 'oui' : null,
          contest_team_name: contestTeamName,
          category: participant.contest_category.name,
          genre: participant.genre ? this.$t(`models.genres.${participant.genre}`) : '-',
          refreshKey
        })
      }
      return participants
    },

    participantHeaders () {
      const headers = [
        {
          title: 'Référence',
          align: 'start',
          sortable: false,
          key: 'token'
        },
        {
          title: 'Prénom',
          align: 'start',
          sortable: true,
          key: 'first_name'
        },
        {
          title: 'Nom',
          align: 'start',
          sortable: true,
          key: 'last_name'
        },
        {
          title: 'Genre',
          align: 'start',
          sortable: true,
          key: 'genre'
        }
      ]
      if (this.contest.contest_waves.length > 0) {
        headers.push(
          {
            title: 'Vague',
            align: 'start',
            sortable: true,
            key: 'wave'
          }
        )
      }
      if (this.contest.team_contest) {
        headers.push(
          {
            title: 'Équipe',
            align: 'start',
            sortable: true,
            key: 'contest_team_name'
          }
        )
      }
      if (this.contest.ffme_contest_id) {
        headers.push(
          {
            title: 'Vertical Series',
            align: 'start',
            sortable: true,
            key: 'synchronise_with_ffme_contest'
          }
        )
      }
      headers.push(
        {
          title: 'Catégorie',
          align: 'start',
          sortable: true,
          key: 'category'
        },
        {
          title: 'Club / Salle',
          align: 'start',
          sortable: true,
          key: 'affiliation'
        },
        {
          title: '',
          align: 'end',
          sortable: false,
          key: 'actions'
        }
      )
      return headers
    }
  },

  mounted () {
    this.getParticipants()
    this.getCategories()
    this.getWaves()
    if (this.contest.team_contest) {
      this.getTeams()
    }
  },

  methods: {
    getParticipants () {
      this.loadingParticipants = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/contests/${this.$route.params.contestId}/contest_participants`)
        .then((resp) => {
          this.participants = []
          for (const participant of resp.data) {
            this.participants.push(participant)
          }
        })
        .finally(() => {
          this.loadingParticipants = false
        })
    },

    showParticipantModal (participantId) {
      this.participantId = participantId
      this.showModal = true
    },

    getParticipant (participantId, mode = 'edit') {
      this.editModal = mode === 'edit'
      this.showModal = mode === 'get'
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_participants/${participantId}`)
        .then((resp) => {
          this.participant = resp.data
        })
        .finally(() => {
          this.loadingParticipant = false
        })
    },

    getCategories () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_categories`)
        .then((resp) => {
          this.contestCategories = []
          for (const category of resp.data) {
            this.contestCategories.push(category)
          }
        })
    },

    getWaves () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_waves`)
        .then((resp) => {
          this.contestWaves = []
          for (const wave of resp.data) {
            this.contestWaves.push(wave)
          }
        })
    },

    getTeams () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_teams`)
        .then((resp) => {
          this.contestTeams = []
          for (const team of resp.data) {
            this.contestTeams.push(team)
          }
        })
    },

    editCallback (participant) {
      this.editModal = false
      for (const participantIndex in this.participants) {
        if (this.participants[participantIndex].id === participant.id) {
          this.participants[participantIndex] = participant
          this.refreshKey++
          return
        }
      }
    },

    addCallback (participant) {
      this.addModal = false
      this.participants.push(participant)
      this.participantFormKey += 1
    },

    deleteParticipant (participantId) {
      if (confirm("Êtes-vous sûr de vouloir supprimer ce participant ? Il n'y a aucun retour possible")) {
        this.loadingParticipants = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_participants/${participantId}`)
          .finally(() => {
            this.getParticipants()
          })
      }
    },

    exportParticipants () {
      this.loadingExport = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_participants/export`, {}, { responseType: 'blob' })
        .then((resp) => {
          const url = window.URL.createObjectURL(new Blob([resp.data]))
          const link = document.createElement('a')
          link.href = url
          link.setAttribute('download', `export-participant-${this.contest.slug_name}.csv`)
          document.body.appendChild(link)
          link.click()
        })
        .finally(() => {
          this.loadingExport = false
        })
    },

    importTemplate () {
      this.loadingImportTemplate = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_participants/import_template`, {}, { responseType: 'blob' })
        .then((resp) => {
          const url = window.URL.createObjectURL(new Blob([resp.data]))
          const link = document.createElement('a')
          link.href = url
          link.setAttribute('download', `template-import-participant-${this.contest.slug_name}.csv`)
          document.body.appendChild(link)
          link.click()
        })
        .finally(() => {
          this.loadingImportTemplate = false
        })
    },

    submitImport () {
      this.loadingImport = true
      this.importResults = null
      new OblykApi(this.$axios, this.$auth)
        .post(
          `/gyms/${this.contest.gym.id}/contests/${this.contest.id}/contest_participants/import`,
          { contest_participant: { file: this.importFile, send_email: this.sendEmail } },
          { multipart: true }
        )
        .then((resp) => {
          this.importResults = resp.data
          this.getParticipants()
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gym')
        })
        .finally(() => {
          this.loadingImport = false
        })
    },

    closeModals () {
      this.editModal = false
      this.showModal = false
      this.addModal = false
      this.qrCodeModal = false
    },

    openQrCodeModal (participant) {
      this.selectedParticipantQrCode = participant
      this.qrCodeModal = true
      new OblykApi(this.$axios, this.$auth)
        .get('/tools/qr_coder', {
          message: `${AppEnv.appUrl}${this.contest.app_path}?token=${participant.token}`
        })
        .then((resp) => {
          this.participantQrCode = resp.data
        })
        .finally(() => {
          this.loadingQrCode = false
        })
    }
  }
}
</script>

<style lang="scss">
.participant-qr-code-svg-container {
  width: 100%;
  overflow: hidden;
  svg {
    height: 100%;
    width: 100%;
  }
}
</style>
