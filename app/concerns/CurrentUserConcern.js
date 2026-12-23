
export const CurrentUserConcern = {
  computed: {
    currentUser () {
      return this.$auth.loggedIn ? this.$auth.user : null
    }
  }
}
