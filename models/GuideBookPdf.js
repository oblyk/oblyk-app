import ActiveData from '@/models/ActiveData'

export default class GuideBookPdf extends ActiveData {
  toJSON () {
    return this._buildJsonObject(GuideBookPdf)
  }

  _find (id) {
    return this._apiFind(`/public/guide_book_pdfs/${id}`)
  }

  get className () {
    return 'GuideBookPdf'
  }

  get path () {
    return `/guide-book-pdfs/${this.id}`
  }

  get url () {
    return this.pdf_file
  }
}
