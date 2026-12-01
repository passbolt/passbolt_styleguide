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

/**
 * Build a quota dto.
 * @param {object} [data] The data to override
 * @returns {object}
 */
export const defaultQuotaDto = (data = {}) => ({
  key: "resources-add",
  domain: { key: "resources", title: "Resources" },
  title: "Active resources",
  quota: 2000,
  count: 500,
  ...data,
});

/**
 * Build a quota line as returned by the API.
 * @param {object} [data] The data to override
 * @returns {object}
 */
export const defaultQuotaApiDto = (data = {}) => ({
  key: "resources-add",
  title: "Active resources",
  domain_key: "resources",
  domain: { key: "resources", title: "Resources" },
  status: "pass",
  count: 500,
  maximum: 2000,
  quota: 25,
  help: [],
  ...data,
});
