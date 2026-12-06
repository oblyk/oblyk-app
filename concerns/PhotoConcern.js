import OblykApi from '~/services/oblyk-api/OblykApi'

export const PhotoConcern = {
  data () {
    return {
      photo: null
    }
  },

  async fetch () {
    this.photo = await new OblykApi(this.$axios, this.$auth)
      .get(`/photos/${this.$route.params.photoId}`)
      .then((resp) => { return resp.data })
  }
}
