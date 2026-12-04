/**
 * Passbolt ~ Open source password manager for teams
 * Copyright (c) Passbolt SA (https://www.passbolt.com)
 *
 * Licensed under GNU Affero General Public License version 3 of the or any later version.
 * For full copyright and license information, please see the LICENSE.txt
 * Redistributions of files must retain the above copyright notice.
 *
 * @copyright     Copyright (c) Passbolt SA (https://www.passbolt.com)
 * @license       https://opensource.org/licenses/AGPL-3.0 AGPL License
 * @link          https://www.passbolt.com Passbolt(tm)
 * @since         5.19.0
 */

export const PASSKEY_GET_PENDING_REQUEST = "passbolt.passkey.get-pending-request";
export const PASSKEY_GET_TAB_PENDING_REQUESTS = "passbolt.passkey.get-tab-pending-requests";
export const PASSKEY_CREATE = "passbolt.passkey.create";
export const PASSKEY_AUTHENTICATE = "passbolt.passkey.authenticate";

export default class PasskeyServiceWorkerService {
  /**
   * @constructor
   * @param {port} port The browser extension background page / service worker port.
   */
  constructor(port) {
    this.port = port;
  }

  /**
   * Get a pending passkey request: the site and account of a create request, or the site and passkeys of a get
   * request.
   * @param {string} requestId The id of the request.
   * @returns {Promise<object>}
   */
  async getPendingRequest(requestId) {
    return this.port.request(PASSKEY_GET_PENDING_REQUEST, requestId);
  }

  /**
   * Get the passkey sign-ins the pages of a tab wait for.
   * @param {string} tabId The id of the tab.
   * @returns {Promise<Array<{id: string, rp_id: string, passkey_ids: Array<string>}>>}
   */
  async getTabPendingRequests(tabId) {
    return this.port.request(PASSKEY_GET_TAB_PENDING_REQUESTS, tabId);
  }

  /**
   * Save in passbolt the passkey a create request asks for.
   * @param {string} requestId The id of the create request.
   * @param {string} name The name the passkey resource is saved with.
   * @returns {Promise<void>}
   */
  async create(requestId, name) {
    await this.port.request(PASSKEY_CREATE, requestId, name);
  }

  /**
   * Answer a get request with a passkey: signs the site in.
   * @param {string} requestId The id of the get request.
   * @param {string} passkeyId The id of the passkey resource.
   * @returns {Promise<void>}
   */
  async authenticate(requestId, passkeyId) {
    await this.port.request(PASSKEY_AUTHENTICATE, requestId, passkeyId);
  }
}
