<template>
  <v-form @submit.prevent="submit()">
    <v-row>
      <v-col>
        <v-text-field
          v-model="data.name"
          variant="outlined"
          required
          :label="$t('models.article.name')"
        />
      </v-col>
      <v-col>
        <v-text-field
          v-model="data.author_id"
          variant="outlined"
          required
          :label="$t('models.article.author_id')"
        />
      </v-col>
    </v-row>

    <v-textarea
      v-model="data.description"
      variant="outlined"
      :label="$t('models.article.description')"
    />

    <v-textarea
      v-model="data.body"
      variant="outlined"
      :rows="11"
      :label="$t('models.article.body')"
    />

    <!-- Helpers -->
    <div class="mb-5">
      <p class="font-weight-bold mb-4">
        {{ $t('components.article.helpers.title') }}
      </p>
      <v-row>
        <v-col cols="6" md="4" lg="3">
          <v-text-field
            :label="$t('components.article.helpers.textCenter')"
            density="compact"
            model-value="text-center"
            variant="outlined"
          />
        </v-col>
        <v-col cols="6" md="4" lg="3">
          <v-text-field
            :label="$t('components.article.helpers.textDisabled')"
            density="compact"
            model-value="text-disabled"
            variant="outlined"
          />
        </v-col>
      </v-row>
    </div>

    <close-form />
    <submit-form
      :overlay="submitOverlay"
      :submit-local-key="submitText()"
    />
  </v-form>
</template>

<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import CloseForm from '@/components/forms/CloseForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'ArticleForm',
  components: { CloseForm, SubmitForm },
  mixins: [FormHelpers],
  props: {
    article: {
      type: Object,
      default: null
    }
  },

  data () {
    return {
      redirectTo: null,
      data: {
        id: this.article?.id,
        name: this.article?.name,
        author_id: this.article?.author_id,
        description: this.article?.description,
        body: this.article?.body
      }
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = this.isEditingForm()
        ? new OblykApi(this.$axios, this.$auth).put(`/articles/${this.data.id}`, { article: this.data })
        : new OblykApi(this.$axios, this.$auth).post('/articles', { article: this.data })

      promise
        .then((resp) => {
          if (this.isEditingForm()) {
            this.$bus.emit('alertSimpleSuccess', this.$t('components.article.articleUpdate'))
          } else {
            this.$router.push(resp.data.app_path)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'article')
        })
        .finally(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
