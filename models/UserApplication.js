import ActiveData from '@/models/ActiveData'

export default class UserApplication extends ActiveData {
  toJSON () {
    return this._buildJsonObject(UserApplication)
  }

  get className () {
    return 'UserApplication'
  }
}
