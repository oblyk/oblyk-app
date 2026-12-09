<template>
  <v-row>
    <v-col class="align-self-center" cols="12" md="6">
      <h2 class="text-headline-medium mb-3 font-weight-bold">
        {{ $t('home.indoor.title') }}
      </h2>
      <p class="mb-4" v-html="$t('home.indoor.body')" />
      <p class="mb-4" v-html="$t('home.indoor.body2')" />
      <p class="text-right mb-4">
        <v-btn
          elevation="0"
          color="primary"
          to="/about/indoor?back_to=/oblyk"
        >
          {{ $t('home.indoor.action') }}
        </v-btn>
      </p>
    </v-col>
    <v-col class="align-self-center" cols="12" md="6">
      <v-img
        width="576"
        height="268"
        src="/svg/homes/indoor-home.svg"
      />
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'HomeBoxIndoor'
}
</script>
