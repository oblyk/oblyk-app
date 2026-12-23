const NOMINATIM_URL = 'https://nominatim.openstreetmap.org'
const CONTACT_EMAIL = 'ekip@oblyk.org'

class OsmNominatim {
  constructor () {
    this.searchAbortController = null
  }

  cancelSearch () {
    if (this.searchAbortController) { this.searchAbortController.abort() }
  }

  async request (path, params, signal = undefined) {
    const query = new URLSearchParams({ ...params, email: CONTACT_EMAIL })
    const response = await fetch(`${NOMINATIM_URL}${path}?${query}`, { method: 'GET', signal })
    if (!response.ok) {
      throw new Error(`Nominatim error ${response.status} on ${path}`)
    }
    return { data: await response.json() }
  }

  reverseGeocoding (latitude, longitude) {
    return this.request('/reverse', {
      format: 'json',
      lat: latitude,
      lon: longitude,
      zoom: '18',
      addressdetails: '18'
    })
  }

  search (query) {
    this.searchAbortController = new AbortController()

    return this.request(
      '/search',
      {
        city: query,
        format: 'json',
        addressdetails: 1
      },
      this.searchAbortController.signal
    )
  }
}
export default OsmNominatim
