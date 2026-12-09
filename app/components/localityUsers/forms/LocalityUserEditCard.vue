<template>
  <v-card
    class="mb-4"
    :loading="loading"
  >
    <v-list-item>
        <v-list-item-title
          class="text-headline-medium"
          :class="isActivate ? '' : 'text-disabled'"
        >
          {{ locality.locality.name }}
        </v-list-item-title>
        <v-list-item-subtitle>
          {{ locality.locality.region }},
          {{ locality.locality.country }}
        </v-list-item-subtitle>
      <template #append>
        <v-list-item-action>
          <v-menu>
            <template #activator="{ props }">
              <v-btn
                icon
                variant="text"
                :loading="loading"
                :class="isActivate ? '' : 'text-disabled'"
                v-bind="props"
              >
                <v-icon>
                  {{ mdiDotsVertical }}
                </v-icon>
              </v-btn>
            </template>
            <v-list>
              <v-list-item
                v-if="isActivate"
                @click="deactivateLocalityUser()"
              >
                <template #prepend>
                  <v-icon>
                    {{ mdiEyeOff }}
                  </v-icon>
                </template>
                <v-list-item-title>
                  {{ $t('actions.deactivate') }}
                </v-list-item-title>
              </v-list-item>
              <v-list-item
                v-if="!isActivate"
                @click="activateLocalityUser()"
              >
                <template #prepend>
                  <v-icon>
                    {{ mdiEye }}
                  </v-icon>
                </template>
                <v-list-item-title>
                  {{ $t('actions.activate') }}
                </v-list-item-title>
              </v-list-item>
              <v-divider />
              <v-list-item
                v-if="locality.description"
                @click="deleteDescription()"
              >
                <template #prepend>
                  <v-icon color="red">
                    {{ mdiTextBoxRemoveOutline }}
                  </v-icon>
                </template>
                <v-list-item-title class="text-red">
                  {{ $t('actions.deleteNote') }}
                </v-list-item-title>
              </v-list-item>
              <v-list-item @click="deleteLocalityUser()">
                <template #prepend>
                  <v-icon color="red">
                    {{ mdiTrashCan }}
                  </v-icon>
                </template>
                <v-list-item-title class="text-red">
                  {{ $t('actions.delete') }}
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </v-list-item-action>
      </template>
    </v-list-item>
    <div
      v-if="locality.description"
      class="px-4"
      :class="isActivate ? '' : 'text-disabled'"
    >
      <markdown-text :text="locality.description" />
    </div>
    <div
      class="px-4"
      :class="isActivate ? '' : 'text-disabled'"
    >
      <v-select
        v-model="data.radius"
        :loading="updatingRadius"
        :label="`Distance autour de ${locality.locality.name}`"
        :items="radiusDist"
        item-title="text"
        :disabled="!isActivate"
        class="mb-2"
        density="compact"
        variant="outlined"
        hide-details
        @update:model-value="updateRadius()"
      />
    </div>
    <v-card-actions>
      <v-spacer />
      <v-btn
        v-if="!isActivate"
        variant="outlined"
        color="primary"
        @click="activateLocalityUser()"
      >
        {{ $t('actions.activate') }}
      </v-btn>
      <v-btn
        v-if="isActivate"
        variant="outlined"
        color="primary"
        @click="dialog = !dialog"
      >
        {{ $t(locality.description === null ? 'actions.addNote' : 'actions.editNote') }}
      </v-btn>
    </v-card-actions>
    <v-dialog
      v-model="dialog"
      width="600px"
    >
      <v-card>
        <v-card-title>
          {{ $t(locality.description === null ? 'actions.addNote' : 'actions.editNote') }}
        </v-card-title>
        <div class="pa-4">
          <v-textarea
            v-model="data.description"
            variant="outlined"
          />
        </div>
        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            color="primary"
            @click="saveLocalityUserDescription()"
          >
            {{ $t('actions.save') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<script>
import {
  mdiDotsVertical,
  mdiTrashCan,
  mdiEyeOff,
  mdiEye,
  mdiTextBoxRemoveOutline
} from '@mdi/js'
import MarkdownText from '~/components/ui/MarkdownText.vue'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'LocalityUserEditCard',
  components: { MarkdownText },

  props: {
    localityUser: {
      type: Object,
      required: true
    },
    reloadLocalities: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiDotsVertical,
      mdiTrashCan,
      mdiEyeOff,
      mdiEye,
      mdiTextBoxRemoveOutline
    }
  },

  data () {
    return {
      loading: false,
      dialog: false,
      locality: this.localityUser,
      updatingPartnerSearch: false,
      updatingLocalSharing: false,
      updatingRadius: false,
      radiusDist: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
      data: {
        id: this.localityUser.id,
        description: this.localityUser.description,
        partner_search: this.localityUser.partner_search,
        local_sharing: this.localityUser.local_sharing,
        radius: this.localityUser.radius
      }
    }
  },

  computed: {
    isActivate () {
      return this.locality.deactivated_at === null
    }
  },

  methods: {
    reloadLocality () {
      this.loading = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/locality_users/${this.localityUser.id}`)
        .then((resp) => {
          this.locality = resp.data
        })
        .finally(() => {
          this.loading = false
          this.updatingPartnerSearch = false
          this.updatingLocalSharing = false
          this.updatingRadius = false
        })
    },

    deleteLocalityUser () {
      if (confirm('êtes vous sûr de supprimer ce lieu ?')) {
        this.loading = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/locality_users/${this.localityUser.id}`)
          .then(() => {
            this.reloadLocalities()
          })
          .finally(() => {
            this.loading = false
          })
      }
    },

    deactivateLocalityUser () {
      this.loading = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/locality_users/${this.localityUser.id}/deactivate`)
        .then(() => {
          this.reloadLocality()
        })
    },

    activateLocalityUser () {
      this.loading = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/locality_users/${this.localityUser.id}/activate`)
        .then(() => {
          this.reloadLocality()
        })
    },

    saveLocalityUserDescription () {
      this.loading = true
      this.dialog = false
      new OblykApi(this.$axios, this.$auth)
        .put(`/locality_users/${this.data.id}`, { locality_user: this.data })
        .then(() => {
          this.reloadLocality()
        })
    },

    deleteDescription () {
      this.loading = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/locality_users/${this.data.id}`, {
          locality_user: {
            id: this.data.id,
            description: null
          }
        })
        .then(() => {
          this.reloadLocality()
        })
    },

    updatePartnerSearch () {
      this.updatingPartnerSearch = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/locality_users/${this.data.id}`, {
          locality_user: {
            id: this.data.id,
            partner_search: this.data.partner_search
          }
        })
        .then(() => {
          this.reloadLocality()
        })
    },

    updateLocalSharing () {
      this.updatingLocalSharing = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/locality_users/${this.data.id}`, {
          locality_user: {
            id: this.data.id,
            local_sharing: this.data.local_sharing
          }
        })
        .then(() => {
          this.reloadLocality()
        })
    },

    updateRadius () {
      this.updatingRadius = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/locality_users/${this.data.id}`, {
          locality_user: {
            id: this.data.id,
            radius: this.data.radius
          }
        })
        .then(() => {
          this.reloadLocality()
        })
    }
  }
}
</script>
