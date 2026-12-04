import ActiveData from '@/models/ActiveData'
import Gym from '@/models/Gym'
import GymRoute from '@/models/GymRoute'
import User from '@/models/User'

export default class AscentGymRoute extends ActiveData {
  toJSON () {
    return this._buildJsonObject(AscentGymRoute)
  }

  get className () {
    return 'AscentGymRoute'
  }

  get path () {
    return `${this.GymRoute.path}/ascents/${this.id}`
  }

  get Gym () {
    return new Gym({ attributes: this.gym })
  }

  get GymRoute () {
    const gymRoute = new GymRoute({ attributes: this.gym_route })
    gymRoute.gym = this.gym
    return gymRoute
  }

  get User () {
    return new User({ attributes: this.user })
  }
}
