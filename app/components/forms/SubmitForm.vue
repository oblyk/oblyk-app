<template>
  <div class="submit-form-area d-flex align-center">
    <overlay-form
      :rounded="roundedOverlay"
      :overlay="overlay"
      :progressable="progressable"
      :progress-value="progressValue"
    />

    <v-btn
      v-if="goBackBtn"
      icon
      variant="text"
      @click="goBackClick"
    >
      <v-icon>{{ mdiArrowLeft }}</v-icon>
    </v-btn>
    <v-spacer />
    <slot />
    <v-btn
      elevation="0"
      :color="submitBtnColor"
      :tabindex="tabindex"
      :theme="submitBtnDark ? 'dark' : undefined"
      type="submit"
    >
      {{ $t(submitLocalKey) }}
    </v-btn>
  </div>
</template>

<script>
import { mdiArrowLeft } from '@mdi/js'
import OverlayForm from '@/components/forms/OverlayForm'

export default {
  name: 'SubmitForm',
  components: { OverlayForm },
  props: {
    overlay: Boolean,
    submitLocalKey: {
      type: String,
      required: false,
      default: 'actions.submit'
    },
    submitBtnColor: {
      type: String,
      required: false,
      default: 'primary'
    },
    submitBtnDark: {
      type: Boolean,
      default: false
    },
    tabindex: {
      type: Number,
      default: null
    },
    goBackBtn: {
      type: Boolean,
      default: true
    },
    goBackCallback: {
      type: Function,
      default: null
    },
    progressable: {
      type: Boolean,
      default: false
    },
    progressValue: {
      type: Number,
      default: null
    },
    roundedOverlay: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return {
      mdiArrowLeft
    }
  },

  methods: {
    goBackClick () {
      if (this.goBackCallback) {
        this.goBackCallback()
      } else {
        this.$backStack.goBack()
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.submit-form-area {
  min-height: 2.5em;
}
</style>
