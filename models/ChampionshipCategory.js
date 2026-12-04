import ActiveData from '@/models/ActiveData'

export default class ChampionshipCategory extends ActiveData {
  toJSON () {
    return this._buildJsonObject(ChampionshipCategory)
  }

  get className () {
    return 'ChampionshipCategory'
  }
}
