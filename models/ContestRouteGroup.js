import ActiveData from '@/models/ActiveData'
import Gym from '~/models/Gym'

export default class ContestRouteGroup extends ActiveData {
  toJSON () {
    return this._buildJsonObject(ContestRouteGroup)
  }

  get className () {
    return 'ContestRouteGroup'
  }

  get path () {
    return `/gyms/${this.gym.id}/${this.gym.slug_name}/contests/${this.contest.id}/${this.contest.slug_name}`
  }

  get adminPath () {
    return `/gyms/${this.gym.id}/${this.gym.slug_name}/admins/contests/${this.contest.id}`
  }

  get Gym () {
    return new Gym({ attributes: this.gym })
  }
}
