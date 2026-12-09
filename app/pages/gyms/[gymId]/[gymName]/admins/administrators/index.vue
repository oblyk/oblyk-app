<template>
  <div>
    <spinner v-if="loadingGymAdministrators && !gym" />

    <v-container v-if="!loadingGymAdministrators && gym">
      <v-breadcrumbs :items="breadcrumbs" />

      <v-table>
        <template #default>
          <thead>
            <tr>
              <th rowspan="2" class="text-left border-bottom">
                {{ $t('models.user.name') }}
              </th>
              <th rowspan="2" class="border-bottom border-right" />
              <th
                class="text-center border-bottom"
                colspan="6"
              >
                {{ $t('models.gymAdministrator.roles') }}
              </th>
              <th
                v-if="gymAuthCan(gym, 'manage_team_member')"
                class="border-bottom border-left"
                rowspan="2"
              />
            </tr>
            <tr>
              <th
                v-for="(role, roleIndex) in roles"
                :key="`role-th-index-${roleIndex}`"
                class="text-center"
              >
                {{ $t(`models.roles.${role}`) }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(gymAdministrator, gymAdministratorIndex) in gymAdministrators"
              :key="`gym-administrator-index-${gymAdministratorIndex}`"
            >
              <td class="border-right">
                <span v-if="gymAdministrator.user">
                  {{ `${gymAdministrator.user.full_name}` }}
                </span>
                <span
                  v-if="!gymAdministrator.user"
                >
                  ~ {{ gymAdministrator.requested_email }}
                </span>
                <v-chip
                  v-if="!gymAdministrator.user"
                  color="amber-lighten-4"
                  variant="flat"
                >
                  en attente de confirmation
                </v-chip>
              </td>
              <td class="border-right">
                <v-tooltip location="bottom">
                  <template
                    v-if="gymAdministrator.email_report"
                    #activator="{ props }"
                  >
                    <v-icon
                      v-bind="props"
                    >
                      {{ mdiFileChart }}
                    </v-icon>
                  </template>
                  <span>
                    Inscrit au rapport mensuel
                  </span>
                </v-tooltip>
              </td>
              <td
                v-for="(role, roleIndex) in roles"
                :key="`role-index-${roleIndex}`"
                class="text-center"
              >
                <v-icon :color="gymAdministrator.roles.includes(role) ? 'green' : 'red-lighten-3'">
                  {{ gymAdministrator.roles.includes(role) ? mdiCheckBold : mdiCloseThick }}
                </v-icon>
              </td>
              <td
                v-if="gymAuthCan(gym, 'manage_team_member')"
                class="text-right text-no-wrap border-left"
              >
                <v-btn
                  icon
                  variant="text"
                  :title="$t('actions.edit')"
                  :to="`${gym.app_paths.admin}/administrators/${gymAdministrator.id}/edit`"
                >
                  <v-icon>{{ mdiPencil }}</v-icon>
                </v-btn>
                <v-btn
                  v-if="gymAdministrators.length > 1"
                  icon
                  variant="text"
                  :title="$t('actions.delete')"
                  @click="deleteAdministrator(gymAdministrator.id)"
                >
                  <v-icon>{{ mdiDelete }}</v-icon>
                </v-btn>
              </td>
            </tr>
          </tbody>
        </template>
      </v-table>

      <gym-administrator-rights-card />

      <div
        v-if="gym && gymAuthCan(gym, 'manage_team_member')"
        class="mt-3"
      >
        <v-btn
          icon
          variant="text"
          :to="gym.app_paths.admin"
        >
          <v-icon>
            {{ mdiArrowLeft }}
          </v-icon>
        </v-btn>

        <v-btn
          class="float-right"
          color="primary"
          variant="outlined"
          :to="`${gym.app_paths.admin}/administrators/new`"
        >
          {{ $t('actions.addMember') }}
        </v-btn>
      </div>
    </v-container>
  </div>
</template>

<script>
import {
  mdiDelete,
  mdiArrowLeft,
  mdiPencil,
  mdiCheckBold,
  mdiCloseThick,
  mdiFileChart
} from '@mdi/js'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import Spinner from '@/components/layouts/Spiner'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GymAdministratorRightsCard from '~/components/gymAdministrators/GymAdministratorRightsCard'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymAdministratorRightsCard, Spinner },
  mixins: [GymFetchConcern, GymRolesHelpers],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiDelete,
      mdiArrowLeft,
      mdiPencil,
      mdiCheckBold,
      mdiCloseThick,
      mdiFileChart
    }
  },

  data () {
    return {
      loadingGymAdministrators: true,
      gymAdministrators: [],
      roles: [
        'manage_gym',
        'manage_space',
        'manage_opening',
        'manage_team_member',
        'manage_opener',
        'manage_subscription'
      ]
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Les administrateurs'
      },
      en: {
        metaTitle: 'Administrators'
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
          title: this.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.team'),
          to: `${this.gym?.app_paths?.admin}/administrators`,
          exact: true
        }
      ]
    }
  },

  mounted () {
    this.getGymAdministrators()
  },

  methods: {
    getGymAdministrators () {
      this.gymAdministrators = []
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_administrators`)
        .then((resp) => {
          for (const member of resp.data) {
            this.gymAdministrators.push(member)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gymAdministrator')
        })
        .finally(() => {
          this.loadingGymAdministrators = false
        })
    },

    deleteAdministrator (administratorId) {
      if (confirm(this.$t('actions.areYouSur'))) {
        this.loadingGymAdministrators = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.$route.params.gymId}/gym_administrators/${administratorId}`)
          .then(() => {
            this.getGymAdministrators()
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'gymAdministrator')
            this.loadingGymAdministrators = false
          })
      }
    }
  }
}
</script>
