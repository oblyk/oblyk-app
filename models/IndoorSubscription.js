import ActiveData from '@/models/ActiveData'

export default class IndoorSubscription extends ActiveData {
  toJSON () {
    return this._buildJsonObject(IndoorSubscription)
  }

  get className () {
    return 'IndoorSubscription'
  }

  get path () {
    return `/gyms/${this.gym.id}/${this.gym.slug_name}/admins/indoor-subscriptions/${this.id}`
  }
}
