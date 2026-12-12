<template>
  <div class="text-disabled d-flex">
    <v-avatar
      v-if="user?.attachments"
      size="30"
      class="mr-3 align-self-center"
    >
      <v-img :src="imageVariant(user.attachments.avatar, { fit: 'crop', height: 50, width: 50 })" cover />
    </v-avatar>
    <div>
      <nuxt-link
        class="owner-label-link text-decoration-none font-weight-bold"
        :to="user.app_path"
        aria-haspopup="dialog"
        @click.capture="previewLinkClick($event, 'user', user.uuid)"
      >
        <span v-text="user.full_name" />
      </nuxt-link>
      <div class="mt-n3 mb-0">
        <small>
          {{ $t('common.at') }} {{ humanizeDate(history.created_at) }}
        </small>
        <client-only>
          <v-menu v-if="$auth.loggedIn">
            <template #activator="{ props }">
              <v-btn
                class="vertical-align-sub"
                size="small"
                icon
                variant="text"
                v-bind="props"
              >
                <v-icon size="small">
                  {{ mdiDotsVertical }}
                </v-icon>
              </v-btn>
            </template>
            <v-list>
              <v-list-item
                v-if="editPath && $auth.user.uuid === user.uuid"
                :to="editPath"
              >
                <template #prepend>
                  <v-icon>
                    {{ mdiPencil }}
                  </v-icon>
                </template>
                  {{ $t('actions.edit') }}
              </v-list-item>
              <v-list-item
                v-if="deleteFunction && $auth.user.uuid === user.uuid"
                @click="deleteFunction()"
              >
                <template #prepend>
                  <v-icon>
                    {{ mdiDelete }}
                  </v-icon>
                </template>
                  {{ $t('actions.delete') }}
              </v-list-item>
              <v-list-item
                v-if="reports"
                :to="`/reports/${reports.type}/${reports.id}/new?redirect_to=${$route.fullPath}`"
              >
                <template #prepend>
                  <v-icon>
                    {{ mdiFlag }}
                  </v-icon>
                </template>
                  {{ $t('actions.reportProblem') }}
              </v-list-item>
            </v-list>
          </v-menu>
        </client-only>
      </div>
    </div>
  </div>
</template>

<script>
import { mdiPencil, mdiDelete, mdiFlag, mdiDotsVertical } from '@mdi/js'
import { DateHelpers } from '@/mixins/DateHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'

export default {
  name: 'OwnerLabel',
  mixins: [DateHelpers, ImageVariantHelpers, PreviewDialogHelpers],

  props: {
    owner: {
      type: Object,
      required: true
    },
    history: {
      type: Object,
      required: true
    },
    editPath: {
      type: String,
      default: null
    },
    deleteFunction: {
      type: Function,
      default: null
    },
    reports: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      mdiPencil,
      mdiDelete,
      mdiFlag,
      mdiDotsVertical
    }
  },

  data () {
    return {
      user: this.owner
    }
  }
}
</script>
