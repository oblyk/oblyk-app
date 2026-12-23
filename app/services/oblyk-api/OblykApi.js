import Jsona from 'jsona'
import { AppEnv } from '~/services/app-env/AppEnv'

class OblykApi {
  constructor (axios, auth) {
    this.axios = axios
    this.auth = auth
    this.apiAccessToken = AppEnv.apiAccessToken
    this.abortController = null
  }

  get (url, params = {}, options = {}) {
    return this.exec('GET', url, params, options)
  }

  put (url, data = {}, options = {}) {
    return this.exec('PUT', url, data, options)
  }

  post (url, data = {}, options = {}) {
    return this.exec('POST', url, data, options)
  }

  delete (url, data = {}, options = {}) {
    return this.exec('DELETE', url, data, options)
  }

  exec (method, url, data = {}, options = {}) {
    return new Promise((resolve, reject) => {
      const requestOptions = this.mergeOptions(options)

      const request = {
        url: `${AppEnv.apiUrl}/api/v1${url}${requestOptions.format}`,
        headers: {
          Authorization: this.auth.loggedIn ? this.auth.$storage.getUniversal('_token.local') : null,
          HttpApiAccessToken: this.apiAccessToken,
          ...requestOptions.headers
        },
        method
      }

      if (method === 'GET') {
        request.params = data
      } else {
        request.data = requestOptions.multipart && !(data instanceof FormData)
          ? this.toFormData(data)
          : data
      }

      if (requestOptions.responseType) {
        request.responseType = requestOptions.responseType
      }

      if (requestOptions.onUploadProgress) {
        request.onUploadProgress = requestOptions.onUploadProgress
      }

      // Cancelable request: an AbortController is attached to it (cancelApiRequest() aborts it)
      if (requestOptions.cancelable) {
        this.abortController = new AbortController()
        request.signal = this.abortController.signal
      }

      this.axios
        .request(request)
        .then((response) => {
          if (response.data?.json_type === 'jsonapi.org') {
            resolve({
              data: new Jsona().deserialize(response.data),
              meta: response.data.meta
            })
          } else {
            resolve(response)
          }
        })
        .catch((error) => {
          reject(error)
        })
    })
  }

  cancelApiRequest () {
    if (this.abortController) {
      this.abortController.abort()
    }
  }

  // Convert nested object to FormData with Rails bracket notation
  // ex: { user: { avatar: file } } => user[avatar]=file
  toFormData (data, formData = new FormData(), parentKey = null) {
    if (data === null || data === undefined) {
      return formData
    }

    if (data instanceof Blob) {
      formData.append(parentKey, data)
    } else if (Array.isArray(data)) {
      data.forEach((value) => {
        this.toFormData(value, formData, `${parentKey}[]`)
      })
    } else if (typeof data === 'object' && !(data instanceof Date)) {
      Object.keys(data).forEach((key) => {
        this.toFormData(data[key], formData, parentKey ? `${parentKey}[${key}]` : key)
      })
    } else {
      formData.append(parentKey, data instanceof Date ? data.toISOString() : String(data))
    }

    return formData
  }

  mergeOptions (options) {
    const defaultOptions = {
      cancelable: false,
      multipart: false,
      format: '.json'
    }
    return { ...defaultOptions, ...options }
  }
}

export default OblykApi
