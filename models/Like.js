import ActiveData from '@/models/ActiveData'

export default class Like extends ActiveData {
  toJSON () {
    return this._buildJsonObject(Like)
  }

  get className () {
    return 'Like'
  }

  get path () {
    return `/likes/${this.id}`
  }
}
