import ActiveData from '@/models/ActiveData'
import Crag from '~/models/Crag'
import CragSector from '~/models/CragSector'

export default class RockBar extends ActiveData {
  toJSON () {
    return this._buildJsonObject(RockBar)
  }

  get className () {
    return 'RockBar'
  }

  get Crag () {
    return new Crag({ attributes: this.crag })
  }

  get CragSector () {
    return new CragSector({ attributes: this.crag_sector })
  }
}
