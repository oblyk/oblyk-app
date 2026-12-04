import ActiveData from '@/models/ActiveData'
import Crag from '@/models/Crag'
import CragRoute from '@/models/CragRoute'

export default class AscentCragRoute extends ActiveData {
  toJSON () {
    return this._buildJsonObject(AscentCragRoute)
  }

  get className () {
    return 'AscentCragRoute'
  }

  get path () {
    return `${this.CragRoute.path}/ascents/${this.id}`
  }

  get Crag () {
    return new Crag(this.crag)
  }

  get CragRoute () {
    const cragRoute = new CragRoute({ attributes: this.crag_route })
    cragRoute.crag = this.crag
    return cragRoute
  }
}
