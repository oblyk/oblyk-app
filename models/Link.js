import ActiveData from '@/models/ActiveData'

export default class Link extends ActiveData {
  toJSON () {
    return this._buildJsonObject(Link)
  }

  _find (id) {
    return this._apiFind(`/links/${id}`)
  }

  get className () {
    return 'Link'
  }

  get path () {
    return `/links/${this.id}`
  }
}
