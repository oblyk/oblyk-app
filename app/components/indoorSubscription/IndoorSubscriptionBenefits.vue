<template>
  <div class="rounded border px-3">
    <p class="my-3">
      <v-icon start color="indoor">
        {{ oblykSprayWall }}
      </v-icon>
      Créer des Spray Wall !
    </p>
    <p class="my-3">
      <v-icon start color="indoor">
        {{ mdiPrinter }}
      </v-icon>
      Imprimer les étiquettes de pied de voie en un clic !
    </p>
    <p class="my-3">
      <v-icon start color="indoor">
        {{ mdiPodium }}
      </v-icon>
      Organiser des contests et championnats facilement
    </p>
    <p class="my-3">
      <v-icon start color="indoor">
        {{ mdiChartBar }}
      </v-icon>
      Accéder à des statistiques avancées de vos ouvertures
    </p>
    <p class="my-3">
      <v-icon start color="indoor">
        {{ mdiFileRefreshOutline }}
      </v-icon>
      Planifier vos ouvertures grâce aux fiches d'ouvertures
    </p>
    <p class="my-3">
      <v-icon start color="indoor">
        {{ mdiFilm }}
      </v-icon>
      Uploader des vidéos directement depuis votre téléphone !
    </p>
    <p v-if="false" class="my-3 d-none">
      <v-icon start color="indoor">
        {{ mdiCodeTags }}
      </v-icon>
      Accéder à vos données avec nos API
    </p>
  </div>
</template>

<script>
import {
  mdiPrinter,
  mdiChartBar,
  mdiFilm,
  mdiPodium,
  mdiFileRefreshOutline,
  mdiCodeTags
} from '@mdi/js'
import { oblykSprayWall } from '~/assets/oblyk-icons'

export default {
  name: 'IndoorSubscriptionBenefits',

  setup () {
    return {
      mdiPrinter,
      mdiChartBar,
      mdiFilm,
      mdiPodium,
      mdiFileRefreshOutline,
      mdiCodeTags,
      oblykSprayWall
    }
  }
}
</script>
