<template>
  <v-card class="full-height">
    <v-toolbar flat color="transparent">
      <v-toolbar-title class="text-headline-small pl-0">
        {{ organization.name }}
      </v-toolbar-title>

      <v-spacer />

      <v-menu>
        <template #activator="{ props }">
          <v-btn
            icon
            variant="text"
            v-bind="props"
          >
            <v-icon>{{ mdiDotsVertical }}</v-icon>
          </v-btn>
        </template>
        <v-list density="compact">
          <v-list-subheader>
            {{ $t('components.organization.ressources') }}
          </v-list-subheader>
          <v-list-item href="https://api.oblyk.org/documentation" target="_blank">
            <template #prepend>
              <v-icon>{{ mdiCodeBraces }}</v-icon>
            </template>
            <v-list-item-title>{{ $t('components.organization.apiDocumentation') }}</v-list-item-title>
          </v-list-item>

          <v-list-subheader>
            {{ $t('components.organization.manage') }}
          </v-list-subheader>
          <v-list-item :to="`${organization.app_path}/edit`">
            <template #prepend>
              <v-icon>{{ mdiPencil }}</v-icon>
            </template>
            <v-list-item-title>{{ $t('actions.edit') }}</v-list-item-title>
          </v-list-item>

          <!-- Refresh Api Key -->
          <v-list-item @click="refreshApiKey">
            <template #prepend>
              <v-icon class="text-red-lighten-1">
                {{ mdiRefresh }}
              </v-icon>
            </template>
            <v-list-item-title class="text-red-lighten-1">
              {{ $t('components.organization.refreshApiKey') }}
            </v-list-item-title>
          </v-list-item>

          <!-- Delete organization -->
          <v-list-item @click="deleteOrganization">
            <template #prepend>
              <v-icon class="text-red-lighten-1">
                {{ mdiDelete }}
              </v-icon>
            </template>
            <v-list-item-title class="text-red-lighten-1">
              {{ $t('actions.delete') }}
            </v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-toolbar>
    <v-card-text>
      <!-- Usage, Email and Api Key-->
      <v-row>
        <v-col sm="12" md="6" lg="4">
          <p class="font-weight-bold mb-1">
            <v-icon size="small" start>
              {{ mdiFormatListBulletedType }}
            </v-icon>
            {{ $t('models.organization.api_usage_type') }}
          </p>
          <div class="pl-7">
            {{ $t(`models.usageTypes.${organization.api_usage_type}`) }}
          </div>
        </v-col>
        <v-col sm="12" md="6" lg="4">
          <p class="font-weight-bold mb-1">
            <v-icon size="small" start>
              {{ mdiAt }}
            </v-icon>
            {{ $t('models.organization.email') }}
          </p>
          <div class="pl-7">
            {{ organization.email }}
          </div>
        </v-col>
        <v-col sm="12" md="6" lg="4">
          <p class="font-weight-bold mb-1">
            <v-icon size="small" start>
              {{ mdiCodeBrackets }}
            </v-icon>
            {{ $t('models.organization.api_access_key') }}
          </p>
          <div class="pl-7">
            <pre class="d-inline" @click="getAccessKey">{{ apiAccessKey }}</pre>
          </div>
        </v-col>
      </v-row>

      <!-- Website, phone and company number -->
      <v-row>
        <v-col sm="12" md="6" lg="4">
          <p class="font-weight-bold mb-1">
            <v-icon size="small" start>
              {{ mdiWeb }}
            </v-icon>
            {{ $t('models.organization.website') }}
          </p>
          <div class="pl-7">
            <a
              v-if="organization.website"
              :href="safeUrl(organization.website)"
              target="_blank"
            >
              {{ organization.website }}
            </a>
            <cite v-if="!organization.website" class="text-disabled">
              {{ $t('common.noInformation') }}
            </cite>
          </div>
        </v-col>
        <v-col sm="12" md="6" lg="4">
          <p class="font-weight-bold mb-1">
            <v-icon size="small" start>
              {{ mdiPhone }}
            </v-icon>
            {{ $t('models.organization.phone') }}
          </p>
          <div class="pl-7">
            <span v-if="organization.phone">{{ organization.phone }}</span>
            <cite v-if="!organization.phone" class="text-disabled">
              {{ $t('common.noInformation') }}
            </cite>
          </div>
        </v-col>
        <v-col sm="12" md="6" lg="4">
          <p class="font-weight-bold mb-1">
            <v-icon size="small" start>
              {{ mdiDomain }}
            </v-icon>
            {{ $t('models.organization.company_registration_number') }}
          </p>
          <div class="pl-7">
            <span v-if="organization.company_registration_number">{{ organization.company_registration_number }}</span>
            <cite v-if="!organization.company_registration_number" class="text-disabled">
              {{ $t('common.noInformation') }}
            </cite>
          </div>
        </v-col>
      </v-row>

      <!-- Address, postal code and city -->
      <v-row>
        <v-col>
          <p class="font-weight-bold mb-1">
            <v-icon size="small" start>
              {{ mdiMapMarker }}
            </v-icon>
            {{ $t('models.organization.address') }}
          </p>
          <div class="pl-7">
            {{ organization.address }}<br>
            {{ organization.zipcode }} {{ organization.city }}
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import {
  mdiDotsVertical,
  mdiCodeBraces,
  mdiPencil,
  mdiRefresh,
  mdiDelete,
  mdiFormatListBulletedType,
  mdiAt,
  mdiCodeBrackets,
  mdiWeb,
  mdiPhone,
  mdiDomain,
  mdiMapMarker
} from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { safeUrl } from '~/services/html/safeHtml'

export default {
  name: 'OrganizationDescription',
  props: {
    organization: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      safeUrl,
      mdiDotsVertical,
      mdiCodeBraces,
      mdiPencil,
      mdiRefresh,
      mdiDelete,
      mdiFormatListBulletedType,
      mdiAt,
      mdiCodeBrackets,
      mdiWeb,
      mdiPhone,
      mdiDomain,
      mdiMapMarker
    }
  },

  data () {
    return {
      keyIsVisible: false,
      apiAccessKey: 'Clic to see key'
    }
  },

  methods: {
    getAccessKey () {
      if (this.keyIsVisible === true) { return }

      new OblykApi(this.$axios, this.$auth)
        .get(`/organizations/${this.organization.id}/api_access_token`)
        .then((resp) => {
          this.keyIsVisible = true
          this.apiAccessKey = resp.data.api_access_token
        })
    },

    refreshApiKey () {
      if (confirm(this.$t('components.organization.surToRefresh'))) {
        new OblykApi(this.$axios, this.$auth)
          .put(`/organizations/${this.organization.id}/refresh_api_access_token`)
          .then((resp) => {
            this.apiAccessKey = resp.data.api_access_token
          })
      }
    },

    deleteOrganization () {
      if (confirm(this.$t('components.organization.surToDelete'))) {
        new OblykApi(this.$axios, this.$auth)
          .delete(`/organizations/${this.organization.id}`)
          .then(() => {
            this.$auth.fetchUser()
            this.$backStack.leaveDeleted('/', 'organizationId')
          })
      }
    }
  }
}
</script>
