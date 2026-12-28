<template>
  <div>
    <page-header
      :title="$t('actions.editName', { name: sprayWall?.title || '…' })"
      :back-to="sprayWall?.admin_app_path"
    />
    <v-container>
      <div v-if="!gym || !sprayWall">
        Chargement ...
      </div>
      <div v-else>
        <spray-wall-form
          :spray-wall="sprayWall"
          :gym="gym"
          submit-methode="put"
          style="max-width: 600px"
          class="mx-auto"
        />
      </div>
    </v-container>
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import OblykApi from '~/services/oblyk-api/OblykApi'
import PageHeader from '~/components/layouts/PageHeader'
import SprayWallForm from '~/components/sprayWalls/forms/SprayWallForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, SprayWallForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  data () {
    return {
      sprayWall: null
    }
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.sprayWalls.sprayWall.edit.title', { name: this.sprayWall?.title })
    }
  },

  mounted () {
    this.getSprayWall()
  },

  methods: {
    getSprayWall () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/spray_walls/${this.$route.params.sprayWallId}`)
        .then((resp) => {
          this.sprayWall = resp.data
        })
    }
  }
}
</script>
