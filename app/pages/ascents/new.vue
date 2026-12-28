<template>
  <div>
    <page-header
      :title="$t('actions.addAAscents')"
    />
    <v-container>
      <v-row class="mt-7">
        <v-col cols="6" md="3" offset-md="3">
          <v-card to="/ascents/outdoor/new">
            <v-card-text class="text-center">
              <v-icon size="x-large">
                {{ mdiTerrain }}
              </v-icon>
              <p class="mt-2 font-weight-bold">
                Outdoor
              </p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="6" md="3">
          <v-card to="/ascents/indoor/new">
            <v-card-text class="text-center">
              <v-icon size="x-large">
                {{ mdiOfficeBuildingMarkerOutline }}
              </v-icon>
              <p class="mt-2 font-weight-bold">
                Indoor
              </p>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { mdiOfficeBuildingMarkerOutline, mdiTerrain } from '@mdi/js'
import PageHeader from '~/components/layouts/PageHeader'

export default {
  components: { PageHeader },

  setup () {
    return {
      mdiTerrain,
      mdiOfficeBuildingMarkerOutline
    }
  }
}
</script>
