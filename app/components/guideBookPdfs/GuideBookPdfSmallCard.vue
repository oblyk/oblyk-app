<template>
  <div>
    <v-card flat>
      <v-list-item lines="three">
        <template #prepend>
          <v-avatar rounded="0" size="70">
            <v-img
              src="/svg/pdf-guide-book-default.svg"
              max-width="70px"
              max-height="70px"
            />
          </v-avatar>
        </template>
          <v-list-item-title class="font-weight-bold mt-n1">
            <span class="vertical-align-middle">
              {{ guideBookPdf.name }}
              <client-only>
                <div
                  v-if="$auth.loggedIn && ($auth.user.uuid === guideBookPdf.creator.uuid || $auth.user.super_admin)"
                  class="d-inline-block"
                >
                  <v-btn
                    icon
                    variant="text"
                    :to="`/guide-book-pdfs/${guideBookPdf.id}/edit?redirect_to=${$route.fullPath}`"
                  >
                    <v-icon size="small">{{ mdiPencil }}</v-icon>
                  </v-btn>
                  <v-btn
                    icon
                    variant="text"
                    :loading="loadingDelete"
                    @click="deleteGuideBookPdf()"
                  >
                    <v-icon size="small">{{ mdiTrashCan }}</v-icon>
                  </v-btn>
                </div>
              </client-only>
            </span>
          </v-list-item-title>
          <v-list-item-subtitle class="mb-3 mt-n1">
            <a
              class="text-decoration-none"
              style="color: #e53935"
              :href="guideBookPdf.pdf_file"
            >
              <v-icon start size="small" class="mb-1" color="red-darken-1">
                {{ mdiFilePdfBox }}
              </v-icon>
              {{ $t('models.guideBookPdf.pdf_file') }}
            </a> |
            <span class="span-comma">
              <span v-if="guideBookPdf.author">{{ guideBookPdf.author }}</span>
              <span v-if="guideBookPdf.editor">{{ guideBookPdf.editor }}</span>
              <span v-if="guideBookPdf.publication_year">{{ guideBookPdf.publication_year }}</span>
            </span>
          </v-list-item-subtitle>
          <v-list-item-subtitle class="mt-n3 mb-4">
            {{ guideBookPdf.description }}
          </v-list-item-subtitle>
      </v-list-item>
    </v-card>
  </div>
</template>

<script>
import { mdiPencil, mdiFilePdfBox, mdiTrashCan } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GuideBookPdfSmallCard',
  props: {
    guideBookPdf: {
      type: Object,
      required: true
    },
    deleteCallback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiPencil,
      mdiFilePdfBox,
      mdiTrashCan
    }
  },

  data () {
    return {
      loadingDelete: false
    }
  },

  methods: {
    deleteGuideBookPdf () {
      if (confirm(this.$t('common.areYouSurToDelete'))) {
        this.loadingDelete = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/public/guide_book_pdfs/${this.guideBookPdf.id}`)
          .then(() => {
            if (this.deleteCallback) {
              this.deleteCallback()
            }
          })
          .finally(() => {
            this.loadingDelete = false
          })
      }
    }
  }
}
</script>
