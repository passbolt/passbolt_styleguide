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
import EntityValidationError from "../abstract/entityValidationError";
import * as assertEntityProperty from "../../../../../test/assert/assertEntityProperty";
import QuotaDomainEntity from "./QuotaDomainEntity";
import QuotaEntity, { QUOTA_STATUS_ERROR, QUOTA_STATUS_PASS, QUOTA_STATUS_WARNING } from "./QuotaEntity";
import { defaultQuotaApiDto, defaultQuotaDto } from "./QuotaEntity.test.data";

describe("QuotaEntity", () => {
  describe("::getSchema", () => {
    it("schema must validate", () => {
      EntitySchema.validateSchema(QuotaEntity.name, QuotaEntity.getSchema());
    });

    it("validates key property", () => {
      assertEntityProperty.string(QuotaEntity, "key");
      assertEntityProperty.minLength(QuotaEntity, "key", 1);
      assertEntityProperty.maxLength(QuotaEntity, "key", 255);
      assertEntityProperty.required(QuotaEntity, "key");
    });

    it("validates key property pattern", () => {
      const successScenarios = [
        { scenario: "a kebab-case key", value: "users-add" },
        { scenario: "a single word", value: "users" },
        { scenario: "a key with digits", value: "users2-add" },
      ];
      const failingScenarios = [
        { scenario: "uppercase", value: "Users-add" },
        { scenario: "spaces", value: "users add" },
        { scenario: "a leading dash", value: "-users" },
        { scenario: "a trailing dash", value: "users-" },
        { scenario: "a double dash", value: "users--add" },
        { scenario: "an underscore", value: "users_add" },
      ];
      assertEntityProperty.assert(QuotaEntity, "key", successScenarios, failingScenarios, "pattern");
    });

    it("validates domain property", () => {
      const dto = defaultQuotaDto();
      const successScenarios = [{ scenario: "a valid domain", value: { key: "users", title: "Users" } }];
      const failingScenarios = [
        assertEntityProperty.SCENARIO_NULL,
        assertEntityProperty.SCENARIO_STRING,
        assertEntityProperty.SCENARIO_INTEGER,
        assertEntityProperty.SCENARIO_TRUE,
        { scenario: "an empty object", value: {} },
        { scenario: "a domain without title", value: { key: "users" } },
        { scenario: "a domain with an empty key", value: { key: "", title: "Users" } },
      ];
      assertEntityProperty.assertAssociation(QuotaEntity, "domain", dto, successScenarios, failingScenarios);
      assertEntityProperty.required(QuotaEntity, "domain");
    });

    it("validates title property", () => {
      assertEntityProperty.string(QuotaEntity, "title");
      assertEntityProperty.minLength(QuotaEntity, "title", 1);
      assertEntityProperty.maxLength(QuotaEntity, "title", 255);
      assertEntityProperty.required(QuotaEntity, "title");
    });

    it("validates description property", () => {
      assertEntityProperty.string(QuotaEntity, "description");
      assertEntityProperty.minLength(QuotaEntity, "description", 1);
      assertEntityProperty.notRequired(QuotaEntity, "description");
    });

    it("validates quota property", () => {
      assertEntityProperty.integer(QuotaEntity, "quota");
      assertEntityProperty.minimum(QuotaEntity, "quota", 0);
      assertEntityProperty.required(QuotaEntity, "quota");
    });

    it("validates count property", () => {
      assertEntityProperty.integer(QuotaEntity, "count");
      assertEntityProperty.minimum(QuotaEntity, "count", 0);
      assertEntityProperty.required(QuotaEntity, "count");
    });
  });

  describe("::constructor", () => {
    it("should instantiate the entity with a minimal dto", () => {
      expect.assertions(10);
      const dto = defaultQuotaDto();
      const entity = new QuotaEntity(dto);
      expect(entity).toBeInstanceOf(QuotaEntity);
      expect(entity.key).toEqual("resources-add");
      expect(entity.domain).toBeInstanceOf(QuotaDomainEntity);
      expect(entity.domain.key).toEqual("resources");
      expect(entity.domain.title).toEqual("Resources");
      expect(entity.title).toEqual("Active resources");
      expect(entity.description).toBeNull();
      expect(entity.quota).toEqual(2000);
      expect(entity.count).toEqual(500);
      expect(entity.toDto()).toEqual(dto);
    });

    it("should instantiate the entity with a description", () => {
      expect.assertions(1);
      const entity = new QuotaEntity(defaultQuotaDto({ description: "Passwords, TOTPs and notes." }));
      expect(entity.description).toEqual("Passwords, TOTPs and notes.");
    });
  });

  describe("::toJSON", () => {
    it("should serialize the domain association", () => {
      expect.assertions(1);
      const dto = defaultQuotaDto();
      expect(JSON.parse(JSON.stringify(new QuotaEntity(dto)))).toEqual(dto);
    });
  });

  describe("::createFromApi", () => {
    it("should map the API maximum to the quota and drop the other API fields", () => {
      expect.assertions(2);
      const entity = QuotaEntity.createFromApi(defaultQuotaApiDto({ count: 1200, maximum: 2000 }));
      expect(entity).toBeInstanceOf(QuotaEntity);
      expect(entity.toDto()).toEqual({
        key: "resources-add",
        domain: { key: "resources", title: "Resources" },
        title: "Active resources",
        quota: 2000,
        count: 1200,
      });
    });

    it("should keep the description sent by the API", () => {
      expect.assertions(1);
      const entity = QuotaEntity.createFromApi(defaultQuotaApiDto({ description: "Active resources limit." }));
      expect(entity.description).toEqual("Active resources limit.");
    });

    it("should throw if the API line is invalid", () => {
      expect.assertions(2);
      expect(() => QuotaEntity.createFromApi(defaultQuotaApiDto({ count: -1 }))).toThrow(EntityValidationError);
      expect(() => QuotaEntity.createFromApi(defaultQuotaApiDto({ maximum: null }))).toThrow(EntityValidationError);
    });
  });

  describe("::remaining", () => {
    it("should return the number of records that can still be added", () => {
      expect.assertions(4);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 3 })).remaining).toEqual(7);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 10 })).remaining).toEqual(0);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 12 })).remaining).toEqual(0);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 0, count: 0 })).remaining).toEqual(0);
    });
  });

  describe("::percent", () => {
    it("should return the usage in percent, rounded down and capped to 100", () => {
      expect.assertions(5);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 2000, count: 0 })).percent).toEqual(0);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 3, count: 2 })).percent).toEqual(66);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 10 })).percent).toEqual(100);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 15 })).percent).toEqual(100);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 0, count: 0 })).percent).toEqual(100);
    });
  });

  describe("::isReached", () => {
    it("should be reached when the count is equal to or above the quota", () => {
      expect.assertions(4);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 9 })).isReached).toBe(false);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 10 })).isReached).toBe(true);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 11 })).isReached).toBe(true);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 0, count: 0 })).isReached).toBe(true);
    });
  });

  describe("::status", () => {
    it("should be pass below 80%", () => {
      expect.assertions(2);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 0 })).status).toEqual(QUOTA_STATUS_PASS);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 7 })).status).toEqual(QUOTA_STATUS_PASS);
    });

    it("should be warning from 80% until the quota is reached", () => {
      expect.assertions(2);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 8 })).status).toEqual(QUOTA_STATUS_WARNING);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 9 })).status).toEqual(QUOTA_STATUS_WARNING);
    });

    it("should be error when the quota is reached", () => {
      expect.assertions(3);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 10 })).status).toEqual(QUOTA_STATUS_ERROR);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 10, count: 11 })).status).toEqual(QUOTA_STATUS_ERROR);
      expect(new QuotaEntity(defaultQuotaDto({ quota: 0, count: 0 })).status).toEqual(QUOTA_STATUS_ERROR);
    });
  });
});
