<template>
  <v-form @submit.prevent="submit()">
    <div class="mb-2">
      <small @click="data.name = ''" v-html="$t('components.cragRoute.tips')" />
    </div>
    <v-row>
      <v-col class="pb-0">
        <v-select
          ref="cragSectorInput"
          v-model="data.crag_sector_id"
          v-disabled-icon-focus
          :label="$t('models.cragRoute.crag_sector')"
          :items="sectors"
          tabindex="1"
          variant="outlined"
          clearable
          :prepend-inner-icon="mdiTextureBox"
          item-value="id"
          item-title="name"
        />
      </v-col>
      <v-col class="pb-0">
        <v-select
          ref="climbingTypeInput"
          v-model="data.climbing_type"
          :label="$t('models.cragRoute.climbing_type')"
          :items="climbingCragList"
          tabindex="2"
          variant="outlined"
          :prepend-inner-icon="mdiSourceBranch"
          item-value="value"
          item-title="text"
        />
      </v-col>
    </v-row>

    <crag-route-search
      v-if="!isEditingForm()"
      v-model="data.name"
      :icon="mdiFormatLetterCase"
      :crag="crag"
      :tabindex="3"
      label-key="models.cragRoute.name"
      :hide-detail="false"
      event-trigger="showSimilarRoute"
    />

    <v-text-field
      v-if="isEditingForm()"
      v-model="data.name"
      variant="outlined"
      tabindex="3"
      :prepend-inner-icon="mdiFormatLetterCase"
      :label="$t('models.cragRoute.name')"
    />

    <div v-if="similarRoutes.length > 0" class="mb-10 mt-n5">
      <p>
        <v-icon start size="small" color="red">
          {{ mdiAlert }}
        </v-icon>
        {{ $t('components.cragRoute.similarRoute', { count: similarRoutes.length }, similarRoutes.length) }} :
      </p>
      <ul class="pl-6">
        <li
          v-for="(similarRoute, index) in similarRoutes"
          :key="`similar-route-${index}`"
          class="li-similar-route"
          :class="`climbs-pastille ${similarRoute.climbing_type}`"
        >
          <nuxt-link
            class="discrete-link"
            :to="similarRoute.app_path"
          >
            {{ similarRoute.grade_to_s }} -
            {{ similarRoute.name }}
            <cite
              v-if="similarRoute.crag_sector && similarRoute.crag_sector.name"
              class="text-disabled"
            >
              ({{ $t('models.cragRoute.crag_sector') }} : {{ similarRoute.crag_sector.name }})
            </cite>
          </nuxt-link>
        </li>
      </ul>
    </div>

    <!-- If multi pitch -->
    <div v-if="sectionnable()">
      <v-text-field
        v-model="data.height"
        variant="outlined"
        tabindex="4"
        :prepend-inner-icon="mdiArrowExpandVertical"
        type="number"
        :hint="$t('components.cragRoute.inMeters')"
        :label="$t('models.cragRoute.total_height')"
      />

      <v-card
        v-for="(section, index) in data.sections"
        :key="`section-${index}`"
        class="mb-6"
      >
        <v-card-title class="text-body-small font-weight-bold">
          {{ $t('components.cragRoute.pitch') }} : {{ index + 1 }}
        </v-card-title>
        <v-card-text>
          <v-row>
            <v-col class="pb-0">
              <!-- Grade -->
              <v-text-field
                v-model="data.sections[index].grade"
                variant="outlined"
                :tabindex="5 + index * 7"
                :prepend-inner-icon="mdiNumeric0BoxMultipleOutline"
                hide-details
                :label="$t('models.cragRoute.grade')"
              />
            </v-col>
            <v-col class="pb-0">
              <v-text-field
                v-model="data.sections[index].height"
                variant="outlined"
                hide-details
                :tabindex="6 + index * 7"
                :prepend-inner-icon="mdiArrowExpandVertical"
                type="number"
                :hint="$t('components.cragRoute.inMeters')"
                :label="$t('models.cragRoute.height')"
              />
            </v-col>
          </v-row>

          <v-row>
            <v-col>
              <anchor-input
                v-model="data.sections[index].anchor_type"
                :tabindex="7 + index * 7"
                :hide-details="true"
              />
            </v-col>
            <v-col>
              <bolt-input
                v-model="data.sections[index].bolt_type"
                :tabindex="8 + index * 7"
                :hide-details="true"
              />
            </v-col>
            <v-col>
              <v-text-field
                v-model="data.sections[index].bolt_count"
                variant="outlined"
                :tabindex="9 + index * 7"
                :prepend-inner-icon="mdiDotsVertical"
                type="number"
                hide-details
                :label="$t('models.cragRoute.bolt_count')"
              />
            </v-col>
          </v-row>
          <tags-input
            v-model="data.sections[index].tags"
            class="mb-4"
            :tabindex="10 + index * 7"
            :hide-details="true"
          />
          <v-textarea
            v-model="data.sections[index].description"
            variant="outlined"
            :tabindex="11 + index * 7"
            :hide-details="true"
            :label="$t('models.cragRoute.description')"
            rows="2"
          />
        </v-card-text>
      </v-card>

      <div class="text-right mb-3 mt-n3">
        <v-btn
          v-if="data.sections.length > 1"
          icon
          variant="text"
          :title="$t('components.cragRoute.removePitch')"
          @click="removePitch"
        >
          <v-icon>{{ mdiMinus }}</v-icon>
        </v-btn>
        <v-btn
          icon
          variant="text"
          :title="$t('components.cragRoute.addPitch')"
          @click="addPitch"
        >
          <v-icon>{{ mdiPlus }}</v-icon>
        </v-btn>
      </div>
    </div>

    <!-- If sigle pitch -->
    <div v-else>
      <!-- Grade -->
      <v-text-field
        v-model="data.sections[0].grade"
        variant="outlined"
        tabindex="4"
        :prepend-inner-icon="mdiNumeric0BoxMultipleOutline"
        :hint="$t('components.cragRoute.gradeExample')"
        :label="$t('models.cragRoute.grade')"
      />

      <v-text-field
        v-model="data.height"
        variant="outlined"
        tabindex="5"
        :prepend-inner-icon="mdiArrowExpandVertical"
        type="number"
        :hint="$t('components.cragRoute.inMeters')"
        :label="$t('models.cragRoute.height')"
      />

      <incline-input
        v-model="data.sections[0].incline_type"
        :tabindex="6"
      />

      <v-row v-if="startable() || receptionable()">
        <v-col class="pb-0 pt-0">
          <start-input
            v-if="startable()"
            v-model="data.sections[0].start_type"
            :tabindex="7"
          />
        </v-col>
        <v-col class="pb-0 pt-0">
          <reception-input
            v-if="receptionable()"
            v-model="data.sections[0].reception_type"
            :tabindex="8"
          />
        </v-col>
      </v-row>

      <v-row v-if="anchorable() || boltable()">
        <v-col class="pb-0 pt-0">
          <anchor-input
            v-if="anchorable()"
            v-model="data.sections[0].anchor_type"
            :tabindex="9"
          />
        </v-col>
        <v-col class="pb-0 pt-0">
          <bolt-input
            v-model="data.sections[0].bolt_type"
            :tabindex="10"
          />
        </v-col>
        <v-col class="pb-0 pt-0">
          <v-text-field
            v-model="data.sections[0].bolt_count"
            tabindex="11"
            variant="outlined"
            :prepend-inner-icon="mdiDotsVertical"
            type="number"
            :label="$t('models.cragRoute.bolt_count')"
          />
        </v-col>
      </v-row>

      <tags-input
        v-model="data.sections[0].tags"
        :tabindex="12"
      />
    </div>

    <!-- Common of all routes -->
    <v-row>
      <v-col class="pt-0">
        <v-text-field
          v-model="data.opener"
          variant="outlined"
          :tabindex="12 + 7 * data.sections.length"
          :prepend-inner-icon="mdiBolt"
          :label="$t('models.cragRoute.opener')"
        />
      </v-col>
      <v-col class="pt-0">
        <v-text-field
          v-model="data.open_year"
          variant="outlined"
          :tabindex="13 + 7 * data.sections.length"
          :prepend-inner-icon="mdiCalendar"
          type="number"
          :label="$t('models.cragRoute.open_year')"
        />
      </v-col>
    </v-row>

    <close-form />
    <submit-form
      :tabindex="14 + 7 * data.sections.length"
      :overlay="submitOverlay"
      :submit-local-key="submitCragRouteText()"
    >
      <v-btn
        v-if="!isEditingForm() && !addedFromAscent"
        :tabindex="15 + 7 * data.sections.length"
        class="float-right mr-2"
        variant="text"
        @click="submit(false)"
      >
        {{ $t('actions.createAndQuite') }}
      </v-btn>
    </submit-form>
  </v-form>
