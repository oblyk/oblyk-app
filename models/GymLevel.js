import ActiveData from '@/models/ActiveData'

export default class GymLevel extends ActiveData {
  toJSON () {
    return this._buildJsonObject(GymLevel)
  }

  get className () {
    return 'GymLevel'
  }
}
