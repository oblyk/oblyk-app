import BaseApi from '~/services/oblyk-api/BaseApi'

class CurrentUserApi extends BaseApi {
  favoriteGyms (page = 1, perPage = 25) {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/favorite_gyms.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      params: {
        page,
        per_page: perPage
      }
    })
  }

  favoriteCrags (page = 1) {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/favorite_crags.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      params: {
        page
      }
    })
  }

  subscribes (page = 1) {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/subscribes.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      params: { page }
    })
  }

  likes () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/likes.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  upcomingContests () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/upcoming_contests.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  followers (page = 1) {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/followers.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      params: { page }
    })
  }

  waitingFollowers () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/waiting_followers.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  ascendedCragsGeoJson (minimalistic = true) {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/ascended_crags_geo_json.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      params: {
        minimalistic
      }
    })
  }

  tickList () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/tick_lists.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  projects () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/projects.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  library () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/library.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  libraryFigures () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/library_figures.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  ascentsWithoutGuides () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/ascents_without_guides.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  newGuideBooksVersion () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/new_guide_books_version.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  subscribeToNewsletter () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/subscribe_to_newsletter.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  update (data) {
    return this.axios.request({
      method: 'PUT',
      url: `${this.baseUrl}/current_users.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      data: {
        user: data
      }
    })
  }

  updatePassword (data) {
    return this.axios.request({
      method: 'PUT',
      url: `${this.baseUrl}/current_users/update_password.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      data: {
        user: data
      }
    })
  }

  delete () {
    return this.axios.request({
      method: 'DELETE',
      url: `${this.baseUrl}/current_users.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  acceptSubscribes (userId) {
    return this.axios.request({
      method: 'POST',
      url: `${this.baseUrl}/current_users/accept_followers.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      data: {
        user_id: userId
      }
    })
  }

  rejectSubscribes (userId) {
    return this.axios.request({
      method: 'DELETE',
      url: `${this.baseUrl}/current_users/reject_followers.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      data: {
        user_id: userId
      }
    })
  }

  partnerFigures () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/partner_figures.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  partnerAroundLocalities (filters, newSince, page = 1) {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/partner_around_localities.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      params: {
        level: filters.level,
        climbing_type: filters.climbingType,
        new_since: newSince,
        page
      }
    })
  }

  partnerChecked () {
    return this.axios.request({
      method: 'PUT',
      url: `${this.baseUrl}/current_users/partner_checked.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  gymAdministrators () {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/gym_administrators.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      }
    })
  }

  switchEmailReport (gymAdministratorId) {
    return this.axios.request({
      method: 'PUT',
      url: `${this.baseUrl}/current_users/switch_email_report.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      data: {
        gym_administrator: {
          id: gymAdministratorId
        }
      }
    })
  }

  suggestedFriends (page, perPage = 25) {
    return this.axios.request({
      method: 'GET',
      url: `${this.baseUrl}/current_users/suggested_friends.json`,
      headers: {
        Authorization: this.authToken(),
        HttpApiAccessToken: this.apiAccessToken
      },
      params: {
        page,
        per_page: perPage
      }
    })
  }
}
export default CurrentUserApi
