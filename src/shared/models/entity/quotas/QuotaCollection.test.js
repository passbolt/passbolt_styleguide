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

import EntitySchema from "../abstract/entitySchema";
import QuotaEntity, { QUOTA_STATUS_ERROR, QUOTA_STATUS_WARNING } from "./QuotaEntity";
import QuotaCollection, { QUOTA_EXCEEDED_ERROR_CODE, QUOTA_OPERATIONS } from "./QuotaCollection";
import { defaultQuotasApiDto, defaultQuotasDto, quotaDto } from "./QuotaCollection.test.data";
import { defaultQuotaApiDto } from "./QuotaEntity.test.data";

/**
 * Build a quota exceeded API error.
 * @param {object} body The error body
 * @returns {object}
 */
const quotaExceededError = (body) => ({ data: { code: 403, body: { code: QUOTA_EXCEEDED_ERROR_CODE, ...body } } });

describe("QuotaCollection", () => {
  it("schema must validate", () => {
    EntitySchema.validateSchema(QuotaCollection.ENTITY_NAME, QuotaCollection.getSchema());
  });

  describe("::constructor", () => {
    it("works with empty data", () => {
      expect.assertions(1);
      const collection = new QuotaCollection([]);
      expect(collection).toHaveLength(0);
    });

    it("works if valid DTOs are provided", () => {
      expect.assertions(3);
      const dtos = defaultQuotasDto();
      const collection = new QuotaCollection(dtos);
      expect(collection).toHaveLength(6);
      expect(collection.items[0]).toBeInstanceOf(QuotaEntity);
      expect(collection.toDto()).toEqual(dtos);
    });

    it("works if valid entities are provided", () => {
      expect.assertions(2);
      const entity = new QuotaEntity(quotaDto("users", "add"));
      const collection = new QuotaCollection([entity]);
      expect(collection).toHaveLength(1);
      expect(collection.items[0]).toEqual(entity);
    });

    it("should throw if the collection schema does not validate", () => {
      expect.assertions(1);
      expect(() => new QuotaCollection({})).toThrowEntityValidationError("items");
    });

    it("should throw if one of the quotas does not validate", () => {
      expect.assertions(1);
      const dtos = [quotaDto("users", "add"), quotaDto("users", "delete", { count: -1 })];
      expect(() => new QuotaCollection(dtos)).toThrowCollectionValidationError("1.count.minimum");
    });

    it("should throw if two quotas share the same key", () => {
      expect.assertions(1);
      const dtos = [quotaDto("users", "add"), quotaDto("users", "add")];
      expect(() => new QuotaCollection(dtos)).toThrowCollectionValidationError("1.key.unique");
    });

    it("should, with enabling the ignore invalid option, ignore the quotas that do not validate", () => {
      expect.assertions(2);
      const dtos = [quotaDto("users", "add"), quotaDto("users", "add"), quotaDto("users", "delete", { count: -1 })];
      const collection = new QuotaCollection(dtos, { ignoreInvalidEntity: true });
      expect(collection).toHaveLength(1);
      expect(collection.items[0].toDto()).toEqual(dtos[0]);
    });
  });

  describe("::pushMany", () => {
    it("should push quotas with new keys", () => {
      expect.assertions(2);
      const collection = new QuotaCollection([quotaDto("users", "add")]);
      collection.pushMany([quotaDto("users", "delete"), quotaDto("groups", "add")]);
      expect(collection).toHaveLength(3);
      expect(collection.items.map((quota) => quota.key)).toEqual(["users-add", "users-delete", "groups-add"]);
    });

    it("should throw if a pushed quota has the key of a quota already in the collection", () => {
      expect.assertions(1);
      const collection = new QuotaCollection([quotaDto("users", "add")]);
      expect(() => collection.pushMany([quotaDto("users", "add")])).toThrowCollectionValidationError("0.key.unique");
    });
  });

  describe("::createFromApi", () => {
    it("should create one quota per API line", () => {
      expect.assertions(3);
      const collection = QuotaCollection.createFromApi(defaultQuotasApiDto());
      expect(collection).toBeInstanceOf(QuotaCollection);
      expect(collection.toDto()).toEqual(defaultQuotasDto());
      expect(collection.getByKey("resources-add").quota).toEqual(2000);
    });

    it("should drop the API lines without a limit", () => {
      expect.assertions(2);
      const unlimitedQuota = defaultQuotaApiDto({ key: "users-add" });
      delete unlimitedQuota.quota;
      const dtos = [defaultQuotaApiDto({ key: "users-add", quota: null }), unlimitedQuota, defaultQuotaApiDto()];
      const collection = QuotaCollection.createFromApi(dtos);
      expect(collection).toHaveLength(1);
      expect(collection.getByKey("users-add")).toBeNull();
    });

    it("should create an empty collection without API lines", () => {
      expect.assertions(2);
      expect(QuotaCollection.createFromApi([])).toHaveLength(0);
      expect(QuotaCollection.createFromApi()).toHaveLength(0);
    });
  });

  describe("::getByKey", () => {
    it("should return the quota matching the key", () => {
      expect.assertions(2);
      const collection = new QuotaCollection(defaultQuotasDto());
      expect(collection.getByKey("groups-delete")).toBeInstanceOf(QuotaEntity);
      expect(collection.getByKey("groups-delete").key).toEqual("groups-delete");
    });

    it("should return null if no quota matches the key", () => {
      expect.assertions(1);
      expect(new QuotaCollection(defaultQuotasDto()).getByKey("folders-add")).toBeNull();
    });
  });

  describe("::isOperationBlocked", () => {
    it("should link every operation to its quota", () => {
      const expectedKeys = {
        [QUOTA_OPERATIONS.IMPORT_RESOURCES]: "resources-add",
        [QUOTA_OPERATIONS.CREATE_RESOURCE]: "resources-add",
        [QUOTA_OPERATIONS.DELETE_RESOURCE]: "resources-delete",
        [QUOTA_OPERATIONS.CREATE_USER]: "users-add",
        [QUOTA_OPERATIONS.DELETE_USER]: "users-delete",
        [QUOTA_OPERATIONS.CREATE_GROUP]: "groups-add",
        [QUOTA_OPERATIONS.DELETE_GROUP]: "groups-delete",
      };
      const operations = Object.values(QUOTA_OPERATIONS);
      expect.assertions(operations.length * 2);
      operations.forEach((operation) => {
        const [domain, action] = expectedKeys[operation].split("-");
        const reached = new QuotaCollection([quotaDto(domain, action, { quota: 10, count: 10 })]);
        const others = new QuotaCollection(
          defaultQuotasDto().map((dto) => (dto.key === expectedKeys[operation] ? dto : { ...dto, count: dto.quota })),
        );
        expect(reached.isOperationBlocked(operation)).toBe(true);
        expect(others.isOperationBlocked(operation)).toBe(false);
      });
    });

    it("should block a single action only when the quota is reached", () => {
      expect.assertions(2);
      const notReached = new QuotaCollection([quotaDto("resources", "add", { quota: 10, count: 9 })]);
      const reached = new QuotaCollection([quotaDto("resources", "add", { quota: 10, count: 10 })]);
      expect(notReached.isOperationBlocked(QUOTA_OPERATIONS.CREATE_RESOURCE)).toBe(false);
      expect(reached.isOperationBlocked(QUOTA_OPERATIONS.CREATE_RESOURCE)).toBe(true);
    });

    it("should block an action on several records when it exceeds the remaining quota", () => {
      expect.assertions(2);
      const collection = new QuotaCollection([quotaDto("resources", "delete", { quota: 10, count: 7 })]);
      expect(collection.isOperationBlocked(QUOTA_OPERATIONS.DELETE_RESOURCE, 3)).toBe(false);
      expect(collection.isOperationBlocked(QUOTA_OPERATIONS.DELETE_RESOURCE, 4)).toBe(true);
    });

    it("should not block an operation without quota", () => {
      expect.assertions(2);
      const collection = new QuotaCollection([quotaDto("users", "add", { quota: 10, count: 10 })]);
      expect(collection.isOperationBlocked(QUOTA_OPERATIONS.CREATE_RESOURCE)).toBe(false);
      expect(collection.isOperationBlocked("unknown-operation")).toBe(false);
    });
  });

  describe("::getAlertStatus", () => {
    it("should return null when every quota is below 80%", () => {
      expect.assertions(2);
      expect(new QuotaCollection(defaultQuotasDto()).getAlertStatus()).toBeNull();
      expect(new QuotaCollection([]).getAlertStatus()).toBeNull();
    });

    it("should return warning when a quota is above 80% and none is reached", () => {
      expect.assertions(1);
      const dtos = [...defaultQuotasDto().slice(1), quotaDto("users", "add", { quota: 10, count: 8 })];
      expect(new QuotaCollection(dtos).getAlertStatus()).toEqual(QUOTA_STATUS_WARNING);
    });

    it("should return error when a quota is reached, whatever the other quotas", () => {
      expect.assertions(1);
      const dtos = [
        quotaDto("users", "add", { quota: 10, count: 8 }),
        quotaDto("groups", "add", { quota: 10, count: 10 }),
        quotaDto("resources", "add", { quota: 10, count: 1 }),
      ];
      expect(new QuotaCollection(dtos).getAlertStatus()).toEqual(QUOTA_STATUS_ERROR);
    });
  });

  describe("::isQuotaExceededError", () => {
    it("should recognise a quota exceeded API error", () => {
      expect.assertions(1);
      expect(QuotaCollection.isQuotaExceededError(quotaExceededError({ entity: "users", state: "active" }))).toBe(true);
    });

    it("should not recognise other errors", () => {
      expect.assertions(4);
      expect(QuotaCollection.isQuotaExceededError({ data: { code: 403, body: { code: "OTHER" } } })).toBe(false);
      expect(QuotaCollection.isQuotaExceededError(new Error("error"))).toBe(false);
      expect(QuotaCollection.isQuotaExceededError(null)).toBe(false);
      expect(QuotaCollection.isQuotaExceededError(undefined)).toBe(false);
    });
  });

  describe("::getOperationFromError", () => {
    it("should map the error entity and state to the operation", () => {
      const scenarios = [
        { entity: "users", state: "active", operation: QUOTA_OPERATIONS.CREATE_USER },
        { entity: "users", state: "deleted", operation: QUOTA_OPERATIONS.DELETE_USER },
        { entity: "groups", state: "active", operation: QUOTA_OPERATIONS.CREATE_GROUP },
        { entity: "groups", state: "deleted", operation: QUOTA_OPERATIONS.DELETE_GROUP },
        { entity: "resources", state: "active", operation: QUOTA_OPERATIONS.CREATE_RESOURCE },
        { entity: "resources", state: "deleted", operation: QUOTA_OPERATIONS.DELETE_RESOURCE },
      ];
      expect.assertions(scenarios.length);
      scenarios.forEach(({ entity, state, operation }) => {
        expect(QuotaCollection.getOperationFromError(quotaExceededError({ entity, state }))).toEqual(operation);
      });
    });

    it("should return undefined for an unknown entity", () => {
      expect.assertions(2);
      expect(
        QuotaCollection.getOperationFromError(quotaExceededError({ entity: "folders", state: "active" })),
      ).toBeUndefined();
      expect(QuotaCollection.getOperationFromError({})).toBeUndefined();
    });
  });
});
