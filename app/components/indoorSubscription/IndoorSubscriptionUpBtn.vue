<template>
  <v-dialog
    v-model="modal"
    width="500"
  >
    <template #activator="{ props }">
      <v-btn
        color="deep-purple-accent-4"
        icon
        variant="text"
        :size="small ? 'small' : undefined"
        v-bind="props"
      >
        <v-icon>
          {{ mdiArrowUpBoldHexagonOutline }}
        </v-icon>
      </v-btn>
    </template>

    <v-card>
      <v-card-title>
        <v-icon
          color="deep-purple-accent-4"
          start
        >
          {{ mdiArrowUpBoldHexagonOutline }}
        </v-icon>
        Passez au niveau supérieur !
      </v-card-title>
      <v-card-text>
        <p class="mb-4">
          Pour utiliser cette fonctionnalité vous avez besoin de la <strong>version complète</strong> d'Oblyk Indoor.
        </p>
        <p class="mb-1">
          En plus des fonctionnalités gratuites, accédez à :
        </p>
        <indoor-subscription-benefits />
      </v-card-text>
      <v-card-actions>
        <v-btn
          variant="text"
          class="ml-auto"
          color="deep-purple-accent-4"
          :to="`${gym.app_paths.admin}/indoor-subscriptions`"
        >
          M'Abonner !
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mdiArrowUpBoldHexagonOutline } from '@mdi/js'
import IndoorSubscriptionBenefits from '~/components/indoorSubscription/IndoorSubscriptionBenefits.vue'

export default {
  name: 'IndoorSubscriptionUpBtn',
  components: { IndoorSubscriptionBenefits },
  props: {
    gym: {
      type: Object,
      required: true
    },
    small: {
      type: Boolean,
      default: true
    }
  },

  setup () {
    return {
      mdiArrowUpBoldHexagonOutline
    }
  },

  data () {
    return {
      modal: false
    }
  }
}
</script>
