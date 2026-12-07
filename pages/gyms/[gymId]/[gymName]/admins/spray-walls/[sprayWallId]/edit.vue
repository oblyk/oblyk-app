<template>
  <v-container>
    <v-breadcrumbs :items="breadcrumbs" />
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
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import OblykApi from '~/services/oblyk-api/OblykApi'
import SprayWallForm from '~/components/sprayWalls/forms/SprayWallForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { SprayWallForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Éditer le Spray Wall {name}'
      },
      en: {
        metaTitle: 'Edit Spray Wall {name}'
      }
    }
  },

  data () {
    return {
      sprayWall: null
    }
  },

  head () {
    return {
      title: this.$t('metaTitle', { name: this.sprayWall?.title })
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          text: this.gym?.name,
          disable: true
        },
        {
          text: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          text: this.$t('components.gymAdmin.sprayWalls'),
          to: `${this.gym?.app_paths?.admin}/spray-walls`,
          exact: true
        },
        {
          text: this.sprayWall?.title,
          to: `${this.gym?.app_paths?.admin}/spray-walls/${this.sprayWall?.id}`,
          exact: true
        },
        {
          text: this.$t('actions.edit')
        }
      ]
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
