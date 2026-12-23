<template>
  <v-row>
    <v-col class="align-self-center order-md-last" cols="12" md="6">
      <h2 class="text-headline-medium mb-3 font-weight-bold">
        {{ $t('home.oblykAndGuide.title') }}
      </h2>
      <p class="mb-4" v-html="$t('home.oblykAndGuide.body1')" />
      <p class="mb-4" v-html="$t('home.oblykAndGuide.body2')" />
      <p class="text-right mb-4">
        <v-btn
          elevation="0"
          color="primary"
          to="/guide-books/features?back_to=/oblyk"
        >
          {{ $t('home.oblykAndGuide.action') }}
        </v-btn>
      </p>
    </v-col>
    <v-col class="align-self-center" cols="12" md="6">
      <v-img
        width="576"
        height="244"
        src="/svg/homes/guide-book.svg"
      />
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'HomeBoxGuideBook'
}
</script>
