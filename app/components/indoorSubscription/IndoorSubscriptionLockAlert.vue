<template>
  <v-alert
    v-if="gym.plan === 'free'"
    class="rounded pa-4 mb-4"
    color="deep-purple-accent-4"
    variant="tonal"
    prominent
    :icon="mdiArrowUpBoldHexagonOutline"
  >
    <v-row class="align-center">
      <v-col class="grow">
        {{ textes[feature] }}
      </v-col>
      <v-col class="shrink">
        <v-btn
          variant="text"
          color="deep-purple-accent-4"
          :to="`${gym.app_paths.admin}/indoor-subscriptions`"
        >
          {{ $t('actions.subscribeNow') }} !
        </v-btn>
      </v-col>
    </v-row>
  </v-alert>
</template>
<script>
import { mdiArrowUpBoldHexagonOutline } from '@mdi/js'

export default {
  name: 'IndoorSubscriptionLockAlert',
  props: {
    gym: {
      type: Object,
      required: true
    },
    feature: {
      type: String,
      required: true
    }
  },

  setup () {
    return {
      mdiArrowUpBoldHexagonOutline
    }
  },

  data () {
    return {
      textes: {
        sprayWall: 'Passez à la version supérieur pour débloquer les spray walls !',
        contest: 'Passez à la version supérieur pour débloquer les contests !',
        video: 'Passez à la version supérieur pour télécharger des videos depuis votre téléphones !',
        statistics: 'Passez à la version supérieur pour débloquer les statistiques !',
        championship: 'Passez à la version supérieur pour débloquer les championnats !',
        labelTemplate: "Passez à la version supérieur pour débloquer l'impression des étiquettes !",
        openingSheet: "Passez à la version supérieur pour débloquer les fiches d'ouvertures !"
      }
    }
  }
}
</script>
