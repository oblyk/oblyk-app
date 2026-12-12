<template>
  <v-card
    class="mb-5 border"
  >
    <v-list class="pb-0" lines="two">
      <v-list-item>
        <template #prepend>
          <v-avatar size="55">
            <v-avatar>
              <v-img :src="imageVariant(climberLocality.user.attachments.avatar, { fit: 'crop', width: 100, height: 100 })" cover />
            </v-avatar>
          </v-avatar>
        </template>
          <v-list-item-title class="font-weight-bold">
            {{ climberLocality.user.first_name }}
            <v-chip
              v-if="climberLocality.new"
              color="red"
              class="ml-2 vertical-align-text-bottom"
              size="small"
              variant="flat"
            >
              nouveau !
            </v-chip>
          </v-list-item-title>
          <v-list-item-subtitle>
            {{ genderAndAge }}, {{ $t('date.lastActivity', { date: dateFromNow(climberLocality.user.last_activity_at) }) }}
          </v-list-item-subtitle>
        <template #append>
          <v-list-item-action>
            <!-- Vrai lien vers le profil ; un clic simple ouvre l'aperçu (Ctrl/Cmd + clic : nouvel onglet) -->
            <v-btn
              variant="outlined"
              color="primary"
              :to="climberLocality.user.app_path"
              aria-haspopup="dialog"
              @click.capture="previewLinkClick($event, 'user', climberLocality.user.uuid)"
            >
              {{ $t('actions.see') }}
            </v-btn>
          </v-list-item-action>
        </template>
      </v-list-item>
    </v-list>
    <v-card-text
      class="pt-0"
    >
      <div class="html-content" v-html="climberLocality.user.description" />
      <div v-if="climberLocality.locality_user.description">
        <u>Note par rapport à {{ climberLocality.locality.name }}</u>
        <div class="html-content" v-html="climberLocality.locality_user.description" />
      </div>
      <div v-if="climberLocality.user.partner_search">
        <v-chip
          v-for="(climbingType, climbingTypeIndex) in climberLocality.user.climbing_types"
          :key="`climbing-type-${climbingTypeIndex}`"
          class="mr-1"
          size="small"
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
    </v-card-text>
  </v-card>
</template>

<script>
import { mdiCircle, mdiAccountSearch } from '@mdi/js'
import { DateHelpers } from '~/mixins/DateHelpers'
import { GradeMixin } from '~/mixins/GradeMixin'
import { ClimbingTypeMixin } from '~/mixins/ClimbingTypeMixin'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'

export default {
  name: 'LocalityUserCard',
  mixins: [DateHelpers, GradeMixin, ClimbingTypeMixin, ImageVariantHelpers, PreviewDialogHelpers],

  props: {
    climberLocality: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiCircle,
      mdiAccountSearch
    }
  },

  computed: {
    genderAndAge () {
      const genreAndAge = []
      if (this.climberLocality.user.genre) {
        genreAndAge.push(this.$t(`models.genres.climbers.${this.climberLocality.user.genre}`))
      }

      if (this.climberLocality.user.age) {
        genreAndAge.push(`${this.climberLocality.user.age} ans`)
      }
      return genreAndAge.join(', ')
    },

    level () {
      return `
      ${this.$t('common.from').toLowerCase()}
      ${this.gradeToHtml(this.climberLocality.user.grade_min, this.gradeValueToText(this.climberLocality.user.grade_min) || '1a')}
      ${this.$t('common.to').toLowerCase()}
      ${this.gradeToHtml(this.climberLocality.user.grade_max, this.gradeValueToText(this.climberLocality.user.grade_max) || '∞')}
      `
    },

    climbingTypes () {
      return this.climberLocality.user.climbing_types.map((climb) => { return this.$t(`models.climbs.${climb}`) }).join(', ')
    }
  }
}
</script>
