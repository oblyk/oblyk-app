<template>
  <v-data-table
    :headers="headers"
    :items="items"
    :items-per-page="-1"
    density="compact"
    class="rounded border"
  >
    <template #[`item.attachments`]="{ item }">
      <contest-route-avatar :contest-route="item" />
    </template>
    <template #[`item.number`]="{ item }">
      <v-chip @click="clickCallback(item.id)">
        {{ item.number }}
      </v-chip>
    </template>
    <template #[`item.top_ratio`]="{ item }">
      <strong :style="`color: ${percentColorFunction(item.top_ratio)}`">
        {{ item.top_ratio }}%
      </strong>
    </template>
  </v-data-table>
</template>

<script>
import ContestRouteAvatar from '~/components/contests/ContestRouteAvatar'

export default {
  name: 'AttemptsToTopRoutesTable',
  components: { ContestRouteAvatar },
  props: {
    routes: {
      type: Array,
      required: true
    },
    clickCallback: {
      type: Function,
      required: true
    },
    percentColorFunction: {
      type: Function,
      required: true
    }
  },

  data () {
    return {
      headers: [
        {
          title: 'Photo',
          align: 'start',
          sortable: false,
          key: 'attachments'
        },
        {
          title: 'Numéro',
          align: 'start',
          sortable: true,
          key: 'number'
        },
        {
          title: 'Nombre de top',
          align: 'start',
          sortable: true,
          key: 'top'
        },
        {
          title: 'Nb. top / participant',
          align: 'start',
          sortable: true,
          key: 'top_ratio'
        }
      ]
    }
  },

  computed: {
    items () {
      const rows = []
      for (const route of this.routes) {
        rows.push(
          {
            attachments: route.attachments,
            id: route.id,
            number: route.number,
            top: route.top,
            top_ratio: route.top_ratio
          }
        )
      }
      return rows
    }
  }
}
</script>
