<template>
  <div
    v-click-outside="closeInfo"
    class="light-box-photo-info"
  >
    <div v-show="!info">
      <v-btn
        icon
        variant="text"
        @click="info = true"
      >
        <v-icon>{{ mdiInformation }}</v-icon>
      </v-btn>
    </div>
    <v-card v-show="info" theme="dark">
      <v-tabs
        v-model="tab"
        height="35"
      >
        <v-tab>
          <v-icon size="small">
            {{ mdiInformation }}
          </v-icon>
        </v-tab>
        <v-tab>
          <v-icon size="small">
            {{ mdiMap }}
          </v-icon>
        </v-tab>
      </v-tabs>

      <v-tabs-window v-model="tab" theme="dark">
        <v-tabs-window-item>
          <photo-description
            :photo="photo"
            :illustrable-object="photo.illustrable"
          />
        </v-tabs-window-item>
        <v-tabs-window-item>
          <client-only>
            <photo-map :photo="photo" />
          </client-only>
        </v-tabs-window-item>
      </v-tabs-window>
    </v-card>
  </div>
</template>

<script>
import { mdiInformation, mdiMap } from '@mdi/js'
import PhotoDescription from '@/components/photos/PhotoDescription'
const PhotoMap = defineAsyncComponent(() => import('@/components/photos/PhotoMap'))

export default {
  name: 'PhotoCardInfo',
  components: { PhotoMap, PhotoDescription },

  props: {
    photo: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiInformation,
      mdiMap
    }
  },

  data () {
    return {
      info: false,
      tab: null
    }
  },

  methods: {
    closeInfo () {
      this.info = false
    }
  }
}
</script>
