<template>
  <v-row>
    <v-col class="align-self-center" cols="12" md="6">
      <h2 class="text-headline-medium mb-3 font-weight-bold">
        {{ $t('home.crags.title') }}
      </h2>
      <p class="mb-4" v-html="$t('home.crags.body')" />
      <p class="text-right mb-4">
        <v-btn
          elevation="0"
          color="primary"
          to="/find/crags?back_to=/oblyk"
        >
          {{ $t('home.crags.action') }}
        </v-btn>
      </p>
    </v-col>
    <v-col class="align-self-center" cols="12" md="6">
      <v-img
        width="576"
        height="285"
        src="/svg/homes/crags-info.svg"
      />
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'HomeBoxCragInfo'
}
</script>
