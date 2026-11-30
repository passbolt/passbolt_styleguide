/**
 * Passbolt ~ Open source password manager for teams
 * Copyright (c) 2021 Passbolt SA (https://www.passbolt.com)
 *
 * Licensed under GNU Affero General Public License version 3 of the or any later version.
 * For full copyright and license information, please see the LICENSE.txt
 * Redistributions of files must retain the above copyright notice.
 *
 * @copyright     Copyright (c) 2021 Passbolt SA (https://www.passbolt.com)
 * @license       https://opensource.org/licenses/AGPL-3.0 AGPL License
 * @link          https://www.passbolt.com Passbolt(tm)
 * @since         3.3.0
 */

/**
 * Unit tests on AskInFormMenuDisplay in regard of specifications
 */

import { waitFor } from "@testing-library/react";
import AskInFormMenuDisplayTestPage from "./AskInFormMenuDisplay.test.page";
import {
  getContextWithAuthenticatedUser,
  getContextWithAuthenticatedUserAndAppOverlaid,
  getContextWithAuthenticatedUserAndResources,
  getContextWithUnauthenticatedUser,
  getContextWithUnauthenticatedUserAndAppOverlaid,
} from "./AskInFormMenuDisplay.test.data";
import {
  defaultUserActiveSessionDto,
  offlineUserActiveSessionDto,
} from "../../../shared/models/entity/session/userActiveSessionEntity.test.data";

beforeEach(() => {
  jest.resetModules();
  jest.clearAllMocks();
});

