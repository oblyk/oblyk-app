<template>
  <div class="text-right">
    <v-btn
      color="red-lighten-2"
      variant="tonal"
      to="/delete-account"
    >
      {{ $t('components.user.deleteMyAccount') }}
    </v-btn>
  </div>
</template>

<script>
export default {
  name: 'DeleteUserForm',
  props: {
    user: {
      type: Object,
      default: null
    }
  }
}
</script>
