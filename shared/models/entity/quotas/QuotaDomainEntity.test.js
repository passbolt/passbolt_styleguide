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
import * as assertEntityProperty from "../../../../../test/assert/assertEntityProperty";
import QuotaDomainEntity from "./QuotaDomainEntity";

describe("QuotaDomainEntity", () => {
  describe("::getSchema", () => {
    it("schema must validate", () => {
      EntitySchema.validateSchema(QuotaDomainEntity.name, QuotaDomainEntity.getSchema());
    });

    it("validates key property", () => {
      assertEntityProperty.string(QuotaDomainEntity, "key");
      assertEntityProperty.minLength(QuotaDomainEntity, "key", 1);
      assertEntityProperty.required(QuotaDomainEntity, "key");
    });

    it("validates title property", () => {
      assertEntityProperty.string(QuotaDomainEntity, "title");
      assertEntityProperty.minLength(QuotaDomainEntity, "title", 1);
      assertEntityProperty.required(QuotaDomainEntity, "title");
    });
  });

  describe("::constructor", () => {
    it("should instantiate the entity", () => {
      expect.assertions(4);
      const dto = { key: "users", title: "Users" };
      const entity = new QuotaDomainEntity(dto);
      expect(entity).toBeInstanceOf(QuotaDomainEntity);
      expect(entity.key).toEqual("users");
      expect(entity.title).toEqual("Users");
      expect(entity.toDto()).toEqual(dto);
    });
  });
});
