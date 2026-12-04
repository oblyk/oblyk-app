import ActiveData from '@/models/ActiveData'

export default class GymOpeningSheet extends ActiveData {
  toJSON () {
    return this._buildJsonObject(GymOpeningSheet)
  }

  get className () {
    return 'GymOpeningSheet'
  }

  get path () {
    return `/gyms/${this.gym.id}/${this.gym.slug_name}/admins/opening-sheets/${this.id}`
  }
}
