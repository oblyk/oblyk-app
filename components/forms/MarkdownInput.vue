<template>
  <div class="pb-3">
    <v-textarea
      v-model="body"
      outlined
      :rules="counter !== null ? rules : []"
      :label="label"
      :hide-details="!counter"
      :placeholder="placeholder"
      :auto-grow="autoGrow"
      :rows="rows"
      :autofocus="autofocus"
      :disabled="disabled"
      :counter="counter"
      @focus="showTips = true"
      @blur="onBlur"
      @input="onChange"
    />
    <v-dialog
      v-model="markdownModal"
      width="600"
    >
      <template #activator="{ on, attrs }">
        <small
          v-if="!hideDetail"
          class="markdown-tips"
          :class="tipsClass"
          v-bind="attrs"
          v-on="on"
          v-html="$t('components.markdown.tips')"
        />
      </template>
      <v-card>
        <v-card-title class="headline">
          {{ $t('components.markdown.modalTitle') }}
        </v-card-title>
        <v-card-text>
          <markdown-explain />
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import MarkdownExplain from '@/components/ui/MarkdownExplain'

export default {
  name: 'MarkdownInput',
  components: { MarkdownExplain },
  model: { prop: 'modelValue', event: 'update:modelValue' },

  props: {
    modelValue: {
      type: String,
      default: null
    },
    label: {
      type: String,
      default: null
    },
    placeholder: {
      type: String,
      default: null
    },
    hideDetail: {
      type: Boolean,
      default: false
    },
    rows: {
      type: Number,
      default: 5
    },
    autoGrow: {
      type: Boolean,
      default: false
    },
    autofocus: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    blurCallback: {
      type: Function,
      default: null
    },
    persistentHint: {
      type: Boolean,
      default: false
    },
    counter: {
      type: Number,
      default: null
    }
  },

  emits: ['update:modelValue'],

  data () {
    return {
      rules: [
        v => v.length <= this.counter || this.$t('errors.rules.max_characters', { count: this.counter })
      ],
      markdownModal: false,
      showTips: false,
      body: this.modelValue
    }
  },

  computed: {
    tipsClass () {
      return this.showTips || this.persistentHint ? 'tips-show' : 'tips-hide'
    }
  },

  watch: {
    modelValue () {
      this.body = this.modelValue
    }
  },

  methods: {
    onChange () {
      this.$emit('update:modelValue', this.body)
    },

    onBlur () {
      this.showTips = false
      if (this.blurCallback) {
        this.blurCallback()
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.markdown-tips {
  transition: opacity 0.3s;
}
.tips-show {
  opacity: 1;
}
.tips-hide {
  opacity: 0;
}
</style>
