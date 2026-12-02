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
import EntityValidationError from "../abstract/entityValidationError";
import QuotaDomainEntity from "./QuotaDomainEntity";

const ENTITY_NAME = "Quota";
const QUOTA_KEY_MAX_LENGTH = 255;
const QUOTA_TITLE_MAX_LENGTH = 255;
export const QUOTA_KEY_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const QUOTA_STATUS_PASS = "pass";
export const QUOTA_STATUS_WARNING = "warning";
export const QUOTA_STATUS_ERROR = "error";
export const QUOTA_WARNING_RATIO = 0.8;

/**
 * A quota line: its limit (quota) and its current usage (count).
 */
class QuotaEntity extends EntityV2 {
  /**
   * Get quota entity schema
   * @returns {Object} schema
   */
  static getSchema() {
    return {
      type: "object",
      required: ["key", "domain", "title", "quota", "count"],
      properties: {
        key: {
          type: "string",
          minLength: 1,
          maxLength: QUOTA_KEY_MAX_LENGTH,
          pattern: QUOTA_KEY_REGEX,
        },
        domain: QuotaDomainEntity.getSchema(),
        title: {
          type: "string",
          minLength: 1,
          maxLength: QUOTA_TITLE_MAX_LENGTH,
        },
        description: {
          type: "string",
          minLength: 1,
        },
        quota: {
          type: "integer",
          minimum: 0,
        },
        count: {
          type: "integer",
          minimum: 0,
        },
      },
    };
  }

  /**
   * @inheritDoc
   */
  static get associations() {
    return {
      domain: QuotaDomainEntity,
    };
  }

  /**
   * @inheritDoc
   * The schema accepts a null domain as an object, it is rejected here once the associations are created.
   * @throws {EntityValidationError} If the domain is missing.
   */
  validateBuildRules() {
    if (!this._domain) {
      const error = new EntityValidationError();
      error.addError("domain", "required", "The domain is required.");
      throw error;
    }
  }

  /**
   * Create a quota from an API quota line, keeping only the entity fields.
   * @param {object} dto The API quota line
   * @returns {QuotaEntity}
   */
  static createFromApi(dto) {
    const quotaDto = {
      key: dto.key,
      domain: dto.domain,
      title: dto.title,
      quota: dto.quota,
      count: dto.count,
    };
    if (dto.description) {
      quotaDto.description = dto.description;
    }
    return new QuotaEntity(quotaDto);
  }

  /**
   * Return a DTO ready to be sent to API or content code
   * @returns {object}
   */
  toDto() {
    const result = Object.assign({}, this._props);
    if (this._domain) {
      result.domain = this._domain.toDto();
    }
    return result;
  }

  /**
   * Customizes JSON stringification behavior, the collection clones its entities with it.
   * @returns {object}
   */
  toJSON() {
    return this.toDto();
  }

  /*
   * ==================================================
   * Dynamic properties getters
   * ==================================================
   */

  /**
   * Get the key, i.e. users-add
   * @returns {string}
   */
  get key() {
    return this._props.key;
  }

  /**
   * Get the domain the quota belongs to
   * @returns {QuotaDomainEntity}
   */
  get domain() {
    return this._domain;
  }

  /**
   * Get the title
   * @returns {string}
   */
  get title() {
    return this._props.title;
  }

  /**
   * Get the description
   * @returns {string|null}
   */
  get description() {
    return this._props.description || null;
  }

  /**
   * Get the limit
   * @returns {number}
   */
  get quota() {
    return this._props.quota;
  }

  /**
   * Get the current count
   * @returns {number}
   */
  get count() {
    return this._props.count;
  }

  /**
   * Get the number of records that can still be added
   * @returns {number}
   */
  get remaining() {
    return Math.max(0, this.quota - this.count);
  }

  /**
   * Get the usage in percent, capped to 100
   * @returns {number}
   */
  get percent() {
    if (this.quota === 0) {
      return 100;
    }
    return Math.min(100, Math.floor((this.count * 100) / this.quota));
  }

  /**
   * Is the quota reached
   * @returns {boolean}
   */
  get isReached() {
    return this.count >= this.quota;
  }

  /**
   * Get the status: error when reached, warning from 80%, pass otherwise
   * @returns {string}
   */
  get status() {
    if (this.isReached) {
      return QUOTA_STATUS_ERROR;
    }
    if (this.count >= this.quota * QUOTA_WARNING_RATIO) {
      return QUOTA_STATUS_WARNING;
    }
    return QUOTA_STATUS_PASS;
  }

  /*
   * ==================================================
   * Static properties getters
   * ==================================================
   */

  /**
   * QuotaEntity.ENTITY_NAME
   * @returns {string}
   */
  static get ENTITY_NAME() {
    return ENTITY_NAME;
  }
}

export default QuotaEntity;
