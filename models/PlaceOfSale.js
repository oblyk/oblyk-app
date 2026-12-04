import ActiveData from '@/models/ActiveData'

export default class PlaceOfSale extends ActiveData {
  toJSON () {
    return this._buildJsonObject(PlaceOfSale)
  }

  _find (GuideBookPaperId, id) {
    return this._apiFind(`/public/guide_book_papers/${GuideBookPaperId}/place_of_sales/${id}`)
  }

  get className () {
    return 'PlaceOfSale'
  }
}
