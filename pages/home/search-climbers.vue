<template>
  <div>
    <page-header
      :title="$t('components.user.myPartnerSearch')"
      back-to="/community"
    />
    <v-container class="mt-4" style="max-width: 800px;">
      <div v-if="!firstLoadingClimbers">
        <locality-user-filter
          v-model="filters"
          :elevation="0"
          bg-color="backCardColor"
        />
      </div>

      <v-skeleton-loader
        v-if="firstLoadingClimbers || reloading"
        type="article"
      />

      <div v-else>
        <div
          v-for="(climberLocality, climberIndex) in climberLocalities"
          :key="`climber-index-${climberIndex}`"
        >
          <locality-user-card :climber-locality="climberLocality" />
        </div>
        <loading-more
          :get-function="getClimberLocalities"
          :loading-more="loadingMoreData"
          :no-more-data="noMoreDataToLoad"
          skeleton-type="list-item-three-line"
        />

        <p
          v-if="climberLocalities.length === 0"
          class="text--disabled text-center my-6"
        >
          {{ $t('common.pages.partner.emptyClimbersWithFilter') }}
        </p>
      </div>
    </v-container>
  </div>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import LocalityUser from '~/models/LocalityUser'
import LoadingMore from '~/components/layouts/LoadingMore'
import LocalityUserCard from '~/components/localityUsers/LocalityUserCard'
import LocalityUserFilter from '~/components/localityUsers/LocalityUserFilter'
import PageHeader from '~/components/layouts/PageHeader'

export default {
  components: {
    PageHeader,
    LocalityUserFilter,
    LocalityUserCard,
    LoadingMore
  },
  mixins: [LoadingMoreHelpers],
  middleware: ['auth'],

  data () {
    return {
      firstLoadingClimbers: true,
      climberLocalities: [],
      reloading: false,
      filters: {
        partnerSearch: false,
        climbingType: null,
        level: null
      },
      lastPartnerCheckAt: null,
      timeOut: null
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ma recherche de partenaire'
      },
      en: {
        metaTitle: 'My partner search'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  watch: {
    filters: {
      handler () {
        this.getClimberLocalities(true)
      },
      deep: true
    }
  },

  mounted () {
    this.lastPartnerCheckAt = this.$auth.user.last_partner_check_at
    this.getClimberLocalities()
    this.timeOut = setTimeout(() => {
      this.partnerChecked()
    }, 2000)
  },

  beforeDestroy () {
    clearTimeout(this.timeOut)
  },

  methods: {
    getClimberLocalities (reload) {
      if (reload) {
        this.resetLoadMorePageNumber()
        this.climberLocalities = []
        this.reloading = true
      }
      this.moreIsBeingLoaded()
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/partner_around_localities', {
          level: this.filters.level,
          climbing_type: this.filters.climbingType,
          new_since: this.lastPartnerCheckAt,
          page: this.page
        })
        .then((resp) => {
          for (const climberLocality of resp.data) {
            this.climberLocalities.push(new LocalityUser({ attributes: climberLocality }))
          }
          this.successLoadingMore(resp)
        })
        .finally(() => {
          this.reloading = false
          this.firstLoadingClimbers = false
          this.finallyMoreIsLoaded()
        })
    },

    partnerChecked () {
      new OblykApi(this.$axios, this.$auth)
        .put('/current_users/partner_checked')
        .then(() => {
          this.$auth.fetchUser()
        })
    }
  }
}
</script>
