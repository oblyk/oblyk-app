<template>
  <div>
    <h4 class="mb-2 mt-6 mt-md-0">
      <v-icon start color="primary">
        {{ mdiMap }}
      </v-icon>
      {{ $t('components.user.climbersMap') }}
    </h4>
    <v-sheet class="pa-4 mb-2" rounded>
      <v-chip
        v-for="(climbingType, climbingTypeIndex) in user.climbing_types"
        :key="`climbing-type-${climbingTypeIndex}`"
        class="mr-1"
        size="small"
      >
        <v-icon
          start
          size="small"
          :color="climbingTypeColors[climbingType]"
        >
          {{ mdiCircle }}
        </v-icon>
        {{ $t(`models.climbs.${climbingType}`) }}
      </v-chip>
      <span v-html="level" />
    </v-sheet>
    <v-card
      v-for="(userLocality, userLocalityIndex) in localities"
      :key="`user-locality-index-${userLocalityIndex}`"
      class="mb-2"
    >
      <v-card-title class="pb-2">
        {{ userLocality.locality.name }}
      </v-card-title>
      <v-card-subtitle class="pb-2">
        {{ userLocality.locality.region }}, {{ userLocality.locality.country }}
      </v-card-subtitle>
      <v-card-text>
        <div class="html-content" v-html="userLocality.description" />
      </v-card-text>
    </v-card>

    <div class="text-right">
      <v-btn
        variant="outlined"
        to="/maps/climbers"
      >
        <v-icon start>
          {{ mdiMap }}
        </v-icon>
        {{ $t('components.layout.appDrawer.find.climbers.map') }}
      </v-btn>
    </div>
  </div>
</template>

<script>
import { mdiMap, mdiCircle } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ClimbingTypeMixin } from '~/mixins/ClimbingTypeMixin'
import { GradeMixin } from '~/mixins/GradeMixin'

export default {
  name: 'ClimberLocalities',
  mixins: [ClimbingTypeMixin, GradeMixin],
  props: {
    user: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiMap,
      mdiCircle
    }
  },

  data () {
    return {
      loadingLocalities: true,
      localities: []
    }
  },

  computed: {
    level () {
      return `
      ${this.$t('common.from').toLowerCase()}
      ${this.gradeToHtml(this.user.grade_min, this.gradeValueToText(this.user.grade_min) || '1a')}
      ${this.$t('common.to').toLowerCase()}
      ${this.gradeToHtml(this.user.grade_max, this.gradeValueToText(this.user.grade_max) || '∞')}
      `
    }
  },

  mounted () {
    this.getUserLocalities()
  },

  methods: {
    getUserLocalities () {
      this.loadingLocalities = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/users/${this.user.slug_name}/localities`)
        .then((resp) => {
          for (const locality of resp.data) {
            this.localities.push(locality)
          }
        })
        .finally(() => {
          this.loadingLocalities = false
        })
    }
  }
}
</script>