describe("AskInFormMenuDisplay", () => {
  describe("As a logged out user on a webpage with a form", () => {
    it("I shouldn't see a Passbolt icon while the authentication status is being checked, then a grey icon after", async () => {
      const context = getContextWithUnauthenticatedUser();
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      expect(page.hasChildren).toBe(false);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(1));

      expect(page.isActive).toBe(false);
      expect(page.hasChildren).toBe(false);
    });

    it("I should trigger the menu toggling when clicking the icon while the application is not overlaid", async () => {
      const context = getContextWithUnauthenticatedUserAndAppOverlaid(false);
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(1));
      await waitFor(() => expect(page.hasChildren).toBe(true));

      page.clickIcon();

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(3));
      expect(context.port.request).toHaveBeenCalledWith("passbolt.in-form-cta.is-application-overlaid", 1);
      expect(context.port.request).toHaveBeenCalledWith("passbolt.in-form-cta.execute", 1);
    });

    it("I should not trigger menu opening when clicking the icon while the application is overlaid", async () => {
      const context = getContextWithUnauthenticatedUserAndAppOverlaid(true);
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(1));
      await waitFor(() => expect(page.hasChildren).toBe(true));

      page.clickIcon();

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));
      expect(context.port.request).toHaveBeenCalledWith("passbolt.in-form-cta.is-application-overlaid", 1);
      expect(context.port.request).not.toHaveBeenCalledWith("passbolt.in-form-cta.execute", 1);
    });
  });

  describe("As a logged in user on a webpage with a form", () => {
    it("I shouldn't see a Passbolt icon while the authentication status is being checked, then a red icon after", async () => {
      const context = getContextWithAuthenticatedUser();
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      expect(page.hasChildren).toBe(false);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));

      expect(page.hasChildren).toBe(true);
      expect(page.isActive).toBe(true);
    });

    it("I should see a Passbolt icon with a badge when resources are suggested", async () => {
      const context = getContextWithAuthenticatedUserAndResources();
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));

      expect(page.iconCount).toEqual("4");
    });

    it("I should see a Passbolt icon with a '5+' badge when more than 5 resources are suggested", async () => {
      const context = getContextWithAuthenticatedUserAndResources(10);
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));

      expect(page.iconCount).toEqual("5+");
    });

    it("I should trigger the menu toggling when clicking the icon while the application is not overlaid", async () => {
      const context = getContextWithAuthenticatedUserAndAppOverlaid(false);
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));

      page.clickIcon();

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(4));
      expect(context.port.request).toHaveBeenCalledWith("passbolt.in-form-cta.is-application-overlaid", 1);
      expect(context.port.request).toHaveBeenCalledWith("passbolt.in-form-cta.execute", 1);
    });

    it("I should not trigger menu opening when clicking the icon while the application is overlaid", async () => {
      const context = getContextWithAuthenticatedUserAndAppOverlaid(true);
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));

      page.clickIcon();

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(3));
      expect(context.port.request).toHaveBeenCalledWith("passbolt.in-form-cta.is-application-overlaid", 1);
      expect(context.port.request).not.toHaveBeenCalledWith("passbolt.in-form-cta.execute", 1);
    });
  });

  describe("Authentication status changes", () => {
    it("As a logged in user, I should see a grey icon after logging out", async () => {
      const context = getContextWithAuthenticatedUserAndResources();
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));

      expect(page.isActive).toBe(true);
      expect(page.iconCount).toEqual("4");

      await context.port.emit("passbolt.auth.after-logout");

      expect(page.isActive).toBe(false);
      expect(page.hasChildren).toBe(true);
    });

    it("As a logged out user, I should see an active icon after logging in", async () => {
      const context = getContextWithUnauthenticatedUser();
      context.port.addRequestListener("passbolt.in-form-cta.suggested-resources", () => 3);
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(1));

      expect(page.isActive).toBe(false);

      await context.port.emit("passbolt.auth.after-login");

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));

      expect(page.isActive).toBe(true);
      expect(page.iconCount).toBe("3");
    });
  });

  describe("Passkey request changes", () => {
    it("As a logged in user, I should see the count updated when the page's passkey request comes or goes", async () => {
      const context = getContextWithAuthenticatedUserAndResources();
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));
      expect(page.iconCount).toEqual("4");

      context.port.addRequestListener("passbolt.in-form-cta.suggested-resources", () => 2);
      await context.port.emit("passbolt.passkey.conditional-request-changed");

      await waitFor(() => expect(page.iconCount).toEqual("2"));
    });

    it("As a logged out user, I should not ask for the count when the page's passkey request changes", async () => {
      const context = getContextWithUnauthenticatedUser();
      jest.spyOn(context.port, "request");

      new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(1));
      await context.port.emit("passbolt.passkey.conditional-request-changed");

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));
      expect(context.port.request).not.toHaveBeenCalledWith(
        "passbolt.in-form-cta.suggested-resources",
        "username",
        false,
      );
    });

    it("As a logged in user, I should see the count updated when the passkey request comes while the icon still loads", async () => {
      const context = getContextWithAuthenticatedUser();
      // The first count is computed before the page's passkey request is held, the second after.
      const counts = [4, 6];
      context.port.addRequestListener("passbolt.in-form-cta.suggested-resources", () => counts.shift());

      const page = new AskInFormMenuDisplayTestPage(context);
      await context.port.emit("passbolt.passkey.conditional-request-changed");

      await waitFor(() => expect(page.iconCount).toEqual("5+"));
    });

    it("As a logged in user on a password field, I should see the count the background returns when the page's passkey request changes", async () => {
      const context = getContextWithAuthenticatedUserAndResources();
      context.fieldType = "password";
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));
      expect(page.iconCount).toEqual("4");

      await context.port.emit("passbolt.passkey.conditional-request-changed");

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(4));
      expect(context.port.request).toHaveBeenLastCalledWith(
        "passbolt.in-form-cta.suggested-resources",
        "password",
        false,
      );
      expect(page.iconCount).toEqual("4");
    });

    it("As a logged in user on a field asking for a passkey, I should ask for the count with the passkey flag", async () => {
      const context = getContextWithAuthenticatedUserAndResources();
      context.fieldType = "password";
      context.isPasskeyField = true;
      jest.spyOn(context.port, "request");

      new AskInFormMenuDisplayTestPage(context);

      await waitFor(() =>
        expect(context.port.request).toHaveBeenCalledWith("passbolt.in-form-cta.suggested-resources", "password", true),
      );
    });

    it("As a logged in user on a password field asking for a passkey, I should see the count updated when the page's passkey request comes or goes", async () => {
      const context = getContextWithAuthenticatedUserAndResources();
      context.fieldType = "password";
      context.isPasskeyField = true;
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(2));
      expect(page.iconCount).toEqual("4");

      context.port.addRequestListener("passbolt.in-form-cta.suggested-resources", () => 2);
      await context.port.emit("passbolt.passkey.conditional-request-changed");

      await waitFor(() => expect(page.iconCount).toEqual("2"));
    });
  });

  describe("As a user whose session cannot perform the passbolt actions", () => {
    it("I should see an active icon in an offline session, whether or not the server is reachable", async () => {
      const context = getContextWithUnauthenticatedUser();
      context.port.addRequestListener("passbolt.in-form-cta.get-or-find-active-session", () =>
        offlineUserActiveSessionDto(),
      );
      context.port.addRequestListener("passbolt.in-form-cta.suggested-resources", () => 2);
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(page.isActive).toBe(true));

      expect(page.iconCount).toBe("2");
    });

    it("I should see a grey icon in an online session whose server is not reachable", async () => {
      const context = getContextWithUnauthenticatedUser();
      context.port.addRequestListener("passbolt.in-form-cta.get-or-find-active-session", () =>
        defaultUserActiveSessionDto({ is_authenticated: true, is_server_reachable: false }),
      );
      context.port.addRequestListener("passbolt.in-form-cta.suggested-resources", () => 2);
      jest.spyOn(context.port, "request");

      const page = new AskInFormMenuDisplayTestPage(context);

      await waitFor(() => expect(context.port.request).toHaveBeenCalledTimes(1));

      expect(page.isActive).toBe(false);
      // The suggested resources are not requested for a session that cannot perform the actions.
      expect(context.port.request).toHaveBeenCalledTimes(1);
    });
  });
});
