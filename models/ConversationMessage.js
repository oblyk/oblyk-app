import ActiveData from '@/models/ActiveData'
import User from '@/models/User'

export default class ConversationMessage extends ActiveData {
  toJSON () {
    return this._buildJsonObject(ConversationMessage)
  }

  get className () {
    return 'ConversationMessage'
  }

  get user () {
    return new User(this.creator)
  }
}