</template>

<script>
import {
  mdiTextureBox,
  mdiSourceBranch,
  mdiFormatLetterCase,
  mdiAlert,
  mdiArrowExpandVertical,
  mdiNumeric0BoxMultipleOutline,
  mdiDotsVertical,
  mdiMinus,
  mdiPlus,
  mdiBolt,
  mdiCalendar
} from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import { InputHelpers } from '@/mixins/InputHelpers'
import { CragRouteHelpers } from '~/mixins/CragRouteHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import CloseForm from '@/components/forms/CloseForm'
import AnchorInput from '@/components/forms/AnchorInput'
import BoltInput from '@/components/forms/BoltInput'
import ReceptionInput from '@/components/forms/ReceptionInput'
import StartInput from '@/components/forms/StartInput'
import InclineInput from '@/components/forms/InclineInput'
import TagsInput from '@/components/forms/TagsInput'
import CragRouteSearch from '@/components/cragRoutes/partial/CragRouteSearch'

export default {
  name: 'CragRouteForm',
  components: {
    CragRouteSearch,
    TagsInput,
    InclineInput,
    StartInput,
    ReceptionInput,
    BoltInput,
    AnchorInput,
    CloseForm,
    SubmitForm
  },
  mixins: [
    FormHelpers,
    InputHelpers,
    CragRouteHelpers
  ],
  props: {
    crag: {
      type: Object,
      default: null
    },
    cragSector: {
      type: Object,
      default: null
    },
    cragRoute: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      mdiTextureBox,
      mdiSourceBranch,
      mdiFormatLetterCase,
      mdiAlert,
      mdiArrowExpandVertical,
      mdiNumeric0BoxMultipleOutline,
      mdiDotsVertical,
      mdiMinus,
      mdiPlus,
      mdiBolt,
      mdiCalendar
    }
  },

  data () {
    return {
      similarRoutes: [],
      addedFromAscent: false,
      climbingCragList: [
        { text: this.$t('models.climbs.sport_climbing'), value: 'sport_climbing' },
        { text: this.$t('models.climbs.bouldering'), value: 'bouldering' },
        { text: this.$t('models.climbs.multi_pitch'), value: 'multi_pitch' },
        { text: this.$t('models.climbs.trad_climbing'), value: 'trad_climbing' },
        { text: this.$t('models.climbs.aid_climbing'), value: 'aid_climbing' },
        { text: this.$t('models.climbs.deep_water'), value: 'deep_water' },
        { text: this.$t('models.climbs.via_ferrata'), value: 'via_ferrata' }
      ],
      data: {
        id: (this.cragRoute || {}).id,
        name: (this.cragRoute || {}).name,
        climbing_type: (this.cragRoute || {}).climbing_type,
        crag_sector_id: ((this.cragRoute || {}).crag_sector || {}).id || (this.cragSector || {}).id,
        height: (this.cragRoute || {}).height,
        opener: (this.cragRoute || {}).opener,
        open_year: (this.cragRoute || {}).open_year,
        crag_id: (this.cragRoute || {}).crag_id || this.crag.id,
        sections: (this.cragRoute || {}).sections || [this.defaultSection()]
      }
    }
  },

  computed: {
    sectors () {
      return this.crag.sectors || []
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.addedFromAscent = urlParams.get('added_from_ascent') === 'true'
    this.redirectTo = urlParams.get('redirect_to')
    const cragRouteName = urlParams.get('name')
    const grade = urlParams.get('grade')
    if (cragRouteName) {
      this.data.name = cragRouteName
    }
    if (grade) {
      this.data.sections[0].grade = grade
    }
    this.$bus.on('showSimilarRoute', (results) => {
      this.showSimilarRoute(results)
    })
  },

  beforeUnmount () {
    this.$bus.off('showSimilarRoute')
  },

  methods: {
    defaultSection () {
      return {
        grade: null,
        height: null,
        description: null,
        bolt_count: null,
        bolt_type: null,
        climbing_type: null,
        anchor_type: null,
        incline_type: null,
        start_type: null,
        reception_type: null,
        tags: []
      }
    },

    showSimilarRoute (results) {
      this.similarRoutes = results
    },

    submitCragRouteText () {
      if (this.addedFromAscent) {
        return 'actions.add'
      } else {
        return this.isEditingForm() ? 'actions.edit' : 'actions.continueToAdd'
      }
    },

    submit (continueToCreate = true) {
      this.submitOverlay = true
      const promise = (this.isEditingForm())
        ? new OblykApi(this.$axios, this.$auth).put(`/public/crags/${this.data.crag_id}/crag_routes/${this.data.id}`, {
          crag_route: this.data
        })
        : new OblykApi(this.$axios, this.$auth).post(`/public/crags/${this.data.crag_id}/crag_routes`, {
          crag_route: this.data
        })

      promise
        .then((resp) => {
          const route = resp.data
          if (this.isEditingForm() || continueToCreate === false) {
            this.$router.push(route.app_path)
          } else {
            this.data.name = null
            if (this.sectionnable()) {
              this.data.sections = [this.defaultSection()]
            } else {
              this.data.sections[0].grade = null
              this.data.sections[0].tags = []
              this.data.sections[0].bolt_count = null
            }
            if (this.addedFromAscent) {
              this.$router.push(`${this.redirectTo}?crag_id=${route.crag.id}&crag_route_id=${route.id}`)
            } else {
              this.$bus.emit('clearRouteSearchGiveFocus')
              this.$bus.emit('alertSimpleSuccess', this.$t('components.cragRoute.routeAdded', { name: route.name }))
            }
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'cragRoute')
        })
        .then(() => {
          this.submitOverlay = false
        })
    },

    addPitch () {
      this.data.sections.push(this.defaultSection())
    },

    removePitch () {
      this.data.sections.pop()
    },

    sectionnable () {
      return this.isSectionnable(this.data.climbing_type)
    },

    anchorable () {
      return this.isAnchorable(this.data.climbing_type)
    },

    startable () {
      return this.isStartable(this.data.climbing_type)
    },

    receptionable () {
      return this.isReceptionable(this.data.climbing_type)
    },

    boltable () {
      return this.isBoltable(this.data.climbing_type)
    }
  }
}
</script>

<style lang="scss" scoped>
.li-similar-route {
  list-style-type: none;
}
</style>
