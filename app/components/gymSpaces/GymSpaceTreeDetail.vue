<template>
  <div>
    <v-alert
      v-if="gymSpace.draft"
      density="compact"
      variant="tonal"
      color="amber"
    >
      <div class="font-weight-bold">
        {{ $t('models.gymSpace.draft') }}
      </div>
      <div>
        {{ $t('components.gymSpace.draftExplain') }}
      </div>
    </v-alert>
    <v-list-item>
      <template #prepend>
        <v-avatar rounded="0" @click="showSpace = !showSpace">
          <v-avatar tile>
            <v-img
              v-if="gymSpace.attachments.picture.attached"
              :src="imageVariant(gymSpace.attachments.picture, { fit: 'scale-down', height: 100, width: 100 })"
            />
          </v-avatar>
        </v-avatar>
      </template>
        <v-list-item-title class="font-weight-bold">
          <v-chip
            size="small"
            class="mr-2"
          >
            {{ gymSpace.order }}
          </v-chip>
          {{ gymSpace.name }}
          <v-btn
            class="ml-2"
            variant="outlined"
            size="small"
            @click="showSpace = !showSpace"
          >
            <span v-text="showSpace ? 'moins d\'infos' : 'plus d\'infos'" />
          </v-btn>
        </v-list-item-title>
      <template #append>
        <v-list-item-action class="flex-row">
          <v-menu>
            <template #activator="{ props }">
              <v-btn
                icon
                variant="text"
                v-bind="props"
              >
                <v-icon>
                  {{ mdiDotsVertical }}
                </v-icon>
              </v-btn>
            </template>
            <v-list>
              <!-- Edit article -->
              <v-list-item
                :to="`${gymSpace.app_path}/edit?redirect_to=${$route.fullPath}`"
              >
                <template #prepend>
                  <v-icon>{{ mdiPencil }}</v-icon>
                </template>
                <v-list-item-title>
                  {{ $t('actions.edit') }}
                </v-list-item-title>
              </v-list-item>
              <v-divider />
              <v-list-item
                v-if="gymSpace.archived_at === null"
                @click="archivedSpace()"
              >
                <template #prepend>
                  <v-icon color="red">
                    {{ mdiArchiveArrowDown }}
                  </v-icon>
                </template>
                <v-list-item-title class="text-red">
                  {{ $t('actions.archive') }}
                </v-list-item-title>
              </v-list-item>
              <v-list-item
                v-else
                @click="unarchivedSpace()"
              >
                <template #prepend>
                  <v-icon color="red">
                    {{ mdiArchiveArrowUp }}
                  </v-icon>
                </template>
                <v-list-item-title class="text-red">
                  {{ $t('actions.unArchive') }}
                </v-list-item-title>
              </v-list-item>
              <v-list-item
                @click="deleteSpace()"
              >
                <template #prepend>
                  <v-icon color="red">
                    {{ mdiDelete }}
                  </v-icon>
                </template>
                <v-list-item-title class="text-red">
                  {{ $t('actions.delete') }}
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
          <v-btn
            icon
            variant="text"
            @click="showSpace = !showSpace"
          >
            <v-icon>
              {{ showSpace ? mdiChevronUp : mdiChevronDown }}
            </v-icon>
          </v-btn>
        </v-list-item-action>
      </template>
    </v-list-item>
    <div v-if="showSpace">
      <client-only>
        <markdown-text
          v-if="gymSpace.description"
          :text="gymSpace.description"
          class="border rounded-sm pt-4 px-4 mb-4"
        />
      </client-only>
      <v-row>
        <v-col>
          <description-line
            :icon="mdiCircle"
            :icon-color="climbingTypeColors[gymSpace.climbing_type]"
            class="border rounded-sm pa-1"
            :item-title="$t('components.input.climbing_type')"
            :item-value="$t(`models.climbs.${gymSpace.climbing_type}`)"
          />
        </v-col>
        <v-col>
          <description-line
            :icon="gymSpace.representation_type === '2d_picture' ? mdiImageArea : mdiCubeOutline"
            class="border rounded-sm pa-1"
            :item-title="$t('models.gymSpace.representation_type')"
          >
            <template #content>
              {{ $t(`models.representationTypes.${gymSpace.representation_type}`) }}
            </template>
          </description-line>
        </v-col>
        <v-col
          v-if="gymSpace.anchor"
          cols="12"
        >
          <v-icon
            class="vertical-align-text-top"
            size="small"
            start
          >
            {{ mdiCheck }}
          </v-icon>
          {{ $t('models.gymSpace.anchor') }}
        </v-col>
      </v-row>
      <p class="text-decoration-underline mt-5 mb-2">
        {{ $t('components.cragSector.sectors') }} :
      </p>

      <gym-sectors-edit-table
        :gym-space="gymSpace"
        :gym-sectors="gymSpace.sectors"
        :reload-space-callback="getStructures"
        :start-loading-structures-callback="startLoadingStructures"
      />
    </div>
  </div>
</template>

<script>
import {
  mdiDotsVertical,
  mdiDelete,
  mdiPencil,
  mdiCircle,
  mdiCheck,
  mdiImageArea,
  mdiCubeOutline,
  mdiArchiveArrowDown,
  mdiArchiveArrowUp,
  mdiChevronDown,
  mdiChevronUp
} from '@mdi/js'
import { ClimbingTypeMixin } from '~/mixins/ClimbingTypeMixin'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import DescriptionLine from '~/components/ui/DescriptionLine'
import GymSectorsEditTable from '~/components/gymSectors/GymSectorsEditTable'
const MarkdownText = defineAsyncComponent(() => import('~/components/ui/MarkdownText'))

export default {
  name: 'GymSpaceTreeDetail',
  components: { GymSectorsEditTable, DescriptionLine, MarkdownText },
  mixins: [ClimbingTypeMixin, ImageVariantHelpers],
  props: {
    gymSpace: {
      type: Object,
      required: true
    },
    getStructures: {
      type: Function,
      required: true
    },
    startLoadingStructures: {
      type: Function,
      required: true
    }
  },

  setup () {
    return {
      mdiDotsVertical,
      mdiDelete,
      mdiPencil,
      mdiCircle,
      mdiCheck,
      mdiCubeOutline,
      mdiImageArea,
      mdiArchiveArrowDown,
      mdiArchiveArrowUp,
      mdiChevronDown,
      mdiChevronUp
    }
  },

  data () {
    return {
      showSpace: false
    }
  },

  methods: {
    deleteSpace () {
      if (confirm(this.$t('common.areYouSurToDelete'))) {
        this.startLoadingStructures()
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}`)
          .then(() => {
            this.getStructures()
          })
      }
    },

    archivedSpace () {
      if (confirm(this.$t('common.areYouSurToDelete'))) {
        this.startLoadingStructures()
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}/archived`)
          .then(() => {
            this.getStructures()
          })
      }
    },

    unarchivedSpace () {
      if (confirm(this.$t('common.areYouSurToDelete'))) {
        this.startLoadingStructures()
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}/unarchived`)
          .then(() => {
            this.getStructures()
          })
      }
    }
  }
}
</script>
