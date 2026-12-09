<template>
  <v-chip
    v-if="ascentInLogBook || ascent"
    size="small"
    theme="dark"
    :class="withLabel ? 'pl-1 pr-2' : 'px-1'"
  >
    <v-icon
      :size="size === null ? 'small' : size"
      :color="statusColor()"
    >
      {{ statusIcon() }}
    </v-icon>
    <strong
      v-if="withLabel"
      class="pl-1"
    >
      {{ label() }}
    </strong>
  </v-chip>
</template>

<script>
import {
  mdiAutorenew,
  mdiCheckboxMarkedCircle,
  mdiCropFree,
  mdiCropSquare,
  mdiEye,
  mdiFlash,
  mdiRecordCircle
} from '@mdi/js'
import { DateHelpers } from '@/mixins/DateHelpers'
import { mapStores } from 'pinia'
import { useAscentsPusherStore } from '~/stores/ascentsPusher'

export default {
  name: 'AscentSprayWallRouteIcon',
  mixins: [DateHelpers],
  props: {
    sprayWallRoute: {
      type: Object,
      default: null
    },
    ascent: {
      type: Object,
      default: null
    },
    size: {
      type: Number,
      default: null
    },
    color: {
      type: String,
      default: 'amber-darken-1'
    },
    withLabel: {
      type: Boolean,
      default: true
    }
  },

  setup () {
    return {
      mdiCropSquare,
      mdiCheckboxMarkedCircle,
      mdiRecordCircle,
      mdiFlash,
      mdiEye,
      mdiAutorenew,
      mdiCropFree
    }
  },

  data () {
    return {
      ascentInLogBook: null,
      myAscents: this.sprayWallRoute?.my_ascents
    }
  },

  computed: {
    ...mapStores(useAscentsPusherStore),

    storeAscents () {
      if (this.sprayWallRoute) {
        return this.ascentsPusherStore.sprayWallRoutesAscents
      } else {
        return null
      }
    }
  },

  watch: {
    storeAscents: {
      handler () {
        const storeAscents = this.ascentsPusherStore.sprayWallRoutesAscents
        if (storeAscents && storeAscents[this.sprayWallRoute.id]) {
          this.myAscents = storeAscents[this.sprayWallRoute.id]
          this.findAscentInLogBook()
        }
      },
      deep: true
    }
  },

  created () {
    this.findAscentInLogBook()
  },

  methods: {
    findAscentInLogBook () {
      if (this.ascent) { return }
      if (!this.myAscents) { return }

      this.ascentInLogBook = this.myAscents.length === 0 ? null : this.myAscents[0]
    },

    ascentStatus () {
      return this.ascent?.ascent_status || this.ascentInLogBook?.ascent_status
    },

    statusIcon () {
      if (this.ascentStatus() === 'project') {
        return mdiCropSquare
      } else if (this.ascentStatus() === 'sent') {
        return mdiCheckboxMarkedCircle
      } else if (this.ascentStatus() === 'red_point') {
        return mdiRecordCircle
      } else if (this.ascentStatus() === 'flash') {
        return mdiFlash
      } else if (this.ascentStatus() === 'onsight') {
        return mdiEye
      } else if (this.ascentStatus() === 'repetition') {
        return mdiAutorenew
      } else if (this.ascentStatus() === 'tick_list') {
        return mdiCropFree
      }
    },

    statusColor () {
      if (this.ascentStatus() === 'project') {
        return null
      } else if (this.ascentStatus() === 'sent') {
        return 'green-accent-1'
      } else if (this.ascentStatus() === 'red_point') {
        return 'red-accent-1'
      } else if (this.ascentStatus() === 'flash') {
        return 'blue-accent-1'
      } else if (this.ascentStatus() === 'onsight') {
        return 'amber-accent-2'
      } else if (this.ascentStatus() === 'repetition') {
        return null
      } else if (this.ascentStatus() === 'tick_list') {
        return null
      }
    },

    label () {
      const label = [this.$t(`models.ascentStatus.${this.ascentStatus()}`)]
      return label.join(', ')
    }
  }
}
</script>
