import ActiveData from '@/models/ActiveData'

export default class GymThreeDElement extends ActiveData {
  toJSON () {
    return this._buildJsonObject(GymThreeDElement)
  }

  get className () {
    return 'GymThreeDElement'
  }
}
