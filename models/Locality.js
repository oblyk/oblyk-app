import ActiveData from '@/models/ActiveData'

export default class Locality extends ActiveData {
  toJSON () {
    return this._buildJsonObject(Locality)
  }

  get className () {
    return 'Locality'
  }

  get path () {
    return `/localities/${this.id}`
  }
}
