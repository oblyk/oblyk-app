import ActiveData from '@/models/ActiveData'

export default class GymThreeDAsset extends ActiveData {
  toJSON () {
    return this._buildJsonObject(GymThreeDAsset)
  }

  get className () {
    return 'GymThreeDAsset'
  }
}
