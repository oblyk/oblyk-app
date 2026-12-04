import ActiveData from '@/models/ActiveData'
import User from '~/models/User'

export default class LocalityUser extends ActiveData {
  toJSON () {
    return this._buildJsonObject(LocalityUser)
  }

  get className () {
    return 'LocalityUser'
  }

  get path () {
    return `/home/locality_users/${this.id}`
  }

  get User () {
    return new User({ attributes: this.user })
  }
}
