<template>
  <div
    v-if="user"
    class="user-preview px-3"
  >
    <!-- Climber banner: a click shows it in full -->
    <v-img
      class="rounded user-preview-picture"
      :class="{ '--expanded': pictureExpanded }"
      :height="pictureExpanded ? undefined : 200"
      :src="imageVariant(user.attachments.banner, { fit: 'scale-down', width: 1080, height: 1080 })"
      :alt="user.full_name"
      :cover="!pictureExpanded"
      @click="pictureExpanded = !pictureExpanded"
    >
      <div
        v-if="!pictureExpanded"
        class="user-preview-picture-gradient v-theme--dark"
      />
      <v-btn
        v-if="!pictureExpanded"
        class="user-preview-open-btn"
        :to="user.app_path"
        theme="light"
        color="primary"
        elevation="0"
        @click.stop
      >
        {{ $t('actions.see') }}
        <v-icon end>
          {{ mdiArrowRight }}
        </v-icon>
      </v-btn>
    </v-img>

    <!-- Avatar, name and slug -->
    <div class="d-flex align-center mt-3">
      <v-avatar
        size="56"
        class="mr-3 flex-shrink-0"
      >
        <v-img
          :src="imageVariant(user.attachments.avatar, { fit: 'crop', width: 100, height: 100 })"
          :alt="`avatar ${user.full_name}`"
          cover
        />
      </v-avatar>
      <div class="flex-grow-1 overflow-hidden">
        <h2 class="text-headline-medium font-weight-bold text-truncate">
          {{ user.full_name }}
        </h2>
        <p class="text-medium-emphasis text-truncate mt-n1">
          @{{ user.slug_name }}
        </p>
      </div>
    </div>

    <!-- Bio and last activity -->
    <v-sheet class="border rounded pa-3 mt-4">
      <description-line
        :icon="mdiTextAccount"
        :item-title="$t('models.user.description')"
      >
        <template #content>
          <markdown-text
            v-if="user.description"
            :text="user.description"
          />
          <span
            v-else
            class="text-disabled"
          >
            {{ $t('components.user.bioIsEmpty', { name: user.first_name }) }}
          </span>
        </template>
      </description-line>
      <p
        v-if="user.last_activity_at"
        class="mt-3 text-disabled font-italic"
      >
        {{ $t('date.lastActivity', { date: dateFromNow(user.last_activity_at) }) }}
      </p>

      <!-- Follow and send a message (not on one's own profile) -->
      <div
        v-if="canInteract"
        class="d-flex flex-wrap justify-end align-center ga-2 mt-4"
      >
        <subscribe-btn
          subscribe-type="User"
          :subscribe-id="user.id"
          :unfollowed-icon="mdiAccountOutline"
          :followed-icon="mdiAccount"
          followed-color="primary"
          :type-text="true"
          :large="false"
          :size="36"
          text-color="primary"
        />
        <start-conversation-btn
          :user="user"
          variant="tonal"
          color="community"
        />
      </div>
    </v-sheet>

    <!-- Summary of the climbers map card -->
    <v-sheet
      v-if="user.partner_search"
      class="border rounded pa-3 mt-4"
    >
      <description-line
        :icon="mdiMap"
        :item-title="$t('components.user.climbersMap')"
      >
        <template #content>
          <div>
            <v-chip
              v-for="climbingType in user.climbing_types"
              :key="climbingType"
              size="small"
              class="mr-1 mb-1"
            >
              <v-icon
                start
                size="small"
                :color="climbingTypeColors[climbingType]"
              >
                {{ mdiCircle }}
              </v-icon>
              {{ $t(`models.climbs.${climbingType}`) }}
            </v-chip>
            <span v-html="level" />
          </div>
          <p
            v-for="userLocality in localities"
            :key="userLocality.id"
            class="mt-2"
          >
            <span class="font-weight-bold">{{ userLocality.locality.name }}</span>
            <span class="text-medium-emphasis">
              · {{ [userLocality.locality.region, userLocality.locality.country].filter(Boolean).join(', ') }}
            </span>
          </p>
        </template>
      </description-line>
      <div class="text-right mt-3">
        <v-btn
          variant="tonal"
          color="community"
          to="/maps/climbers"
        >
          <v-icon start>
            {{ mdiMap }}
          </v-icon>
          {{ $t('components.layout.appDrawer.find.climbers.map') }}
        </v-btn>
      </div>
    </v-sheet>
  </div>
</template>

<script>
import { mdiArrowRight, mdiTextAccount, mdiAccountOutline, mdiAccount, mdiMap, mdiCircle } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { DateHelpers } from '~/mixins/DateHelpers'
import { ClimbingTypeMixin } from '~/mixins/ClimbingTypeMixin'
import { GradeMixin } from '~/mixins/GradeMixin'
import DescriptionLine from '~/components/ui/DescriptionLine'
import SubscribeBtn from '~/components/forms/SubscribeBtn'
import StartConversationBtn from '~/components/messengers/forms/StartConversationBtn'

const MarkdownText = defineAsyncComponent(() => import('~/components/ui/MarkdownText'))

// Climber preview content (?preview_dialog=user:<uuid or slug_name>), displayed by PreviewDialog.
// Loads the user (and their localities if they are on the climbers map), then emits `loaded`
// (or `error`, e.g. private profile while logged out) so that PreviewDialog removes its loading logo.
export default {
  name: 'UserPreview',
  components: {
    DescriptionLine,
    SubscribeBtn,
    StartConversationBtn,
    MarkdownText
  },
  mixins: [ImageVariantHelpers, DateHelpers, ClimbingTypeMixin, GradeMixin],

  props: {
    userId: {
      type: [String, Number],
      required: true
    }
  },

  emits: ['loaded', 'error'],

  setup () {
    return {
      mdiArrowRight,
      mdiTextAccount,
      mdiAccountOutline,
      mdiAccount,
      mdiMap,
      mdiCircle
    }
  },

  data () {
    return {
      user: null,
      localities: [],
      pictureExpanded: false
    }
  },

  computed: {
    canInteract () {
      return this.$auth.loggedIn && this.$auth.user.uuid !== this.user.uuid
    },

    level () {
      return `
      ${this.$t('common.from').toLowerCase()}
      ${this.gradeToHtml(this.user.grade_min, this.gradeValueToText(this.user.grade_min) || '1a')}
      ${this.$t('common.to').toLowerCase()}
      ${this.gradeToHtml(this.user.grade_max, this.gradeValueToText(this.user.grade_max) || '∞')}
      `
    }
  },

  mounted () {
    this.getUser()
  },

  methods: {
    getUser () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/users/${this.userId}`)
        .then((resp) => {
          this.user = resp.data
          this.$emit('loaded')
          if (this.user.partner_search) { this.getLocalities() }
        })
        .catch((err) => {
          this.$emit('error', err)
        })
    },

    // Localities do not block the display: on failure, the summary stays without them
    getLocalities () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/users/${this.user.uuid}/localities`)
        .then((resp) => {
          this.localities = resp.data
        })
        .catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.user-preview {
  .user-preview-picture {
    cursor: zoom-in;
    &.--expanded {
      cursor: zoom-out;
    }
  }
  .user-preview-picture-gradient {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 80px;
    pointer-events: none;
    background: linear-gradient(to bottom, rgba(var(--v-theme-surface), 0.9), rgba(var(--v-theme-surface), 0));
  }
  .user-preview-open-btn {
    position: absolute;
    top: 10px;
    right: 10px;
    border: 2px solid #fff;
  }
}
</style>
