<template>
  <v-form @submit.prevent="submit()">
    <v-row density="comfortable">
      <v-col
        v-if="isEditingForm()"
        cols="5"
        lg="3"
      >
        <v-text-field
          v-model="data.order"
          type="number"
          variant="outlined"
          :label="$t('models.contestCategory.order')"
        />
      </v-col>
      <v-col>
        <v-text-field
          v-model="data.name"
          variant="outlined"
          required
          :hide-details="showCategoryNameTips"
          class="required-field"
          :label="$t('models.contestCategory.name')"
        />
        <div
          v-if="showCategoryNameTips"
          class="mt-2 mb-4"
        >
          <strong>Astuce :</strong> Vous avez qu'une catégorie ? Appelez la :
          <v-chip variant="outlined" @click="data.name = 'Toutes catégories'">
            Toutes catégories
          </v-chip>
        </div>
      </v-col>
    </v-row>

    <v-alert
      v-if="showNameAlert"
      variant="tonal"
      type="error"
      class="mt-n4 mb-7"
    >
      Ne faite pas une catégorie "Homme" ou "Femme", vous aurez deux classements suivant le genre des participant·e·s.
    </v-alert>

    <v-textarea
      v-model="data.description"
      variant="outlined"
      rows="3"
      persistent-placeholder
      :placeholder="$t('models.contestCategory.descriptionPlaceholder')"
      :label="$t('models.contestCategory.description')"
    />

    <v-text-field
      v-model="data.capacity"
      type="number"
      variant="outlined"
      :label="$t('models.contestCategory.capacity')"
    />

    <contest-category-obligation-input
      v-model="data.registration_obligation"
      :label="$t('models.contestCategory.registrationObligation')"
      hide-details
    />

    <div
      v-if="data.registration_obligation === 'between_age'"
      class="mt-7"
    >
      <v-row class="mb-1">
        <v-col cols="6">
          <v-text-field
            v-model="data.min_age"
            type="number"
            variant="outlined"
            clearable
            hide-details
            :label="$t('models.contestCategory.minAge')"
          />
        </v-col>
        <v-col cols="6">
          <v-text-field
            v-model="data.max_age"
            type="number"
            variant="outlined"
            clearable
            hide-details
            :label="$t('models.contestCategory.maxAge')"
          />
        </v-col>
      </v-row>
      <p
        v-if="data.min_age || data.max_age"
        class="mb-4"
        v-html="minMaxAgeTitle"
      />
    </div>

    <v-checkbox
      v-model="data.unisex"
      hide-details
      color="indoor"
      :label="$t('models.contestCategory.unisex')"
      :description="$t('models.contestCategory.unisex_explain')"
    />

    <v-checkbox
      v-model="data.parity"
      hide-details
      color="indoor"
      :label="$t('models.contestCategory.parity')"
      :description="$t('models.contestCategory.parity_explain')"
    />

    <v-checkbox
      v-model="data.waveable"
      hide-details
      color="indoor"
      :label="$t('models.contestCategory.waveable')"
    />

    <v-checkbox
      v-model="data.auto_distribute"
      :disabled="!data.waveable"
      color="indoor"
      :label="$t('models.contestCategory.auto_distribute')"
    />

    <submit-form
      :go-back-btn="false"
      :overlay="submitOverlay"
      submit-btn-color="indoor"
      :submit-local-key="submitText()"
    />
  </v-form>
</template>
<script>
import SubmitForm from '~/components/forms/SubmitForm'
import { FormHelpers } from '~/mixins/FormHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import ContestCategoryObligationInput from '~/components/forms/ContestCategoryObligationInput.vue'

export default {
  name: 'ContestCategoryForm',
  components: {
    ContestCategoryObligationInput,
    SubmitForm
  },
  mixins: [FormHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    contest: {
      type: Object,
      required: true
    },
    contestCategory: {
      type: Object,
      default: null
    },
    showCategoryNameTips: {
      type: Boolean,
      default: false
    },
    callback: {
      type: Function,
      default: null
    }
  },

  data () {
    return {
      data: {
        id: this.contestCategory?.id,
        name: this.contestCategory?.name,
        description: this.contestCategory?.description,
        capacity: this.contestCategory?.capacity,
        unisex: this.contestCategory?.unisex,
        parity: this.contestCategory?.parity,
        auto_distribute: this.contestCategory?.auto_distribute,
        waveable: this.contestCategory?.waveable,
        registration_obligation: this.contestCategory?.registration_obligation,
        min_age: this.contestCategory?.min_age,
        max_age: this.contestCategory?.max_age,
        order: this.contestCategory?.order,
        gym_id: this.gym.id,
        contest_id: this.contest.id
      }
    }
  },

  computed: {
    minMaxAgeTitle () {
      if (!this.data.min_age && this.data.max_age) {
        return `👉 Le participant doit avoir <strong>${this.data.max_age} ans ou moins</strong> pour s'inscrire en ${this.data.name}`
      } else if (this.data.min_age && !this.data.max_age) {
        return `👉 Le participant doit avoir <strong>${this.data.min_age} ans ou plus</strong> pour s'inscrire en ${this.data.name}`
      } else {
        return `👉 Le participant doit avoir <strong>entre ${this.data.min_age} et ${this.data.max_age} ans</strong> pour s'inscrire en ${this.data.name}`
      }
    },

    showNameAlert () {
      if (!this.data.name) {
        return false
      }
      return this.data.name.toLowerCase().includes('homme') || this.data.name.toLowerCase().includes('femme')
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = (this.isEditingForm())
        ? new OblykApi(this.$axios, this.$auth).put(`/gyms/${this.data.gym_id}/contests/${this.data.contest_id}/contest_categories/${this.data.id}`, {
          contest_category: this.data
        })
        : new OblykApi(this.$axios, this.$auth).post(`/gyms/${this.data.gym_id}/contests/${this.data.contest_id}/contest_categories`, {
          contest_category: this.data
        })

      promise
        .then((resp) => {
          const contestCategory = resp.data
          if (this.callback) {
            this.callback(contestCategory)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'contestCategory')
        }).then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
