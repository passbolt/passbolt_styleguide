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
 * @since         6.0.0
 */

import { ExtQuickAccessContextProvider } from "./ExtQuickAccessContext";
import { defaultAppContext } from "./AppContext.test.data";
import siteSettingsFixture from "../../react-extension/test/fixture/Settings/siteSettings";
import { BOOTSTRAP_FEATURE } from "../ExtQuickAccess";
import { defaultUserDto } from "../../shared/models/entity/user/userEntity.test.data";
import { RBAC_FIND_ME } from "../../shared/services/serviceWorker/rbac/rbacServiceWorkerService";
import UserActiveSessionEntity, {
  USER_ACTIVE_SESSION_OFFLINE,
} from "../../shared/models/entity/session/userActiveSessionEntity";
import { defaultUserActiveSessionDto } from "../../shared/models/entity/session/userActiveSessionEntity.test.data";

beforeEach(() => {
  jest.resetModules();
  jest.clearAllMocks();
});

describe("ExtQuickAccess Context", () => {
  let extQuickAccessContext; // The extQuickAccessContext to text

  describe("As LU I should complete an authentication setup", () => {
    beforeEach(() => {
      extQuickAccessContext = new ExtQuickAccessContextProvider(defaultAppContext());
      const setStateMock = (state) => (extQuickAccessContext.state = Object.assign(extQuickAccessContext.state, state));
      jest.spyOn(extQuickAccessContext, "setState").mockImplementation(setStateMock);
    });

    it("As LU I should update the state setWindowBlurBehaviour true", () => {
      expect.assertions(1);
      // process
      extQuickAccessContext.setWindowBlurBehaviour(true);
      // expectations
      expect(extQuickAccessContext.state.shouldCloseAtWindowBlur).toBeTruthy();
    });

    it("As LU I should update the state search", () => {
      expect.assertions(1);
      // process
      extQuickAccessContext.updateSearch("search");
      // expectations
      expect(extQuickAccessContext.state.search).toStrictEqual("search");
    });

    it("As LU I should be able to login without bootstrap feature login", async () => {
      expect.assertions(4);
      // 1st call get site settings after login
      jest.spyOn(extQuickAccessContext.state.port, "request").mockImplementationOnce(() => siteSettingsFixture);
      // 2nd call get user me
      jest.spyOn(extQuickAccessContext.state.port, "request").mockImplementationOnce(() => defaultUserDto());
      // 3rd call get RBAC
      jest.spyOn(extQuickAccessContext.state.port, "request").mockImplementationOnce(() => []);

      // process
      await extQuickAccessContext.loginOnlineSuccessCallBack();
      // expectations
      expect(extQuickAccessContext.state.port.request).toHaveBeenCalledTimes(3);
      expect(extQuickAccessContext.state.port.request).toHaveBeenCalledWith("passbolt.site-settings.find-and-update");
      expect(extQuickAccessContext.state.port.request).toHaveBeenCalledWith("passbolt.users.find-logged-in-user");
      expect(extQuickAccessContext.state.port.request).toHaveBeenCalledWith(RBAC_FIND_ME);
    });

    it("As LU I should be able to login with bootstrap feature login", async () => {
      expect.assertions(1);
      extQuickAccessContext.props.bootstrapFeature = BOOTSTRAP_FEATURE.LOGIN;
      jest.spyOn(window, "close");
      // process
      await extQuickAccessContext.loginOnlineSuccessCallBack();
      // expectations
      expect(window.close).toHaveBeenCalledTimes(1);
    });

    it("As LU I should be able to login offline", async () => {
      expect.assertions(1);
      jest.spyOn(extQuickAccessContext.state.port, "request").mockImplementationOnce(jest.fn());
      // process
      await extQuickAccessContext.loginOfflineSuccessCallBack();
      expect(extQuickAccessContext.state.port.request).toHaveBeenNthCalledWith(
        1,
        "passbolt.offline.resources-update-local-storage",
      );
    });

    it("As LU I should be able to login offline with bootstrap feature login", async () => {
      expect.assertions(2);
      extQuickAccessContext.props.bootstrapFeature = BOOTSTRAP_FEATURE.LOGIN;
      jest.spyOn(window, "close");
      jest.spyOn(extQuickAccessContext.state.port, "request").mockImplementationOnce(jest.fn());
      // process
      await extQuickAccessContext.loginOfflineSuccessCallBack();
      // expectations
      expect(window.close).toHaveBeenCalledTimes(1);
      expect(extQuickAccessContext.state.port.request).toHaveBeenNthCalledWith(
        1,
        "passbolt.offline.resources-update-local-storage",
      );
    });

    it("As LU I should be redirected to mfa page is it's required", async () => {
      expect.assertions(2);
      jest.spyOn(extQuickAccessContext.state.port, "request").mockImplementationOnce(jest.fn());
      jest.spyOn(window, "close");
      // process
      await extQuickAccessContext.redirectToMfaAuthentication();
      // expectations
      expect(extQuickAccessContext.state.port.request).toHaveBeenNthCalledWith(1, "passbolt.tabs.open-trusted-domain");
      expect(window.close).toHaveBeenCalledTimes(1);
    });
  });

  describe("As LU the quickaccess should be ready to render", () => {
    let context;

    beforeEach(() => {
      context = new ExtQuickAccessContextProvider(defaultAppContext());
      // Everything but the offline capability is resolved (locale defaults to "en-UK").
      context.state.userSettings = {};
      context.state.siteSettings = undefined;
      context.state.rbacs = null;
      context.state.loggedInUser = undefined;
    });

    it("is not ready on an unreachable session until the offline capability is resolved", () => {
      expect.assertions(4);
      context.props.activeSession = new UserActiveSessionEntity(
        defaultUserActiveSessionDto({ type: USER_ACTIVE_SESSION_OFFLINE, is_server_reachable: false }),
      );

      expect(context.isReady()).toBeFalsy();
      context.state.siteSettings = null;
      expect(context.isReady()).toBeFalsy();
      context.state.rbacs = {};
      expect(context.isReady()).toBeFalsy();
      context.state.loggedInUser = null;
      expect(context.isReady()).toBeTruthy();
    });

    it("is ready on an reachable session without the offline data loaded", () => {
      expect.assertions(2);
      context.props.activeSession = new UserActiveSessionEntity(defaultUserActiveSessionDto());

      expect(context.isReady()).toBeFalsy();
      context.state.siteSettings = null;
      expect(context.isReady()).toBeTruthy();
    });
  });

  describe("As LU the quickaccess should know the password draft to save", () => {
    it("exposes the password draft id given by the autosave window", () => {
      expect.assertions(1);
      const context = new ExtQuickAccessContextProvider({
        ...defaultAppContext(),
        passwordDraftId: "3f2f1a8e-5d3c-4b7a-9c1e-2a6b8d0e4f11",
      });
      expect(context.state.passwordDraftId).toEqual("3f2f1a8e-5d3c-4b7a-9c1e-2a6b8d0e4f11");
    });

    it("exposes no password draft id when none is given", () => {
      expect.assertions(1);
      const context = new ExtQuickAccessContextProvider(defaultAppContext());
      expect(context.state.passwordDraftId).toBeNull();
    });
  });

  describe("As LU the quickaccess should know the passkey request it was opened for", () => {
    it("exposes the bootstrap request id given by the detached window", () => {
      expect.assertions(1);
      const context = new ExtQuickAccessContextProvider({
        ...defaultAppContext(),
        bootstrapRequestId: "d57c10f5-639d-5160-9c81-8a0c6c4ec856",
      });
      expect(context.state.bootstrapRequestId).toEqual("d57c10f5-639d-5160-9c81-8a0c6c4ec856");
    });

    it("exposes no bootstrap request id when none is given", () => {
      expect.assertions(1);
      const context = new ExtQuickAccessContextProvider(defaultAppContext());
      expect(context.state.bootstrapRequestId).toBeNull();
    });
  });
});
