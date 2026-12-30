// TEST STUB — records the permission calls the server would send to a real LiveKit SFU (no media, no network).
import fs from 'node:fs'
const log = entry => fs.appendFileSync(process.env.LK_STUB_LOG, `${JSON.stringify(entry)}\n`)
export const TrackSource = { UNKNOWN: 0, CAMERA: 1, MICROPHONE: 2, SCREEN_SHARE: 3, SCREEN_SHARE_AUDIO: 4 }
export class AccessToken {
  constructor(key, secret, options) { this.options = options }
  addGrant(grant) { this.grant = grant }
  async toJwt() { log({ call: 'token', identity: this.options?.identity, ttl: this.options?.ttl, grant: this.grant }); return 'stub-token' }
}
export class RoomServiceClient {
  async createRoom(options) { log({ call: 'createRoom', name: options?.name }); return {} }
  async updateParticipant(room, identity, update) { log({ call: 'updateParticipant', room, identity, sources: update?.permission?.canPublishSources, canPublish: update?.permission?.canPublish }); return {} }
  async removeParticipant(room, identity) { log({ call: 'removeParticipant', room, identity }); return {} }
  async deleteRoom(room) { log({ call: 'deleteRoom', room }); return {} }
  async listParticipants() { return [] }
}
