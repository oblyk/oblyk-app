<template>
  <v-input>
    <fieldset class="full-width custom-fieldset border rounded mt-n1 pb-2">
      <legend class="v-label custom-fieldset-label">
        Modèle de détéction des prises
        <span v-if="!required">
          ({{ $t('common.optional') }})
        </span>
      </legend>
      <v-expansion-panels v-if="!loadingAiServices" variant="accordion">
        <v-expansion-panel>
          <v-expansion-panel-title>
            <div>
              <div class="mb-0 font-weight-medium">
                {{ selectedAiService.name }}
                <v-chip size="x-small" variant="outlined" class="px-2">
                  <v-icon
                    v-if="selectedAiService.experimental"
                    size="x-small"
                    class="mr-1"
                    color="blue"
                  >
                    {{ mdiFlask }}
                  </v-icon>
                  v{{ selectedAiService.version }}
                </v-chip>
              </div>
              <small class="text-disabled">
                {{ selectedAiService.description }}
              </small>
            </div>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <v-radio-group
              v-model="outlineHoldsAiServiceId"
              class="mt-0"
            >
              <div
                v-for="(aiService, aiServiceIndex) in aiServices"
                :key="`ai-service-${aiServiceIndex}`"
                class="d-flex align-center"
                :class="outlineHoldsAiServiceId === aiService.id ? 'border my-2 rounded py-1 pl-3 pr-2' : ''"
              >
                <v-radio
                  :value="aiService.id"
                  color="deep-purple-accent-3"
                  class="mr-auto mb-0"
                  @click="onChange"
                >
                  <template #label>
                    <div>
                      <div class="mb-0 font-weight-medium">
                        {{ aiService.name }}
                        <v-chip size="x-small" variant="outlined" class="px-2">
                          <v-icon
                            v-if="aiService.experimental"
                            size="x-small"
                            class="mr-1"
                            color="blue"
                          >
                            {{ mdiFlask }}
                          </v-icon>
                          v{{ aiService.version }}
                        </v-chip>
                      </div>
                      <small class="text-disabled">
                        {{ aiService.description }}
                      </small>
                    </div>
                  </template>
                </v-radio>
              </div>
            </v-radio-group>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
      <div
        v-if="loadingAiServices"
        class="px-2"
      >
        <v-progress-linear
          indeterminate
          color="deep-purple-accent-3"
        />
      </div>
    </fieldset>
  </v-input>
</template>

<script>
import { mdiClose, mdiFlask } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'OutlineHoldsAiServicesSelectInput',
  props: {
    modelValue: {
      type: Number,
      default: null
    },
    required: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiClose,
      mdiFlask
    }
  },

  data () {
    return {
      outlineHoldsAiServiceId: parseInt(this.modelValue),
      loadingAiServices: true,
      aiServices: []
    }
  },

  computed: {
    selectedAiService () {
      for (const aiService of this.aiServices) {
        if (aiService.id === this.outlineHoldsAiServiceId) {
          return aiService
        }
      }
      return {}
    }
  },

  watch: {
    modelValue () {
      this.outlineHoldsAiServiceId = parseInt(this.modelValue)
    }
  },

  mounted () {
    this.getAiServices()
  },

  methods: {
    getAiServices () {
      this.loadingAiServices = true
      new OblykApi(this.$axios, this.$auth)
        .get('/outline_holds_ai_services')
        .then((resp) => {
          this.aiServices = resp.data
          this.outlineHoldsAiServiceId ||= this.aiServices[0].id
          this.onChange()
        })
        .finally(() => {
          this.loadingAiServices = false
        })
    },

    onChange () {
      this.$emit('update:modelValue', this.outlineHoldsAiServiceId)
    }
  }
}
</script>
