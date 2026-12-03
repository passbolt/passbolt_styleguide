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

import EntityV2Collection from "../abstract/entityV2Collection";
import QuotaEntity, { QUOTA_STATUS_ERROR, QUOTA_STATUS_WARNING } from "./QuotaEntity";

const ENTITY_NAME = "Quotas";

export const QUOTA_EXCEEDED_ERROR_CODE = "QUOTA_EXCEEDED";
export const PARTIAL_IMPORT_CANCELLED_ERROR_CODE = "PARTIAL_IMPORT_CANCELLED";

export const QUOTA_OPERATIONS = {
  IMPORT_RESOURCES: "import-resources",
  CREATE_RESOURCE: "create-resource",
  DELETE_RESOURCE: "delete-resource",
  CREATE_USER: "create-user",
  DELETE_USER: "delete-user",
  CREATE_GROUP: "create-group",
  DELETE_GROUP: "delete-group",
};

export const OPERATION_QUOTA_KEYS = {
  [QUOTA_OPERATIONS.IMPORT_RESOURCES]: "resources-add",
  [QUOTA_OPERATIONS.CREATE_RESOURCE]: "resources-add",
  [QUOTA_OPERATIONS.DELETE_RESOURCE]: "resources-delete",
  [QUOTA_OPERATIONS.CREATE_USER]: "users-add",
  [QUOTA_OPERATIONS.DELETE_USER]: "users-delete",
  [QUOTA_OPERATIONS.CREATE_GROUP]: "groups-add",
  [QUOTA_OPERATIONS.DELETE_GROUP]: "groups-delete",
};

class QuotaCollection extends EntityV2Collection {
  /**
   * @inheritDoc
   */
  get entityClass() {
    return QuotaEntity;
  }

  /**
   * @inheritDoc
   * @throws {EntityValidationError} Build Rule: Ensure all items in the collection are unique by key.
   */
  constructor(dtos = [], options = {}) {
    super(dtos, options);
  }

  /*
   * ==================================================
   * Validation
   * ==================================================
   */

  /**
   * Get quota collection schema
   * @returns {Object} schema
   */
  static getSchema() {
    return {
      type: "array",
      items: QuotaEntity.getSchema(),
    };
  }

  /**
   * @inheritDoc
   * @param {Set} [options.uniqueKeysSetCache] A set of unique keys.
   * @throws {EntityValidationError} If a quota already exists with the same key.
   */
  validateBuildRules(item, options = {}) {
    this.assertNotExist("key", item._props.key, { haystackSet: options?.uniqueKeysSetCache });
  }

  /**
   * @inheritDoc
   */
  pushMany(data, entityOptions = {}, options = {}) {
    const uniqueKeysSetCache = new Set(this.extract("key"));

    const onItemPushed = (item) => {
      uniqueKeysSetCache.add(item._props.key);
    };

    options = {
      onItemPushed: onItemPushed,
      validateBuildRules: { ...options?.validateBuildRules, uniqueKeysSetCache },
      ...options,
    };

    super.pushMany(data, entityOptions, options);
  }

  /**
   * Create a collection from the API quota lines. The lines without a limit are not quotas and are dropped.
   * @param {Array<object>} dtos The API quota lines
   * @returns {QuotaCollection}
   */
  static createFromApi(dtos = []) {
    const quotas = dtos.filter((dto) => typeof dto?.quota === "number").map((dto) => QuotaEntity.createFromApi(dto));
    return new QuotaCollection(quotas);
  }

  /*
   * ==================================================
   * Finders
   * ==================================================
   */

  /**
   * Get a quota given its key
   * @param {string} key The quota key, i.e. users-add
   * @returns {QuotaEntity|null}
   */
  getByKey(key) {
    return this._items.find((quota) => quota.key === key) || null;
  }

  /**
   * Is the operation on the given number of records blocked by its quota. An operation without quota is never blocked.
   * @param {string} operation One of QUOTA_OPERATIONS
   * @param {number} [count=1] The number of records the operation affects
   * @returns {boolean}
   */
  isOperationBlocked(operation, count = 1) {
    const quota = this.getByKey(OPERATION_QUOTA_KEYS[operation]);
    return Boolean(quota) && count > quota.remaining;
  }

  /**
   * Get the worst status among the quotas.
   * @returns {string|null} error if a quota is reached, warning if one is above 80%, null otherwise
   */
  getAlertStatus() {
    const statuses = this._items.map((quota) => quota.status);
    if (statuses.includes(QUOTA_STATUS_ERROR)) {
      return QUOTA_STATUS_ERROR;
    }
    return statuses.includes(QUOTA_STATUS_WARNING) ? QUOTA_STATUS_WARNING : null;
  }

  /*
   * ==================================================
   * Static methods
   * ==================================================
   */

  /**
   * Is the error a quota exceeded API error.
   * @param {Error|object} error The error
   * @returns {boolean}
   */
  static isQuotaExceededError(error) {
    return error?.data?.body?.code === QUOTA_EXCEEDED_ERROR_CODE;
  }

  /**
   * Get the operation rejected by a quota exceeded API error.
   * An import cannot be told apart from a creation, the import callers handle their own case.
   * @param {Error|object} error The quota exceeded error
   * @returns {string|undefined} One of QUOTA_OPERATIONS
   */
  static getOperationFromError(error) {
    const { entity, state } = error?.data?.body || {};
    const key = `${entity}-${state === "deleted" ? "delete" : "add"}`;
    return Object.keys(OPERATION_QUOTA_KEYS).find(
      (operation) => operation !== QUOTA_OPERATIONS.IMPORT_RESOURCES && OPERATION_QUOTA_KEYS[operation] === key,
    );
  }

  /*
   * ==================================================
   * Static getters
   * ==================================================
   */

  /**
   * QuotaCollection.ENTITY_NAME
   * @returns {string}
   */
  static get ENTITY_NAME() {
    return ENTITY_NAME;
  }
}

export default QuotaCollection;
