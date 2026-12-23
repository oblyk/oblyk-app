<template>
  <v-sheet class="rounded">
    <v-list-item prepend-gap="10" :lines="application.status ? 'three' : 'two'">
      <template #prepend>
        <v-img
          width="40"
          height="40"
          src="/images/my-compet.png"
          alt="Logo my compet"
        />
      </template>
      <v-list-item-title>
        FFME MyCompet
      </v-list-item-title>
      <v-list-item-subtitle class="d-block text-wrap">
        {{ $t('models.userApplication.ffmeMyCompet.ffme_licence_number') }} : {{ application.ffme_licence_number }}
      </v-list-item-subtitle>
      <v-list-item-subtitle v-if="application.status">
        <v-icon
          size="small"
          class="vertical-align-text-bottom"
          :color="statusIcon[application.status].color"
        >
          {{ statusIcon[application.status].icon }}
        </v-icon>
        {{ $t('models.userApplication.status') }} :
        {{ $t(`models.userApplication.ffmeMyCompet.status.${application.status}`) }}
      </v-list-item-subtitle>
      <template #append>
        <v-list-item-action>
          <v-menu>
            <template #activator="{ props }">
              <v-btn
                class="vertical-align-sub"
                size="small"
                icon
                variant="text"
                :loading="loading"
                v-bind="props"
              >
                <v-icon>
                  {{ mdiDotsVertical }}
                </v-icon>
              </v-btn>
            </template>
            <v-list>
              <v-list-item @click="deleteApplication()">
                <template #prepend>
                  <v-icon>
                    {{ mdiTrashCan }}
                  </v-icon>
                </template>
                  <v-list-item-title class="text-red">
                    Supprimer l'association
                  </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </v-list-item-action>
      </template>
    </v-list-item>
  </v-sheet>
</template>

<script>
import {
  mdiDotsVertical,
  mdiTrashCan,
  mdiCheckCircleOutline,
  mdiTimerSand,
  mdiAlertOctagon
} from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
export default {
  name: 'ApplicationMyCompet',
  props: {
    application: {
      type: Object,
      required: true
    },
    getApplicationCallback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiDotsVertical,
      mdiTrashCan
    }
  },

  data () {
    return {
      loading: false,
      statusIcon: {
        OK: { icon: mdiCheckCircleOutline, color: 'green' },
        ATTENTE_LICENCE: { icon: mdiTimerSand, color: 'amber' },
        ATTENTE_LICENCE2: { icon: mdiTimerSand, color: 'amber' },
        ATTENTE_CONFIRMATION: { icon: mdiTimerSand, color: 'amber' },
        CONFLIT: { icon: mdiAlertOctagon, color: 'red' },
        BLACKLIST: { icon: mdiAlertOctagon, color: 'red' }
      }
    }
  },

  methods: {
    deleteApplication () {
      if (confirm('Êtes-vous sûr de supprimer cette association ?')) {
        this.loading = false
        new OblykApi(this.$axios, this.$auth)
          .delete(`/current_users/user_applications/${this.application.id}`)
          .then(() => {
            this.getApplicationCallback()
          })
      }
    }
  }
}
</script>
