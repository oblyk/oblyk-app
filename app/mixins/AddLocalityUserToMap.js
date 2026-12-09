import OblykApi from '~/services/oblyk-api/OblykApi'

export const AddLocalityUserToMap = {
  data () {
    return {
      localityUsers: []
    }
  },

  mounted () {
    if (this.$auth.loggedIn) {
      this.getLocalityUsers()
    }
  },

  methods: {
    getLocalityUsers () {
      new OblykApi(this.$axios, this.$auth)
        .get('/locality_users', { only_active: true })
        .then((resp) => {
          this.localityUsers = resp.data
        })
    }
  }
}
