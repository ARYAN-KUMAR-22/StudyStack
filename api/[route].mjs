import { handle } from '../backend/api.mjs'

export default {
  async fetch(request) {
    return handle(request)
  }
}
