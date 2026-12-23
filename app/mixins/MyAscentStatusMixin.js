import {
  mdiAutorenew,
  mdiCheckboxMarkedCircle,
  mdiCropFree,
  mdiCropSquare,
  mdiEye,
  mdiFlash,
  mdiRecordCircle
} from '@mdi/js'
import { mapStores } from 'pinia'
import { oblykRopingStatusLeadClimb, oblykRopingStatusTopRope } from '~/assets/oblyk-icons'
import { useAscentsPusherStore } from '~/stores/ascentsPusher'

const MDMyAscentStatusAttributes = {
  project: { value: 'project', icon: mdiCropSquare, colors: [244, 143, 177] },
  sent: { value: 'sent', icon: mdiCropSquare, colors: [255, 138, 128] },
  red_point: { value: 'red_point', icon: mdiRecordCircle, colors: [255, 138, 128] },
  flash: { value: 'flash', icon: mdiFlash, colors: [130, 170, 255] },
  onsight: { value: 'onsight', icon: mdiEye, colors: [255, 215, 64] },
  repetition: { value: 'repetition', icon: mdiAutorenew, colors: [150, 150, 150] },
  tick_list: { value: 'tick_list', icon: mdiCropFree, colors: null }
}
const MDMyAscentRopingStatusAttributes = {
  lead_climb: { value: 'lead_climb', icon: oblykRopingStatusLeadClimb },
  top_rope: { value: 'top_rope', icon: oblykRopingStatusTopRope }
}

export const MyAscentStatusMixin = {
  data () {
    return {
      MD_myAscentStatus: null,
      MD_myAscentRopingStatus: null,
      MD_myAscentRepetitionCount: 0,

      mdiCropSquare,
      mdiCheckboxMarkedCircle,
      mdiRecordCircle,
      mdiFlash,
      mdiEye,
      mdiAutorenew,
      mdiCropFree
    }
  },

  computed: {
    ...mapStores(useAscentsPusherStore),

    MC_route () {
      return this.gymRoute || this.sprayWallRoute || null
    },

    MD_myAscents () {
      if (!this.MC_route) { return null }

      const storeAscents = this.MC_storeAscents
      return storeAscents?.[this.MC_route.id] ?? this.MC_route.my_ascents
    },

    MD_ascentsStore () {
      if (this.gymRoute) {
        return 'gymRoutesAscents'
      } else if (this.sprayWallRoute) {
        return 'sprayWallRoutesAscents'
      } else {
        return null
      }
    },

    MC_storeAscents () {
      if (this.gymRoute || this.sprayWallRoute) {
        return this.ascentsPusherStore[this.MD_ascentsStore]
      } else {
        return null
      }
    }
  },

  watch: {
    MD_myAscents: {
      handler () {
        this.MM_setAscentAttributes()
      },
      deep: true
    }
  },

  mounted () {
    this.MM_setAscentAttributes()
  },

  methods: {
    MM_setAscentAttributes () {
      if (this.MD_myAscents && this.MD_myAscents.length > 0) {
        const ascent = this.MD_myAscents[0]

        // Set ascent status
        this.MD_myAscentStatus = MDMyAscentStatusAttributes[ascent.ascent_status]

        // Set roping status
        if (ascent.roping_status !== null && ascent.ascent_status !== 'project') {
          this.MD_myAscentRopingStatus = MDMyAscentRopingStatusAttributes[ascent.roping_status]
        } else {
          this.MD_myAscentRopingStatus = null
        }

        // Set repetition Count
        this.MD_myAscentRepetitionCount = 0
        for (const ascent of this.MD_myAscents) {
          if (ascent.ascent_status === 'repetition') {
            this.MD_myAscentRepetitionCount += 1
          }
        }
      } else {
        this.MD_myAscentStatus = null
        this.MD_myAscentRopingStatus = null
        this.MD_myAscentRepetitionCount = 0
      }
    },

    MM_myAscentColorBuilder (alpha = 1) {
      if (this.MD_myAscentStatus.colors === null) {
        return 'rgba(0,0,0,0)'
      }

      return `rgba(${this.MD_myAscentStatus.colors.join(',')}, ${alpha})`
    }
  }
}
