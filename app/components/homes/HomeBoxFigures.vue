<template>
  <div>
    <h2 class="text-center mb-7 text-headline-medium font-weight-bold">
      {{ $t('home.figures.title') }}
    </h2>
    <v-sheet
      class="px-0 px-md-4 py-10 rounded-lg"
    >
      <v-row>
        <v-col>
          <div
            v-if="loadingFigures"
            class="oblyk-figures"
          >
            <v-row>
              <v-col
                v-for="index in 9"
                :key="`skeleton-${index}`"
                cols="4"
                class="text-center"
              >
                <div class="figures mb-4">
                  <v-skeleton-loader
                    type="text"
                    class="inline-skeleton"
                    width="70"
                  />
                </div>
                <div class="mb-4">
                  <v-skeleton-loader
                    type="text"
                    class="inline-skeleton"
                    width="100"
                  />
                </div>
              </v-col>
            </v-row>
            <div class="text-center figures mb-4">
              <small>
                <v-skeleton-loader
                  type="text"
                  class="inline-skeleton"
                  width="220"
                />
              </small>
            </div>
          </div>
          <div
            v-else
            class="oblyk-figures"
          >
            <v-row>
              <v-col cols="4" class="text-center">
                <p class="figures mb-4">
                  {{ figures.all.crags_count.toLocaleString() }}
                  <small
                    v-if="figures.latest.crags_count > 0"
                    :title="$t('home.figures.in24Hours.crags', { count: figures.latest.crags_count }, figures.latest.crags_count)"
                  >
                    +{{ figures.latest.crags_count }}
                  </small>
                </p>
                <p class="mb-4">
                  {{ $t('home.figures.crags') }}
                </p>
              </v-col>
              <v-col cols="4" class="text-center">
                <p class="figures mb-4">
                  {{ figures.all.users_count.toLocaleString() }}
                  <small
                    v-if="figures.latest.users_count > 0"
                    :title="$t('home.figures.in24Hours.climbers', { count: figures.latest.users_count }, figures.latest.users_count)"
                  >
                    +{{ figures.latest.users_count }}
                  </small>
                </p>
                <p class="mb-4">
                  {{ $t('home.figures.climbers') }}
                </p>
              </v-col>
              <v-col cols="4" class="text-center">
                <p class="figures mb-4">
                  {{ figures.all.gyms_count.toLocaleString() }}
                  <small
                    v-if="figures.latest.gyms_count > 0"
                    :title="$t('home.figures.in24Hours.gyms', { count: figures.latest.gyms_count }, figures.latest.gyms_count)"
                  >
                    +{{ figures.latest.gyms_count }}
                  </small>
                </p>
                <p class="mb-4">
                  {{ $t('home.figures.gyms') }}
                </p>
              </v-col>
              <v-col cols="4" class="text-center">
                <p class="figures mb-4">
                  {{ figures.all.routes_count.toLocaleString() }}
                  <small
                    v-if="figures.latest.routes_count > 0"
                    :title="$t('home.figures.in24Hours.routes', { count: figures.latest.routes_count }, figures.latest.routes_count)"
                  >
                    +{{ figures.latest.routes_count }}
                  </small>
                </p>
                <p class="mb-4">
                  {{ $t('home.figures.routes') }}
                </p>
              </v-col>
              <v-col cols="4" class="text-center">
                <p class="figures mb-4">
                  {{ figures.all.ascents_count.toLocaleString() }}
                  <small
                    v-if="figures.latest.ascents_count > 0"
                    :title="$t('home.figures.in24Hours.ascents', { count: figures.latest.ascents_count }, figures.latest.ascents_count)"
                  >
                    +{{ figures.latest.ascents_count }}
                  </small>
                </p>
                <p class="mb-4">
                  {{ $t('home.figures.ascents') }}
                </p>
              </v-col>
              <v-col cols="4" class="text-center">
                <p class="figures mb-4">
                  {{ figures.all.photos_count.toLocaleString() }}
                  <small
                    v-if="figures.latest.photos_count > 0"
                    :title="$t('home.figures.in24Hours.photos', { count: figures.latest.photos_count }, figures.latest.photos_count)"
                  >
                    +{{ figures.latest.photos_count }}
                  </small>
                </p>
                <p class="mb-4">
                  {{ $t('home.figures.photos') }}
                </p>
              </v-col>
              <v-col cols="4" class="text-center">
                <p class="figures mb-4">
                  {{ figures.all.guides_count.toLocaleString() }}
                  <small
                    v-if="figures.latest.guides_count > 0"
                    :title="$t('home.figures.in24Hours.guides', { count: figures.latest.guides_count }, figures.latest.guides_count)"
                  >
                    +{{ figures.latest.guides_count }}
                  </small>
                </p>
                <p class="mb-4">
                  {{ $t('home.figures.guides') }}
                </p>
              </v-col>
              <v-col cols="4" class="text-center">
                <p class="figures mb-4">
                  {{ figures.all.comments_count.toLocaleString() }}
                  <small
                    v-if="figures.latest.comments_count > 0"
                    :title="$t('home.figures.in24Hours.comments', { count: figures.latest.comments_count }, figures.latest.comments_count)"
                  >
                    +{{ figures.latest.comments_count }}
                  </small>
                </p>
                <p class="mb-4">
                  {{ $t('home.figures.comments') }}
                </p>
              </v-col>
              <v-col cols="4" class="text-center">
                <p class="figures mb-4">
                  {{ figures.all.videos_count.toLocaleString() }}
                  <small
                    v-if="figures.latest.videos_count > 0"
                    :title="$t('home.figures.in24Hours.videos', { count: figures.latest.videos_count }, figures.latest.videos_count)"
                  >
                    +{{ figures.latest.videos_count }}
                  </small>
                </p>
                <p class="mb-4">
                  {{ $t('home.figures.videos') }}
                </p>
              </v-col>
            </v-row>
            <p
              v-if="addInLast24Hours > 0"
              class="text-center figures mb-4"
            >
              <small>
                {{ $t('home.figures.addedSince24Hours', { count: addInLast24Hours.toLocaleString() }, addInLast24Hours) }}
              </small>
            </p>
          </div>
        </v-col>
      </v-row>
    </v-sheet>
  </div>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'HomeBoxFigures',

  data () {
    return {
      loadingFigures: true,
      figures: {}
    }
  },

  computed: {
    addInLast24Hours () {
      const last = this.figures.latest
      if (last) {
        return last.comments_count + last.crags_count + last.users_count + last.gyms_count + last.routes_count + last.ascents_count + last.photos_count + last.guides_count + last.videos_count
      } else {
        return 0
      }
    }
  },

  mounted () {
    this.getFigures()
  },

  methods: {
    getFigures () {
      new OblykApi(this.$axios, this.$auth)
        .get('/figures')
        .then((resp) => {
          this.figures = resp.data
        })
        .finally(() => {
          this.loadingFigures = false
        })
    }
  }
}
</script>

<style lang="scss" scoped>
/* text bone sized to the line it stands for, so the loader keeps the height of the loaded text */
.inline-skeleton {
  display: inline-flex;
  vertical-align: middle;
  background: transparent;
  :deep(.v-skeleton-loader__text) {
    margin: 0;
    width: 100%;
    height: 0.9em;
  }
}
.oblyk-figures {
  .figures {
    font-size: 1.2em;
    margin-bottom: 0;
    white-space: nowrap;
    small {
      display: inline-block;
      margin-top: -5px;
      color: #388e3c;
      vertical-align: top;
    }
  }
}
</style>
