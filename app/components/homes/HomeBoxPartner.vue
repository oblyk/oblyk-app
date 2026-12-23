<template>
  <v-row>
    <v-col class="align-self-center" cols="12" md="6">
      <h2 class="text-headline-medium mb-3 font-weight-bold">
        {{ $t('home.partner.title') }}
      </h2>
      <p class="mb-4" v-html="$t('home.partner.body')" />
      <p class="text-right mb-4">
        <v-btn
          elevation="0"
          color="primary"
          to="/about/partner-search?back_to=/oblyk"
        >
          {{ $t('home.partner.action') }}
        </v-btn>
      </p>
    </v-col>
    <v-col class="align-self-center" cols="12" md="6">
      <v-img
        width="576"
        height="268"
        src="/svg/homes/partner.svg"
      />
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'HomeBoxPartner'
}
</script>
