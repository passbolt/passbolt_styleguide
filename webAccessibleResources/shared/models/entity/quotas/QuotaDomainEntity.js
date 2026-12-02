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

import EntityV2 from "../abstract/entityV2";

const ENTITY_NAME = "QuotaDomain";

/**
 * The domain a quota belongs to, used to group the quotas, i.e. users.
 */
class QuotaDomainEntity extends EntityV2 {
  /**
   * Get quota domain entity schema
   * @returns {Object} schema
   */
  static getSchema() {
    return {
      type: "object",
      required: ["key", "title"],
      properties: {
        key: {
          type: "string",
          minLength: 1,
        },
        title: {
          type: "string",
          minLength: 1,
        },
      },
    };
  }

  /*
   * ==================================================
   * Dynamic properties getters
   * ==================================================
   */

  /**
   * Get the key, i.e. users
   * @returns {string}
   */
  get key() {
    return this._props.key;
  }

  /**
   * Get the title, i.e. Users
   * @returns {string}
   */
  get title() {
    return this._props.title;
  }

  /*
   * ==================================================
   * Static properties getters
   * ==================================================
   */

  /**
   * QuotaDomainEntity.ENTITY_NAME
   * @returns {string}
   */
  static get ENTITY_NAME() {
    return ENTITY_NAME;
  }
}

export default QuotaDomainEntity;
