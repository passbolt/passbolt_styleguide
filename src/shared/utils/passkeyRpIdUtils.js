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
import { PASSKEY_RP_ID_MAX_LENGTH, PASSKEY_RP_ID_REGEXP } from "../constants/passkey.const";

/**
 * Check that a relying party id can be stored in a passkey resource.
 * @param {string} rpId
 * @returns {boolean}
 */
export const isValidPasskeyRpId = (rpId) =>
  typeof rpId === "string" && rpId.length <= PASSKEY_RP_ID_MAX_LENGTH && PASSKEY_RP_ID_REGEXP.test(rpId);

/**
 * Check that a passkey of the relying party id belongs to the site of a page: the host of the page is the relying
 * party id or one of its subdomains.
 * @param {string} rpId The relying party id of the passkey.
 * @param {string} url The url of the page.
 * @returns {boolean}
 */
export const isRpIdOfUrl = (rpId, url) => {
  if (typeof rpId !== "string" || !URL.canParse(url)) {
    return false;
  }
  const host = new URL(url).hostname;
  return host === rpId || host.endsWith(`.${rpId}`);
};
