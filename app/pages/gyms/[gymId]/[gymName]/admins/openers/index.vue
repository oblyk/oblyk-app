<template>
  <v-container>
    <spinner v-if="loadingOpeners && !gym" />
    <div v-if="!loadingOpeners && gym">
      <v-breadcrumbs :items="breadcrumbs" />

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
          v-if="gymAuthCan(gym, 'manage_opener')"
          class="float-right"
          color="primary"
          variant="outlined"
          :to="`${gym.app_paths.admin}/openers/new`"
        >
          {{ $t('actions.addOpener') }}
        </v-btn>
      </div>
    </div>
  </v-container>
</template>

<script>
import { mdiArrowLeft, mdiDotsVertical, mdiPencil, mdiPower } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import OblykApi from '~/services/oblyk-api/OblykApi'
import Spinner from '~/components/layouts/Spiner.vue'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { Spinner },
  mixins: [GymFetchConcern, GymRolesHelpers, ImageVariantHelpers],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiArrowLeft,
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

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Les ouvreurs'
      },
      en: {
        metaTitle: 'Openers'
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
          title: this.$t('components.gymAdmin.openers'),
          to: `${this.gym?.app_paths?.admin}/openers`,
          exact: true
        }
      ]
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
