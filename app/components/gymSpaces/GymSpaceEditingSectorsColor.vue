<template>
  <div class="pa-4">
    <p class="font-weight-bold mb-4">
      <v-icon start>
        {{ mdiFormatColorFill }}
      </v-icon>
      {{ $t('models.gymSpace.sectors_color') }}
    </p>
    <p class="mb-4">
      {{ $t('components.gymSpace.colorExplain') }}
    </p>
    <v-row
      class="mb-4 mt-2 justify-space-around align-center"
    >
      <v-color-picker
        v-model="color"
        dot-size="25"
        show-swatches
        swatches-max-height="200"
        mode="rgba"
        width="395"
        class="border"
        @update:model-value="setTestColor"
      />
    </v-row>
    <div class="text-right">
      <v-btn
        variant="text"
        @click="cancel()"
      >
        {{ $t('actions.cancel') }}
      </v-btn>
      <v-btn
        elevation="0"
        class="ml-2"
        color="primary"
        :loading="updatingColor"
        @click="valid()"
      >
        {{ $t('actions.valid') }}
      </v-btn>
    </div>
  </div>
</template>

<script>
import { mdiFormatColorFill } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
const defaultColor = 'rgb(0,0,0)'

export default {
  name: 'GymSpaceEditingSectorsColor',

  props: {
    gymSpace: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiFormatColorFill
    }
  },

  data () {
    return {
      updatingColor: false,
      type: 'rgba',
      rgba: {
        r: parseInt((this.gymSpace.sectors_color || defaultColor).replace(/[rgba()]/g, '').split(',')[0].trim()),
        g: parseInt((this.gymSpace.sectors_color || defaultColor).replace(/[rgba()]/g, '').split(',')[1].trim()),
        b: parseInt((this.gymSpace.sectors_color || defaultColor).replace(/[rgba()]/g, '').split(',')[2].trim()),
        a: 1
      }
    }
  },

  computed: {
    color: {
      get () {
        return this[this.type]
      },
      set (v) {
        this[this.type] = v
      }
    },
    newColor () {
      return `rgb(${this.rgba.r},${this.rgba.g},${this.rgba.b})`
    }
  },

  methods: {
    cancel () {
      this.$bus.emit('setTestColour', this.gymSpace.sectors_color || defaultColor)
      this.$bus.emit('showEditingSectorColor', false)
    },

    valid () {
      if (this.newColor !== (this.gymSpace.sectors_color || defaultColor)) {
        this.updatingColor = true
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}`, {
            gym_space: {
              id: this.gymSpace.id,
              gym_id: this.gymSpace.gym.id,
              sectors_color: this.newColor
            }
          })
          .then((resp) => {
            this.$bus.emit('ReFetchGymSpace', resp.data)
          })
          .finally(() => {
            this.updatingColor = false
            this.$bus.emit('showEditingSectorColor', false)
          })
      } else {
        this.$bus.emit('showEditingSectorColor', false)
      }
    },

    setTestColor () {
      this.$bus.emit('setTestColour', this.newColor)
    }
  }
}
</script>
