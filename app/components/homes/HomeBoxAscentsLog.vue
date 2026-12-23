<template>
  <v-row>
    <v-col class="align-self-center order-md-last" cols="12" md="6">
      <h2 class="text-headline-medium mb-3 font-weight-bold">
        {{ $t('home.ascents.title') }}
      </h2>
      <p class="mb-4" v-html="$t('home.ascents.body')" />
    </v-col>
    <v-col class="align-self-center" cols="12" md="6">
      <v-img
        width="576"
        height="290"
        src="/svg/homes/ascents-log.svg"
      />
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'HomeBoxAscentsLog'
}
</script>
