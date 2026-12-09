<template>
  <v-btn
    color="red-lighten-2"
    variant="outlined"
    to="/delete-account"
  >
    {{ $t('components.user.deleteMyAccount') }}
  </v-btn>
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
