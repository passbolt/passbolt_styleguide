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

import MockPort from "../../../../react-extension/test/mock/MockPort";
import QuotaCollection from "../../../models/entity/quotas/QuotaCollection";
import { defaultQuotasDto } from "../../../models/entity/quotas/QuotaCollection.test.data";
import CollectionValidationError from "../../../models/entity/abstract/collectionValidationError";
import QuotasServiceWorkerService, { FIND_QUOTAS } from "./quotasServiceWorkerService";

describe("QuotasServiceWorkerService", () => {
  let port, service;

  beforeEach(() => {
    port = new MockPort();
    service = new QuotasServiceWorkerService(port);
  });

  describe("::find", () => {
    it("should call for the right service worker event and return the quotas collection", async () => {
      expect.assertions(4);
      const dto = defaultQuotasDto();
      port.addRequestListener(FIND_QUOTAS, () => dto);
      jest.spyOn(port, "request");

      const collection = await service.find();

      expect(port.request).toHaveBeenCalledTimes(1);
      expect(port.request).toHaveBeenCalledWith("passbolt.quotas.find");
      expect(collection).toBeInstanceOf(QuotaCollection);
      expect(collection.toDto()).toStrictEqual(dto);
    });

    it("should return an empty collection if the organisation has no quota", async () => {
      expect.assertions(2);
      port.addRequestListener(FIND_QUOTAS, () => []);

      const collection = await service.find();

      expect(collection).toBeInstanceOf(QuotaCollection);
      expect(collection).toHaveLength(0);
    });

    it("should throw if the service worker returns invalid quotas", async () => {
      expect.assertions(1);
      port.addRequestListener(FIND_QUOTAS, () => [{ key: "resources-add" }]);

      await expect(() => service.find()).rejects.toThrow(CollectionValidationError);
    });

    it("should throw the service worker error", async () => {
      expect.assertions(1);
      const error = new Error("Something went wrong");
      port.addRequestListener(FIND_QUOTAS, () => {
        throw error;
      });

      await expect(() => service.find()).rejects.toThrow(error);
    });
  });
});
