import ActiveData from '@/models/ActiveData'

export default class GymBillingAccount extends ActiveData {
  toJSON () {
    return this._buildJsonObject(GymBillingAccount)
  }

  get className () {
    return 'GymBillingAccount'
  }

  get path () {
    return `/gyms/${this.gym.id}/${this.gym.slug_name}/admins/gym-billing-accounts/${this.id}`
  }
}
