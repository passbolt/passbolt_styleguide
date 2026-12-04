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
import PasskeyServiceWorkerService from "./passkeyServiceWorkerService";

describe("PasskeyServiceWorkerService", () => {
  const requestId = "d57c10f5-639d-5160-9c81-8a0c6c4ec856";
  const passkeyId = "8e3874ae-4b40-590b-968a-418f704b9d9a";
  let port, service;

  beforeEach(() => {
    port = new MockPort();
    service = new PasskeyServiceWorkerService(port);
    jest.spyOn(port, "request");
  });

  describe("::getPendingRequest", () => {
    it("requests the pending request and returns it", async () => {
      expect.assertions(2);
      const pendingRequest = { rp_id: "example.com", passkeys: [{ id: passkeyId, name: "Example", username: "ada" }] };
      port.addRequestListener("passbolt.passkey.get-pending-request", () => pendingRequest);

      const request = await service.getPendingRequest(requestId);

      expect(port.request).toHaveBeenCalledWith("passbolt.passkey.get-pending-request", requestId);
      expect(request).toStrictEqual(pendingRequest);
    });
  });

  describe("::getTabPendingRequests", () => {
    it("requests the pending sign-ins of the tab and returns them", async () => {
      expect.assertions(2);
      const tabPendingRequests = [{ id: requestId, rp_id: "example.com", passkey_ids: [passkeyId] }];
      port.addRequestListener("passbolt.passkey.get-tab-pending-requests", () => tabPendingRequests);

      const requests = await service.getTabPendingRequests("1");

      expect(port.request).toHaveBeenCalledWith("passbolt.passkey.get-tab-pending-requests", "1");
      expect(requests).toStrictEqual(tabPendingRequests);
    });
  });

  describe("::create", () => {
    it("requests the creation of the passkey with its name", async () => {
      expect.assertions(1);
      port.addRequestListener("passbolt.passkey.create", jest.fn());

      await service.create(requestId, "Example");

      expect(port.request).toHaveBeenCalledWith("passbolt.passkey.create", requestId, "Example");
    });
  });

  describe("::authenticate", () => {
    it("requests the sign-in with the passkey", async () => {
      expect.assertions(1);
      port.addRequestListener("passbolt.passkey.authenticate", jest.fn());

      await service.authenticate(requestId, passkeyId);

      expect(port.request).toHaveBeenCalledWith("passbolt.passkey.authenticate", requestId, passkeyId);
    });
  });
});
