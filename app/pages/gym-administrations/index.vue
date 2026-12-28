<template>
  <div>
    <page-header
      title="Gestion des salles"
    />
    <v-container>

      <p
        class="font-weight-bold hoverable mb-4"
        @click="showAssignedGyms = !showAssignedGyms"
      >
        <v-icon
          start
          class="vertical-align-top"
        >
          {{ showAssignedGyms ? mdiChevronDown : mdiChevronRight }}
        </v-icon>
        {{ assignedGyms.length }} Salles assignées
      </p>
      <div v-if="showAssignedGyms">
        <v-text-field
          v-model="search"
          label="Chercher une salle"
          variant="outlined"
          hide-details
          clearable
          :prepend-inner-icon="mdiMagnify"
        />
        <v-sheet
          v-for="(assignedGym, assignedGymIndex) in filteredGyms"
          :key="`assigned-gym-index-${assignedGymIndex}`"
          class="mb-6 mt-2 rounded-sm pa-4"
        >
          <v-row>
            <v-col cols="12" md="8">
              <gym-small-card
                :gym="assignedGym"
                small
                bordered
              />
            </v-col>
            <v-col
              cols="12"
              md="4"
            >
              <div class="mb-0 d-flex border-bottom">
                <div class="pt-2">
                  <strong>{{ assignedGym.gym_options.length }}</strong> <small>option(s)</small>
                </div>
                <v-spacer />
                <v-menu>
                  <template #activator="{ props }">
                    <v-btn
                      icon
                      variant="text"
                      v-bind="props"
                    >
                      <v-icon>
                        {{ mdiPlus }}
                      </v-icon>
                    </v-btn>
                  </template>
                  <v-list>
                    <v-list-item @click="addOption(assignedGym, 'contest')">
                      <v-list-item-title>
                        Contest
                      </v-list-item-title>
                    </v-list-item>
                  </v-list>
                </v-menu>
              </div>
              <ul v-if="assignedGym.gym_options.length > 0" class="pl-6">
                <li
                  v-for="(option, optionIndex) in assignedGym.gym_options"
                  :key="`option-${assignedGymIndex}-${optionIndex}`"
                >
                  {{ option.option_type }}
                  <v-btn
                    icon
                    variant="text"
                    color="red"
                    size="small"
                    @click="deleteOption(assignedGym, option)"
                  >
                    <v-icon size="small">
                      {{ mdiTrashCan }}
                    </v-icon>
                  </v-btn>
                </li>
              </ul>
              <p
                v-else
                class="text-disabled text-center pt-2"
              >
                <small>Pas d'options activées</small>
              </p>
            </v-col>
            <v-col cols="4">
              <strong>{{ assignedGym.route_count }}</strong> <small>lignes montées</small>
            </v-col>
            <v-col cols="4">
              <strong>{{ assignedGym.space_count }}</strong> <small>espaces créés</small>
            </v-col>
            <v-col cols="4">
              <small>Dernière ouverture :</small>
              <strong
                v-if="assignedGym.last_gym_route_mounted"
                v-text="humanizeDate(assignedGym.last_gym_route_mounted)"
              />
            </v-col>
          </v-row>
        </v-sheet>
      </div>

      <p
        class="font-weight-bold hoverable mb-4"
        @click="showRequestedGyms = !showRequestedGyms"
      >
        <v-icon
          start
          class="vertical-align-top"
        >
          {{ showRequestedGyms ? mdiChevronDown : mdiChevronRight }}
        </v-icon>
        {{ requestedGyms.length }} nouvelles demander d'administrations
      </p>
      <div v-if="showRequestedGyms">
        <v-sheet
          v-for="(requestedGym, requestedGymIndex) in requestedGyms"
          :key="`requested-gym-index-${requestedGymIndex}`"
          class="mb-6 rounded-sm pa-4"
        >
          <gym-small-card
            :gym="requestedGym.gym"
            small
            bordered
          />
          <div class="back-app-color rounded-sm pa-4 mt-2 mb-2">
            {{ requestedGym.justification }}
          </div>
          <div class="mb-0">
            Par:
            <!-- Requester account deleted: name entered in the request, without a link -->
            <nuxt-link
              v-if="requestedGym.user"
              :to="requestedGym.user.app_path"
              aria-haspopup="dialog"
              @click.capture="previewLinkClick($event, 'user', requestedGym.user.uuid)"
            >
              {{ requestedGym.first_name }} {{ requestedGym.last_name }}
            </nuxt-link>
            <span v-else>
              {{ requestedGym.first_name }} {{ requestedGym.last_name }}
            </span>
          </div>
          <div>
            Email : {{ requestedGym.email }}
          </div>
          <div class="text-right">
            <v-btn
              variant="outlined"
              color="red"
              @click="deleteRequest(requestedGym)"
            >
              <v-icon start>
                {{ mdiTrashCan }}
              </v-icon>
              Supprimer
            </v-btn>
            <v-btn
              variant="outlined"
              @click="acceptRequest(requestedGym, 'club')"
            >
              <v-icon start>
                {{ mdiCheckboxOutline }}
              </v-icon>
              Accepter "Club"
            </v-btn>
            <v-btn
              variant="outlined"
              @click="acceptRequest(requestedGym, 'private')"
            >
              <v-icon start>
                {{ mdiCheckboxOutline }}
              </v-icon>
              Accepter "private"
            </v-btn>
          </div>
        </v-sheet>
      </div>
    </v-container>
  </div>
