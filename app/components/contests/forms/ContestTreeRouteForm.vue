<template>
  <div>
    <p
      v-if="loadingTreeRoutes"
      class="text-center text-disabled my-4"
    >
      {{ $t('common.loading') }}
    </p>
    <div v-else>
      <v-treeview
        :items="treeRoutes"
        density="compact"
        open-on-click
      >
        <template #prepend="{ item, open }">
          <v-icon v-if="item.type !== 'GymRoute'">
            {{ open ? mdiFolderOpen : mdiFolder }}
          </v-icon>
        </template>
        <template #label="{ item }">
          <gym-route-simple-item
            v-if="item.route"
            :gym-route="item.route"
            :callback="callback"
            class="mb-1"
          />
          <div v-else>
            {{ item.name }}
          </div>
        </template>
      </v-treeview>
    </div>
  </div>
</template>

<script>
import { mdiFolder, mdiFolderOpen } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GymRouteSimpleItem from '~/components/gymRoutes/GymRouteItem'

export default {
  name: 'ContestTreeRouteForm',
  components: { GymRouteSimpleItem },
  props: {
    contest: {
      type: Object,
      required: true
    },
    callback: {
      type: Function,
      required: true
    }
  },

  setup () {
    return {
      mdiFolder,
      mdiFolderOpen
    }
  },

  data () {
    return {
      loadingTreeRoutes: true,
      treeRoutes: []
    }
  },

  mounted () {
    this.getTreeRoutes()
  },

  methods: {
    getTreeRoutes () {
      this.loadingTreeRoutes = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/tree_routes`)
        .then((resp) => {
          this.treeRoutes = resp.data
        })
        .finally(() => {
          this.loadingTreeRoutes = false
        })
    }
  }
}
</script>
