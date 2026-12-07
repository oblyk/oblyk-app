<!-- Port Vuetify 4 : text--disabled → text-disabled, red--text text--lighten-1 → text-red-lighten-1 -->
<template>
  <p class="font-weight-regular text-disabled">
    <span class="text-red-lighten-1">*</span> {{ $t('common.requiredFields') }}
  </p>
</template>

<script>
export default {
  name: 'RequiredExplained'
}
</script>
