<template>
  <v-row>
    <v-col class="align-self-center order-md-last" cols="12" md="6">
      <h3 class="text-headline-medium mb-3 font-weight-bold">
        {{ $t('home.supportUs.title') }}
      </h3>
      <p class="mb-4" v-html="$t('home.supportUs.body1')" />
      <p class="mb-4" v-html="$t('home.supportUs.body2')" />
      <p class="mb-4" v-html="$t('home.supportUs.body3')" />
      <p class="text-right mb-4">
        <v-btn
          elevation="0"
          color="primary"
          to="/support-us?back_to=/oblyk"
        >
          {{ $t('home.supportUs.action') }}
        </v-btn>
      </p>
    </v-col>
    <v-col class="align-self-center" cols="12" md="6">
      <v-img
        width="576"
        height="254"
        src="/svg/homes/help.svg"
      />
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'HomeBoxHelp'
}
</script>
