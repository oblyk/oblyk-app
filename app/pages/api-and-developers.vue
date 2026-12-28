<template>
  <div>
    <page-header
      :title="$t('common.pages.apiAndDevelopers.title')"
      back-to="/oblyk"
    />
    <v-container class="common-page-container">
      <v-row>
        <v-col cols="12" md="6" class="order-md-last">
          <p class="mb-4" v-html="$t('common.pages.apiAndDevelopers.paragraphe')" />
          <p class="mb-4">
            <u class="font-weight-bold">
              {{ $t('common.pages.apiAndDevelopers.stepFor') }}
            </u>
          </p>
          <ol class="pl-6">
            <li>
              {{ $t('common.pages.apiAndDevelopers.connectOrRegister') }}
              <p class="mt-3 mb-4">
                <v-icon class="mr-2">
                  {{ mdiArrowRight }}
                </v-icon>
                <nuxt-link to="sign-in">
                  {{ $t('actions.signIn') }}
                </nuxt-link> ou
                <nuxt-link to="sign-up">
                  {{ $t('actions.signUp') }}
                </nuxt-link>
              </p>
            </li>
            <li>
              {{ $t('common.pages.apiAndDevelopers.createYourOrganization') }}
              <p class="mt-3 mb-4">
                <v-icon class="mr-2">
                  {{ mdiArrowRight }}
                </v-icon>
                <nuxt-link to="/organizations/new">
                  {{ $t('common.pages.apiAndDevelopers.createMyOrganisation') }}
                </nuxt-link>
              </p>
            </li>
            <li>
              {{ $t('common.pages.apiAndDevelopers.readDoc') }}
              <p class="mt-3 mb-4">
                <v-icon class="mr-2">
                  {{ mdiArrowRight }}
                </v-icon>
                <a href="https://api.oblyk.org/documentation" target="_blank">
                  {{ $t('common.pages.apiAndDevelopers.oblykApiDocumentation') }}
                </a>
              </p>
            </li>
          </ol>
        </v-col>
        <v-col cols="12" md="6">
          <v-img src="/svg/support-us.svg" />
        </v-col>
      </v-row>
      <v-row>
        <v-col>
          <p
            class="text-center mt-5 mb-4"
            v-html="$t('common.pages.apiAndDevelopers.gitHub')"
          />
        </v-col>
      </v-row>
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import { mdiArrowRight } from '@mdi/js'
import PageHeader from '~/components/layouts/PageHeader'
import AppFooter from '@/components/layouts/AppFooter'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { PageHeader, AppFooter },

  setup () {
    return {
      mdiArrowRight
    }
  },

  head () {
    return {
      title: this.$t('meta.apiAndDevelopers.title'),
      meta: [
        { name: 'description', content: this.$t('meta.apiAndDevelopers.description') },
        { property: 'og:title', content: this.$t('meta.apiAndDevelopers.title') },
        { property: 'og:description', content: this.$t('meta.apiAndDevelopers.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
