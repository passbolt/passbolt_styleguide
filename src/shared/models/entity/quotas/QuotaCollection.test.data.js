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

import { defaultQuotaApiDto, defaultQuotaDto } from "./QuotaEntity.test.data";

const DOMAIN_TITLES = { users: "Users", groups: "Groups", resources: "Resources" };

/**
 * Build a quota dto of a domain.
 * @param {string} domain users|groups|resources
 * @param {string} action add|delete
 * @param {object} [data] The data to override
 * @returns {object}
 */
export const quotaDto = (domain, action, data = {}) =>
  defaultQuotaDto({
    key: `${domain}-${action}`,
    domain: { key: domain, title: DOMAIN_TITLES[domain] },
    title: `${action === "add" ? "Active" : "Deleted"} ${domain}`,
    ...data,
  });

/**
 * Build the quotas of an organisation, all below 80%.
 * @returns {Array<object>}
 */
export const defaultQuotasDto = () => [
  quotaDto("users", "add", { quota: 10, count: 2 }),
  quotaDto("users", "delete", { quota: 10, count: 0 }),
  quotaDto("groups", "add", { quota: 10, count: 1 }),
  quotaDto("groups", "delete", { quota: 10, count: 0 }),
  quotaDto("resources", "add", { quota: 2000, count: 500 }),
  quotaDto("resources", "delete", { quota: 2000, count: 100 }),
];

/**
 * Build the quotas of an organisation as returned by the API.
 * @returns {Array<object>}
 */
export const defaultQuotasApiDto = () =>
  defaultQuotasDto().map(({ quota, ...dto }) =>
    defaultQuotaApiDto({
      ...dto,
      domain_key: dto.domain.key,
      maximum: quota,
      quota: Math.floor((dto.count * 100) / quota),
    }),
  );
