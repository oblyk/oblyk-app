import ActiveData from '@/models/ActiveData'

export default class Organization extends ActiveData {
  toJSON () {
    return this._buildJsonObject(Organization)
  }

  _find (id) {
    return this._apiFind(`/organizations/${id}`)
  }

  get className () {
    return 'Organization'
  }

  get path () {
    return `/organizations/${this.id}/${this.slug_name}`
  }
}
