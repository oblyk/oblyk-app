import ActiveData from '@/models/ActiveData'

export default class ColorSystem extends ActiveData {
  toJSON () {
    return this._buildJsonObject(ColorSystem)
  }

  get className () {
    return 'ColorSystem'
  }

  get path () {
    return `/color-systems/${this.id}`
  }
}
