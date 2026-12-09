<template>
  <v-card class="full-height d-flex flex-column justify-space-between">
    <v-card-title>
      <v-icon start>
        {{ mdiTrophy }}
      </v-icon>
      {{ $t('components.gymAdmin.contests') }} & {{ $t('components.gymAdmin.championships') }}
      <indoor-subscription-up-btn
        v-if="gym.plan !== 'full_package'"
        :gym="gym"
      />
    </v-card-title>
    <v-card-text class="text-center pt-5 pb-7 d-flex justify-space-around">
      <div>
        <p class="big-font-size font-weight-bold mb-4">
          {{ figures.contests_count !== null ? figures.contests_count : '...' }}
        </p>
        <small>
          {{ $t('components.gymAdmin.contests') }}
        </small>
      </div>
      <div>
        <p class="big-font-size font-weight-bold mb-4">
          {{ figures.championships_count !== null ? figures.championships_count : '...' }}
        </p>
        <small>
          {{ $t('components.gymAdmin.championships') }}
        </small>
      </div>
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn
        elevation="0"
        variant="outlined"
        :to="`${gym.app_paths.admin}/championships`"
      >
        {{ $t('components.gymAdmin.championships') }}
      </v-btn>
      <v-btn
        elevation="0"
        color="primary"
        :to="`${gym.app_paths.admin}/contests`"
      >
        {{ $t('components.gymAdmin.contests') }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mdiTrophy } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import IndoorSubscriptionUpBtn from '~/components/indoorSubscription/IndoorSubscriptionUpBtn.vue'

export default {
  name: 'GymAdminContestsFigures',
  components: { IndoorSubscriptionUpBtn },
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiTrophy
    }
  },

  data () {
    return {
      figures: {}
    }
  },

  mounted () {
    this.getFigures()
  },

  methods: {
    getFigures () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/figures`, {
          figures: ['contests_count', 'championships_count']
        })
        .then((resp) => { this.figures = resp.data })
    }
  }
}
</script>
