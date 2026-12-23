<template>
  <v-row>
    <v-col class="align-self-center" cols="12" md="6">
      <h3 class="text-headline-medium mb-3 font-weight-bold">
        {{ $t('home.developer.title') }}
      </h3>
      <p class="mb-4" v-html="$t('home.developer.body1')" />
      <p class="mb-4" v-html="$t('home.developer.body2')" />
      <p class="mb-4" v-html="$t('home.developer.body3')" />
      <p class="text-right mb-4">
        <v-btn
          elevation="0"
          color="primary"
          to="/api-and-developers?back_to=/oblyk"
        >
          {{ $t('home.developer.action') }}
        </v-btn>
      </p>
    </v-col>
    <v-col class="align-self-center" cols="12" md="6">
      <v-img
        width="576"
        height="249"
        src="/svg/support-us.svg"
      />
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'HomeBoxDeveloper'
}
</script>
