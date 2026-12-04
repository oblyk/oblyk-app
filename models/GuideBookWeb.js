import ActiveData from '@/models/ActiveData'

export default class GuideBookWeb extends ActiveData {
  toJSON () {
    return this._buildJsonObject(GuideBookWeb)
  }

  _find (id) {
    return this._apiFind(`/public/guide_book_webs/${id}`)
  }

  get className () {
    return 'GuideBookWeb'
  }

  get path () {
    return `/guide-book-webs/${this.id}`
  }
}
