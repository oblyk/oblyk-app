import OblykApi from '~/services/oblyk-api/OblykApi'

export default class ActiveData {
  constructor ({ axios, auth, attributes = {} }) {
    this.axios = axios
    this.auth = auth
    if (attributes) {
      this._buildData(attributes)
    }
  }

  _buildData (attributes) {
    this.attributes = attributes
    for (const attribute in (attributes || {})) {
      this[attribute] = attributes[attribute]
    }
  }

  _buildJsonObject (Class) {
    const properties = {}
    for (const method of Object.getOwnPropertyNames(Class.prototype)) {
      if (method !== 'constructor' && method !== 'toJSON' && !method.match(/^_/)) {
        properties[method] = this[method]
      }
    }
    return {
      ...this.attributes,
      ...properties
    }
  }

  _apiFind (url) {
    return new OblykApi(this.axios, this.auth)
      .get(url)
      .then((resp) => {
        this._buildData(resp.data)
        return this
      })
  }
}
