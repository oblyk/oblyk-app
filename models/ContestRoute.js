import ActiveData from '@/models/ActiveData'

export default class ContestRoute extends ActiveData {
  toJSON () {
    return this._buildJsonObject(ContestRoute)
  }

  get className () {
    return 'ContestRoute'
  }

  get path () {
    return `/gyms/${this.gym.id}/${this.gym.slug_name}/contests/${this.contest.id}/${this.contest.slug_name}/routes/${this.id}`
  }

  get adminPath () {
    return `/gyms/${this.gym.id}/${this.gym.slug_name}/admins/contests/${this.contest.id}/routes/${this.id}`
  }
}
