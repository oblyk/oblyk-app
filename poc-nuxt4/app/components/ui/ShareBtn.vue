<!-- Port Vuetify 4 de components/ui/ShareBtn.vue -->
<template>
  <v-dialog
    v-model="shareDialog"
    width="450"
  >
    <template #activator="{ props }">
      <v-btn
        :size="small ? 'small' : undefined"
        :icon="icon ? mdiShareVariant : undefined"
        :variant="icon ? 'text' : 'outlined'"
        :prepend-icon="icon ? undefined : mdiShareVariant"
        :title="$t('actions.share')"
        v-bind="props"
      >
        <span v-if="!icon">
          {{ $t('actions.share') }}
        </span>
      </v-btn>
    </template>
    <v-card class="oblyk-share-dialog">
      <v-card-title class="text-truncate">
        {{ $t('actions.share') }} : {{ title }}
      </v-card-title>
      <v-card-text class="pb-0">
        <v-btn
          v-if="navigatorCanShare"
          variant="outlined"
          block
          size="large"
          class="mb-4"
          :prepend-icon="mdiShareVariant"
          @click="share"
        >
          {{ $t('actions.shareOn') }} ...
        </v-btn>
        <v-text-field
          v-model="copyUrl"
          variant="outlined"
          :hint="copied ? `${$t('actions.textCopied')} !` : null"
          persistent-hint
          class="copy-field"
          :append-inner-icon="copied ? mdiCheck : mdiContentCopy"
          @click:append-inner="copy"
        />
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer />
        <v-btn
          variant="text"
          @click="shareDialog = false"
        >
          {{ $t('actions.close') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mdiShareVariant, mdiContentCopy, mdiCheck } from '@mdi/js'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  name: 'ShareBtn',
  props: {
    title: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    small: {
      type: Boolean,
      default: false
    },
    icon: {
      type: Boolean,
      default: true
    }
  },

  data () {
    return {
      copyUrl: `${AppEnv.appUrl}${this.url}`,
      copied: false,
      shareDialog: false,

      mdiShareVariant,
      mdiContentCopy,
      mdiCheck
    }
  },

  computed: {
    navigatorCanShare () {
      try {
        return navigator.canShare(
          {
            title: this.title,
            url: this.copyUrl
          }
        )
      } catch (err) {
        return false
      }
    }
  },

  methods: {
    copy () {
      navigator
        .clipboard
        .writeText(this.copyUrl)
        .then(() => {
          this.copied = true
          setTimeout(() => { this.copied = false }, 3000)
        })
    },

    async share () {
      try {
        await navigator.share({
          title: this.title,
          url: this.copyUrl
        })
      } catch (err) {
      }
    }
  }
}
</script>
