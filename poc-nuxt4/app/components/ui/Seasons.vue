<!-- Port Vuetify 4 de components/ui/Seasons.vue -->
<template>
  <div
    class="d-inline"
    :title="title"
  >
    <!-- spring -->
    <v-icon
      v-if="seasons.includes('spring')"
      color="#8bc34a"
      :icon="mdiLeaf"
    />
    <v-icon v-if="!seasons.includes('spring')" :icon="mdiLeafOff" />

    <!-- Summer -->
    <v-icon
      v-if="seasons.includes('summer')"
      color="#fdd835"
      :icon="mdiWeatherSunny"
    />
    <v-icon v-if="!seasons.includes('summer')" :icon="mdiWeatherSunnyOff" />

    <!-- Autumn -->
    <v-icon
      v-if="seasons.includes('autumn')"
      color="#b71c1c"
      :icon="mdiLeafMaple"
    />
    <v-icon v-if="!seasons.includes('autumn')" :icon="mdiLeafMapleOff" />

    <!-- Winter -->
    <v-icon
      v-if="seasons.includes('winter')"
      color="#90caf9"
      :icon="mdiSnowflake"
    />
    <v-icon v-if="!seasons.includes('winter')" :icon="mdiSnowflakeOff" />
  </div>
</template>

<script>
import {
  mdiWeatherSunny,
  mdiWeatherSunnyOff,
  mdiLeafMaple,
  mdiLeafMapleOff,
  mdiLeaf,
  mdiLeafOff,
  mdiSnowflake,
  mdiSnowflakeOff
} from '@mdi/js'

export default {
  name: 'Seasons',

  props: {
    seasons: {
      type: Array,
      required: true
    }
  },

  data () {
    return {
      mdiWeatherSunny,
      mdiWeatherSunnyOff,

      mdiLeafMaple,
      mdiLeafMapleOff,

      mdiLeaf,
      mdiLeafOff,

      mdiSnowflake,
      mdiSnowflakeOff
    }
  },

  computed: {
    title () {
      const titles = []
      for (const season of this.seasons) {
        titles.push(this.$t(`models.crag.${season}`))
      }
      return titles.join(', ')
    }
  }
}
</script>
