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
import QuotaCollection from "../../../models/entity/quotas/QuotaCollection";

export const FIND_QUOTAS = "passbolt.quotas.find";

export default class QuotasServiceWorkerService {
  /**
   * @constructor
   * @param {port} port The browser extension background page / service worker port.
   */
  constructor(port) {
    this.port = port;
  }

  /**
   * Find the organisation quotas and their usage.
   * @returns {Promise<QuotaCollection>}
   */
  async find() {
    const quotasDto = await this.port.request(FIND_QUOTAS);
    return new QuotaCollection(quotasDto);
  }
}