</template>
<script>
import {
  mdiChevronDown,
  mdiChevronRight,
  mdiTrashCan,
  mdiCheckboxOutline,
  mdiPlus,
  mdiMagnify
} from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import PageHeader from '~/components/layouts/PageHeader'
import GymSmallCard from '~/components/gyms/GymSmallCard.vue'
import { DateHelpers } from '~/mixins/DateHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'

definePageMeta({ middleware: ['auth', 'admin'] })

export default {
  components: { PageHeader, GymSmallCard },
  mixins: [DateHelpers, PreviewDialogHelpers],

  setup () {
    return {
      mdiChevronDown,
      mdiChevronRight,
      mdiTrashCan,
      mdiCheckboxOutline,
      mdiPlus,
      mdiMagnify
    }
  },

  data () {
    return {
      search: null,
      showAssignedGyms: false,
      loadingAssigned: true,
      assignedGyms: [],

      showRequestedGyms: false,
      loadingRequested: true,
      requestedGyms: []
    }
  },

  computed: {
    filteredGyms () {
      if (this.search === null) {
        return this.assignedGyms
      }
      const gyms = []
      const search = this.search.toLowerCase()
      for (const gym of this.assignedGyms) {
        if (gym.name.toLowerCase().includes(search)) {
          gyms.push(gym)
        }
      }
      return gyms
    }
  },

  mounted () {
    this.getAssigned()
    this.getRequested()
  },

  methods: {
    getAssigned () {
      this.loadingAssigned = true
      new OblykApi(this.$axios, this.$auth)
        .get('/gym_administrations/assigned')
        .then((resp) => {
          this.assignedGyms = []
          for (const gym of resp.data) {
            this.assignedGyms.push(gym)
          }
        })
        .finally(() => {
          this.loadingAssigned = false
        })
    },

    getRequested () {
      this.loadingRequested = true
      new OblykApi(this.$axios, this.$auth)
        .get('/gym_administrations/requested')
        .then((resp) => {
          this.requestedGyms = []
          for (const request of resp.data) {
            const requestAndGym = request
            requestAndGym.gym = request.gym
            this.requestedGyms.push(requestAndGym)
          }
        })
        .finally(() => {
          this.loadingRequested = false
        })
    },

    acceptRequest (request, gymType) {
      if (confirm("Sûr d'accepter ?")) {
        this.loadingRequested = true
        new OblykApi(this.$axios, this.$auth)
          .put('/gym_administrations/accept_request', {
            id: request.id,
            gym_type: gymType
          })
          .finally(() => {
            this.getAssigned()
            this.getRequested()
          })
      }
    },

    deleteRequest (request) {
      if (confirm('Sûr de supprimer ?')) {
        this.loadingRequested = true
        new OblykApi(this.$axios, this.$auth)
          .delete('/gym_administrations/delete_request', {
            id: request.id
          })
          .finally(() => {
            this.getRequested()
          })
      }
    },

    addOption (gym, optionType) {
      if (confirm('Sûr de supprimer ajouter cette option ?')) {
        this.loadingRequested = true
        new OblykApi(this.$axios, this.$auth)
          .post('/gym_administrations/add_option', {
            gym_id: gym.id,
            option_type: optionType
          })
          .finally(() => {
            this.getAssigned()
          })
      }
    },

    deleteOption (gym, option) {
      if (confirm('Sûr de supprimer cette option ?')) {
        this.loadingRequested = true
        new OblykApi(this.$axios, this.$auth)
          .delete('/gym_administrations/delete_option', {
            gym_id: gym.id,
            option_type: option.option_type
          })
          .finally(() => {
            this.getAssigned()
          })
      }
    }
  }
}
</script>
