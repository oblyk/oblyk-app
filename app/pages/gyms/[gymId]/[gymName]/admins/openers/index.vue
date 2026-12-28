<template>
  <div>
    <page-header :title="$t('components.gymAdmin.openers')" />
    <v-container>
      <spinner v-if="loadingOpeners && !gym" />
      <div v-if="!loadingOpeners && gym">
        <v-table>
          <template #default>
            <thead>
              <tr>
                <th class="text-left">
                  {{ $t('models.gymOpener.name') }}
                </th>
                <th class="text-left">
                  {{ $t('models.gymOpener.first_name') }}
                </th>
                <th class="text-left">
                  {{ $t('models.gymOpener.last_name') }}
                </th>
                <th v-if="gymAuthCan(gym, 'manage_opener')" />
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="opener in openers"
                :key="opener.id"
                :class="opener.deactivated_at !== null ? 'text-disabled' : ''"
              >
                <td>
                  <v-avatar
                    v-if="opener.user && opener.user.attachments.avatar.attached"
                    size="32"
                    class="mr-2"
                  >
                    <v-img :src="imageVariant(opener.user.attachments.avatar, { fit: 'crop', width: 100, height: 100 })" cover />
                  </v-avatar>
                  {{ opener.name }}
                </td>
                <td>{{ opener.first_name }}</td>
                <td>{{ opener.last_name }}</td>
                <td
                  v-if="gymAuthCan(gym, 'manage_opener')"
                  class="text-right"
                >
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
                      <v-list-item
                        :to="`${opener.app_admin_path}/edit`"
                      >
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
                        @click="changeActivationStatus(opener)"
                      >
                        <template #prepend>
                          <v-icon>
                            {{ mdiPower }}
                          </v-icon>
                        </template>
                        <v-list-item-title>
                          {{ opener.deactivated_at === null ? $t('actions.deactivate') : $t('actions.activate') }}
                        </v-list-item-title>
                      </v-list-item>
                    </v-list>
                  </v-menu>
                </td>
              </tr>
            </tbody>
          </template>
        </v-table>
        <div
          v-if="gym"
          class="mt-3 d-flex align-center"
        >
          <v-spacer />
          <v-btn
            v-if="gymAuthCan(gym, 'manage_opener')"
            variant="tonal"
            color="indoor"
            :to="`${gym.app_paths.admin}/openers/new`"
          >
            {{ $t('actions.addOpener') }}
          </v-btn>
        </div>
      </div>
    </v-container>
  </div>
</template>

<script>
import { mdiDotsVertical, mdiPencil, mdiPower } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import OblykApi from '~/services/oblyk-api/OblykApi'
import Spinner from '~/components/layouts/Spiner.vue'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, Spinner },
  mixins: [GymFetchConcern, GymRolesHelpers, ImageVariantHelpers],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiDotsVertical,
      mdiPencil,
      mdiPower
    }
  },

  data () {
    return {
      loadingOpeners: true,
      openers: []
    }
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.openers.title')
    }
  },

  mounted () {
    this.getGymOpeners()
  },

  methods: {
    getGymOpeners () {
      this.loadingOpeners = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_openers`, { activate: null })
        .then((resp) => {
          this.openers = []
          for (const opener of resp.data) {
            this.openers.push(opener)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gymOpener')
        })
        .finally(() => {
          this.loadingOpeners = false
        })
    },

    changeActivationStatus (opener) {
      this.loadingOpeners = true
      const action = opener.deactivated_at === null ? 'deactivate' : 'activate'
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.gym.id}/gym_openers/${opener.id}/${action}`)
        .finally(() => { this.getGymOpeners() })
    }
  }
}
</script>
