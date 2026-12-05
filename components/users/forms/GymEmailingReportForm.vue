<template>
  <div>
    <p>
      <u>
        {{ $t('components.user.updateEmailReport') }}
      </u>
    </p>
    <p
      v-if="loadingGymAdministrators"
      class="text--disabled text-center"
    >
      {{ $t('common.loading') }}
    </p>
    <div v-else>
      <div
        v-for="(gymAdministrator, gymAdministratorIndex) in gymAdministrators"
        :key="`gym-index-${gymAdministratorIndex}`"
      >
        <v-checkbox
          v-model="gymAdministrator.email_report"
          :label="gymAdministrator.gym.name"
          hide-details
          color="#31994e"
          :disabled="updateAdministrator.includes(gymAdministrator.id)"
          @change="switchGymAdministrator(gymAdministrator.id)"
        />
      </div>
    </div>
  </div>
</template>
<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import GymAdministrator from '~/models/GymAdministrator'

export default {
  name: 'GymEmailingReportForm',
  props: {
    user: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      loadingGymAdministrators: true,
      gymAdministrators: [],
      updateAdministrator: []
    }
  },

  mounted () {
    if (this.user.administered_gyms.length > 0) {
      this.getGymAdministrators()
    }
  },

  methods: {
    getGymAdministrators () {
      this.gymAdministrators = []
      this.loadingGymAdministrators = true
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/gym_administrators')
        .then((resp) => {
          for (const gymAdministrator of resp.data) {
            this.gymAdministrators.push(new GymAdministrator({ attributes: gymAdministrator }))
          }
        })
        .finally(() => {
          this.loadingGymAdministrators = false
        })
    },

    switchGymAdministrator (id) {
      this.updateAdministrator.push(id)
      new OblykApi(this.$axios, this.$auth)
        .put('/current_users/switch_email_report', {
          gym_administrator: {
            id
          }
        })
        .finally(() => {
          const index = this.updateAdministrator.indexOf(id)
          if (index !== -1) {
            this.updateAdministrator.splice(index, 1)
          }
        })
    }
  }
}
</script>
