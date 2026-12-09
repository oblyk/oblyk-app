<template>
  <v-input :prepend-icon="mdiBorderAll">
    <fieldset class="full-width custom-fieldset border rounded mt-n1 pb-2 px-2">
      <legend class="v-label custom-fieldset-label">
        Bordures des étiquettes
      </legend>
      <div>
        <!-- border style -->
        <v-chip
          title="Style des bordures"
          @click="borderStyleDialog = true"
        >
          <v-icon start>
            {{ mdiFormatLineStyle }}
          </v-icon>
          {{ $t(`models.gymLabelTemplate.border_styles.${borderStyle}`) }}
        </v-chip>
        <v-dialog
          v-model="borderStyleDialog"
          width="300"
        >
          <v-card>
            <v-card-title>
              Style des bordures
            </v-card-title>
            <div class="px-4">
              <v-select
                v-model="borderStyle"
                :items="styles"
                item-value="value"
                item-title="text"
                variant="outlined"
                hide-details
                @update:model-value="onChange"
              />
            </div>
            <v-card-actions>
              <v-btn
                class="ml-auto"
                variant="outlined"
                @click="borderStyleDialog = false"
              >
                {{ $t('actions.close') }}
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>

        <!-- Border Color -->
        <v-chip
          v-if="borderStyle !== 'none'"
          title="Couleur des bordures"
          @click="colorDialog = true"
        >
          <v-icon :color="bordeColor">
            {{ mdiFormatColorFill }}
          </v-icon>
        </v-chip>
        <v-dialog
          v-model="colorDialog"
          width="300"
        >
          <v-card>
            <v-card-title>
              Couleur des bordures
            </v-card-title>
            <div class="px-4">
              <v-color-picker
                v-model="bordeColor"
                dot-size="25"
                mode="hexa"
                swatches-max-height="200"
                @update:model-value="onChange"
              />
            </div>
            <v-card-actions>
              <v-btn
                variant="outlined"
                class="ml-auto"
                @click="colorDialog = false"
              >
                {{ $t('actions.close') }}
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>

        <!-- border width -->
        <v-chip
          v-if="borderStyle !== 'none'"
          title="Épaisseur des bordures"
          @click="borderWidthDialog = true"
        >
          <v-icon start>
            {{ mdiFormatLineWeight }}
          </v-icon>
          {{ borderWidth }}mm
        </v-chip>
        <v-dialog
          v-model="borderWidthDialog"
          width="300"
        >
          <v-card>
            <v-card-title>
              Épaisseur des bordures
            </v-card-title>
            <div class="px-4">
              <v-text-field
                v-model="borderWidth"
                type="number"
                suffix="mm"
                step="0.1"
                variant="outlined"
                hide-details
                @update:model-value="onChange"
              />
            </div>
            <v-card-actions>
              <v-btn
                class="ml-auto"
                variant="outlined"
                @click="borderWidthDialog = false"
              >
                {{ $t('actions.close') }}
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>

        <!-- border Radius -->
        <v-chip
          v-if="borderStyle !== 'none'"
          title="Arrondi des bordures"
          @click="borderRadiusDialog = true"
        >
          <v-icon start>
            {{ mdiSquareRoundedOutline }}
          </v-icon>
          {{ borderRadius }}mm
        </v-chip>
        <v-dialog
          v-model="borderRadiusDialog"
          width="300"
        >
          <v-card>
            <v-card-title>
              Arrondi des bordures
            </v-card-title>
            <div class="px-4">
              <v-text-field
                v-model="borderRadius"
                type="number"
                suffix="mm"
                variant="outlined"
                hide-details
                @update:model-value="onChange"
              />
            </div>
            <v-card-actions>
              <v-btn
                class="ml-auto"
                variant="outlined"
                @click="borderRadiusDialog = false"
              >
                {{ $t('actions.close') }}
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </div>
    </fieldset>
  </v-input>
</template>
<script>
import {
  mdiBorderAll,
  mdiFormatColorFill,
  mdiFormatLineWeight,
  mdiFormatLineStyle,
  mdiSquareRoundedOutline
} from '@mdi/js'

export default {
  name: 'BorderInput',
  props: {
    modelValue: {
      type: Object,
      required: true
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiBorderAll,
      mdiFormatColorFill,
      mdiFormatLineWeight,
      mdiFormatLineStyle,
      mdiSquareRoundedOutline
    }
  },

  data () {
    return {
      colorDialog: false,
      borderWidthDialog: false,
      borderStyleDialog: false,
      borderRadiusDialog: false,
      bordeColor: this.modelValue['border-color'] || '#000000',
      borderWidth: this.modelValue['border-width'].replace('mm', '') || 0.3,
      borderStyle: this.modelValue['border-style'] || 'solid',
      borderRadius: this.modelValue['border-radius'].replace('mm', '') || 3,
      styles: [
        { value: 'none', text: this.$t('models.gymLabelTemplate.border_styles.none') },
        { value: 'solid', text: this.$t('models.gymLabelTemplate.border_styles.solid') },
        { value: 'dashed', text: this.$t('models.gymLabelTemplate.border_styles.dashed') }
      ]
    }
  },

  methods: {
    onChange () {
      this.$emit('update:modelValue', {
        'border-color': this.bordeColor,
        'border-width': `${this.borderWidth}mm`,
        'border-style': this.borderStyle,
        'border-radius': `${this.borderRadius}mm`
      })
    }
  }
}
</script>
