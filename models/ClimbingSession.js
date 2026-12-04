import ActiveData from '@/models/ActiveData'

export default class ClimbingSession extends ActiveData {
  toJSON () {
    return this._buildJsonObject(ClimbingSession)
  }

  _find (sessionDate) {
    return this._apiFind(`/current_users/climbing_sessions/${sessionDate}`)
  }

  get className () {
    return 'ClimbingSession'
  }

  get currentUserPath () {
    return `/home/climbing-sessions/${this.session_date}`
  }
}
