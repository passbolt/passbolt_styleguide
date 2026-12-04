/**
 * Passbolt ~ Open source password manager for teams
 * Copyright (c) 2023 Passbolt SA (https://www.passbolt.com)
 *
 * Licensed under GNU Affero General Public License version 3 of the or any later version.
 * For full copyright and license information, please see the LICENSE.txt
 * Redistributions of files must retain the above copyright notice.
 *
 * @copyright     Copyright (c) 2023 Passbolt SA (https://www.passbolt.com)
 * @license       https://opensource.org/licenses/AGPL-3.0 AGPL License
 * @link          https://www.passbolt.com Passbolt(tm)
 * @since         4.1.0
 */

import "../../../../test/mocks/mockClipboard";
import ResourceViewPagePage from "./ResourceViewPage.test.page";
import {
  defaultProps,
  deniedRbacProps,
  disabledApiFlagsProps,
  multipleUrisResourceProps,
  standaloneTotpResourceProps,
  totpResourceProps,
  standalonePinCodeResourceProps,
  standaloneNoteResourceProps,
  standaloneCustomFieldsResourceProps,
  standaloneEmptyCustomFieldsResourceProps,
  standaloneCustomFieldsSecretDto,
  v5DefaultResourceProps,
  v5DefaultTotpResourceProps,
  v5DefaultSecretDto,
  passkeyResourceProps,
} from "./ResourceViewPage.test.data";
import UserActiveSessionEntity from "../../../shared/models/entity/session/userActiveSessionEntity";
import { offlineUserActiveSessionDto } from "../../../shared/models/entity/session/userActiveSessionEntity.test.data";
import { TotpCodeGeneratorService } from "../../../shared/services/otp/TotpCodeGeneratorService";
import { denyRbacContext } from "../../../shared/context/Rbac/RbacContext.test.data";
import { defaultTotpViewModelDto } from "../../../shared/models/entity/totp/totpDto.test.data";
import { act } from "react";
import SiteSettingsEntity from "../../../shared/models/entity/siteSettings/siteSettingsEntity";
import { passkeyInterceptionDisabledSiteSettings } from "../../../shared/models/entity/siteSettings/siteSettingsEntity.test.data";
import { fireEvent } from "@testing-library/react";
import { waitForTrue } from "../../../../test/utils/waitFor";

beforeEach(() => {
  jest.resetModules();
  jest.clearAllMocks();
});

describe("ResourceViewPage", () => {
  const mockContextRequest = (context, implementation) =>
    jest.spyOn(context.port, "request").mockImplementationOnce(implementation);
  const decryptCalls = (props) =>
    props.context.port.request.mock.calls.filter(([name]) => name === "passbolt.secret.find-by-resource-id");
  const copyCalls = (props) =>
    props.context.port.request.mock.calls.filter(([name]) => name === "passbolt.clipboard.copy-temporarily");
  const passwordSecret = () => ({ password: "secret-decrypted", description: "description" });

  describe("As LU, I should preview the secret.", () => {
    it("As LU, I should preview the secret password of a resource ", async () => {
      expect.assertions(2);
      const props = defaultProps(); // The props to pass
      mockContextRequest(props.context, () => ({ password: "secret-decrypted", description: "description" }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewPasswordButton.hasAttribute("disabled")).toBeFalsy();

      await page.click(page.previewPasswordButton);
      expect(page.passwordText).toStrictEqual("secret-decrypted");
    });

    it("As LU, I should see username, URI of a resource", async () => {
      expect.assertions(2);
      const props = defaultProps(); // The props to pass
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.username.textContent).toStrictEqual("admin@passbolt.com");
      expect(page.uri.textContent).toStrictEqual("https://passbolt.com");
    });

    it("As LU, I shouldn't be able to preview secret password of a resource if disabled by API flag", async () => {
      expect.assertions(2);
      const props = disabledApiFlagsProps();
      mockContextRequest(props.context, () => ({ password: "secret-decrypted", description: "description" }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewPasswordButton).toBeNull();
      expect(page.copyPasswordButton).not.toBeNull();
    });

    it("As LU, I shouldn't be able to preview secret password of a resource if denied by RBAC.", async () => {
      expect.assertions(2);
      const props = deniedRbacProps(); // The props to pass
      mockContextRequest(props.context, () => ({ password: "secret-decrypted", description: "description" }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewPasswordButton).toBeNull();
      expect(page.password).not.toBeNull();
    });

    it("As LU, I should preview the secret totp of a resource ", async () => {
      expect.assertions(2);
      const props = totpResourceProps(); // The props to pass
      const totp = defaultTotpViewModelDto();
      mockContextRequest(props.context, () => ({
        password: "secret-decrypted",
        description: "description",
        totp: totp,
      }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewTotpButton.hasAttribute("disabled")).toBeFalsy();

      await page.click(page.previewTotpButton);
      const code = TotpCodeGeneratorService.generate(totp);
      expect(page.totpText.replace(/\s/, "")).toStrictEqual(code);
    });

    it("As LU, I should not see username and password of a resource from a standalone totp", async () => {
      expect.assertions(3);
      const props = standaloneTotpResourceProps(); // The props to pass
      const totp = defaultTotpViewModelDto();
      mockContextRequest(props.context, () => ({ totp: totp }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.username).toBeNull();
      expect(page.password).toBeNull();
      expect(page.totp).not.toBeNull();
    });

    it("As LU, I shouldn't be able to preview secret totp of a resource if disabled by API flag", async () => {
      expect.assertions(1);
      const props = disabledApiFlagsProps();
      mockContextRequest(props.context, () => ({
        password: "secret-decrypted",
        description: "description",
        totp: defaultTotpViewModelDto(),
      }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewTotpButton).toBeNull();
    });

    it("As LU, I shouldn't be able to preview secret totp of a resource if denied by RBAC.", async () => {
      expect.assertions(1);
      const props = deniedRbacProps(); // The props to pass
      mockContextRequest(props.context, () => ({
        password: "secret-decrypted",
        description: "description",
        totp: defaultTotpViewModelDto(),
      }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewTotpButton).toBeNull();
    });
  });

  describe("As LU, I should copy the secret.", () => {
    it("As LU, I should be able to copy the secret password of resource by clicking on the password", async () => {
      expect.assertions(4);
      const props = defaultProps(); // The props to pass
      mockContextRequest(props.context, () => ({ password: "secret-decrypted", description: "description" }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.passwordText).toStrictEqual("Copy to clipboard");
      expect(page.password.hasAttribute("disabled")).toBeFalsy();

      await page.click(page.password);

      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.secret.find-by-resource-id",
        props.context.storage.local.get(["resources"]).resources[0].id,
      );
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        "secret-decrypted",
      );
    });

    it("As LU, I should be able to copy the secret password of resource by clicking on the copy icon", async () => {
      expect.assertions(2);
      const props = defaultProps(); // The props to pass
      mockContextRequest(props.context, () => ({ password: "secret-decrypted", description: "description" }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyPasswordButton);

      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.secret.find-by-resource-id",
        props.context.storage.local.get(["resources"]).resources[0].id,
      );
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        "secret-decrypted",
      );
    });

    it("As LU, I should not be able to copy the secret password of resource  if denied by RBAC.", async () => {
      expect.assertions(3);
      const props = deniedRbacProps(); // The props to pass
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.passwordText).toStrictEqual("Copy to clipboard");
      expect(page.password.hasAttribute("disabled")).toBeTruthy();
      expect(page.copyPasswordButton).toBeNull();
    });

    it("As LU, I should be able to copy the secret totp of resource by clicking on the password", async () => {
      expect.assertions(4);
      const props = totpResourceProps(); // The props to pass
      const totp = defaultTotpViewModelDto();
      mockContextRequest(props.context, () => ({
        password: "secret-decrypted",
        description: "description",
        totp: totp,
      }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.totpText).toStrictEqual("Copy TOTP to clipboard");
      expect(page.totp.hasAttribute("disabled")).toBeFalsy();

      await page.click(page.totp);
      const code = TotpCodeGeneratorService.generate(totp);

      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.secret.find-by-resource-id",
        props.context.storage.local.get(["resources"]).resources[0].id,
      );
      expect(props.context.port.request).toHaveBeenCalledWith("passbolt.clipboard.copy-temporarily", code);
    });

    it("As LU, I should be able to copy the secret totp of resource by clicking on the copy icon", async () => {
      expect.assertions(2);
      const props = totpResourceProps(); // The props to pass
      const totp = defaultTotpViewModelDto();
      mockContextRequest(props.context, () => ({
        password: "secret-decrypted",
        description: "description",
        totp: totp,
      }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyTotpButton);
      const code = TotpCodeGeneratorService.generate(totp);

      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.secret.find-by-resource-id",
        props.context.storage.local.get(["resources"]).resources[0].id,
      );
      expect(props.context.port.request).toHaveBeenCalledWith("passbolt.clipboard.copy-temporarily", code);
    });

    it("As LU, I should not be able to copy the secret totp of resource  if denied by RBAC.", async () => {
      expect.assertions(3);
      const props = totpResourceProps({ rbacContext: denyRbacContext() }); // The props to pass
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.totpText).toStrictEqual("Copy TOTP to clipboard");
      expect(page.totp.hasAttribute("disabled")).toBeTruthy();
      expect(page.copyTotpButton).toBeNull();
    });
  });

  describe("As LU, I should see additional uris.", () => {
    it("As LU, I should be able to see additional uris", async () => {
      expect.assertions(1);
      const props = multipleUrisResourceProps(); // The props to pass
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.additionalUrisSection);

      expect(page.listUris.length).toStrictEqual(4);
    });
  });
  describe("As LU, I should see a passkey resource.", () => {
    it("As LU, I should be able to use a passkey on its site when a sign-in of the page waits for it", async () => {
      expect.assertions(1);
      const props = passkeyResourceProps();
      const passkeyId = (await props.context.storage.local.get(["resources"])).resources[0].id;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", () => "https://example.com/login");
      props.context.port.addRequestListener("passbolt.passkey.get-tab-pending-requests", () => [
        { id: "d57c10f5-639d-5160-9c81-8a0c6c4ec856", rp_id: "example.com", passkey_ids: [passkeyId] },
      ]);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });
      await waitForTrue(() => page.useOnThisPageButton);
      expect(page.useOnThisPageButton.classList.contains("disabled")).toBe(false);
    });

    it("As LU, I should not be able to use a passkey on its site when the organisation disabled the passkey interception", async () => {
      expect.assertions(2);
      const props = passkeyResourceProps();
      props.context.siteSettings = new SiteSettingsEntity(passkeyInterceptionDisabledSiteSettings());
      const passkeyId = (await props.context.storage.local.get(["resources"])).resources[0].id;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", () => "https://example.com/login");
      props.context.port.addRequestListener("passbolt.passkey.get-tab-pending-requests", () => [
        { id: "d57c10f5-639d-5160-9c81-8a0c6c4ec856", rp_id: "example.com", passkey_ids: [passkeyId] },
      ]);
      jest.spyOn(props.context.port, "request");
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });
      await act(async () => {
        await Promise.all(props.context.port.request.mock.results.map((result) => result.value));
      });

      expect(page.useOnThisPageButton).toBeNull();
      expect(props.context.port.request).not.toHaveBeenCalledWith(
        "passbolt.passkey.get-tab-pending-requests",
        expect.anything(),
      );
    });

    it("As LU, I should see the username, domain and PRF support of a passkey, and no uri, password, totp or use on this page off its site", async () => {
      expect.assertions(5);
      const props = passkeyResourceProps();
      const passkeyId = (await props.context.storage.local.get(["resources"])).resources[0].id;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", () => "https://other.com/login");
      props.context.port.addRequestListener("passbolt.passkey.get-tab-pending-requests", () => [
        { id: "d57c10f5-639d-5160-9c81-8a0c6c4ec856", rp_id: "example.com", passkey_ids: [passkeyId] },
      ]);
      jest.spyOn(props.context.port, "request");
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });
      // Let the tab url and the waiting sign-ins reach the page before asserting the action is absent.
      await act(async () => {
        await Promise.all(props.context.port.request.mock.results.map((result) => result.value));
      });

      expect(page.propertyNames).toStrictEqual(["Username", "Domain", "PRF support"]);
      expect(page.password).toBeNull();
      expect(page.totp).toBeNull();
      expect(page.useOnThisPageButton).toBeNull();
      expect(props.context.port.request).not.toHaveBeenCalledWith(
        "passbolt.secret.find-by-resource-id",
        expect.anything(),
      );
    });
  });

  describe("As LU, I should see and copy a PIN code resource.", () => {
    const pinCodeSecret = () => ({ object_type: "PASSBOLT_SECRET_DATA", pin_code: "482913" });

    it("As LU, I should see the pin code masked, and no username, password, totp, uri or use on this page", async () => {
      expect.assertions(6);
      const props = standalonePinCodeResourceProps();
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.pinCodeText).toStrictEqual("Copy to clipboard");
      expect(page.propertyNames).toStrictEqual(["Pin code", "Notes"]);
      expect(page.username).toBeNull();
      expect(page.password).toBeNull();
      expect(page.totp).toBeNull();
      expect(page.useOnThisPageButton).toBeNull();
    });

    it("As LU, I should still see the link to view the pin code in passbolt", async () => {
      expect.assertions(1);
      const props = standalonePinCodeResourceProps();
      const resourceId = props.context.storage.local.get(["resources"]).resources[0].id;
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.viewInPassboltLink.getAttribute("href")).toStrictEqual(
        `${props.context.userSettings.getTrustedDomain()}/app/passwords/view/${resourceId}`,
      );
    });

    it("As LU, I should be able to copy the pin code by clicking on the copy icon", async () => {
      expect.assertions(2);
      const props = standalonePinCodeResourceProps();
      mockContextRequest(props.context, pinCodeSecret);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyPinCodeButton);

      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.secret.find-by-resource-id",
        props.context.storage.local.get(["resources"]).resources[0].id,
      );
      expect(props.context.port.request).toHaveBeenCalledWith("passbolt.clipboard.copy-temporarily", "482913");
    });

    it("As LU, I should be able to copy the pin code by clicking on the masked value", async () => {
      expect.assertions(1);
      const props = standalonePinCodeResourceProps();
      mockContextRequest(props.context, pinCodeSecret);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.pinCode);

      expect(props.context.port.request).toHaveBeenCalledWith("passbolt.clipboard.copy-temporarily", "482913");
    });

    it("As LU, I should preview and hide the pin code", async () => {
      expect.assertions(3);
      const props = standalonePinCodeResourceProps();
      mockContextRequest(props.context, pinCodeSecret);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewPinCodeButton.hasAttribute("disabled")).toBeFalsy();

      await page.click(page.previewPinCodeButton);
      expect(page.pinCodeText).toStrictEqual("482913");

      await page.click(page.previewPinCodeButton);
      expect(page.pinCodeText).toStrictEqual("Copy to clipboard");
    });

    it("As LU, I shouldn't be able to preview the pin code if disabled by API flag", async () => {
      expect.assertions(2);
      const props = standalonePinCodeResourceProps();
      props.context.siteSettings.canIUse = () => false;
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewPinCodeButton).toBeNull();
      expect(page.copyPinCodeButton).not.toBeNull();
    });

    it("As LU, I shouldn't be able to preview the pin code if denied by RBAC", async () => {
      expect.assertions(1);
      const props = standalonePinCodeResourceProps({ rbacContext: denyRbacContext() });
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewPinCodeButton).toBeNull();
    });

    it("As LU, I should not be able to copy the pin code if denied by RBAC", async () => {
      expect.assertions(3);
      const props = standalonePinCodeResourceProps({ rbacContext: denyRbacContext() });
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.pinCodeText).toStrictEqual("Copy to clipboard");
      expect(page.pinCode.hasAttribute("disabled")).toBeTruthy();
      expect(page.copyPinCodeButton).toBeNull();
    });

    it("As LU, nothing is copied and the pin code stays hidden if I cancel the passphrase", async () => {
      expect.assertions(2);
      const props = standalonePinCodeResourceProps();
      const abortError = new Error("The user aborted the operation");
      abortError.name = "UserAbortsOperationError";
      mockContextRequest(props.context, () => Promise.reject(abortError));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyPinCodeButton);

      expect(props.context.port.request).not.toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        expect.anything(),
      );
      expect(page.pinCodeText).toStrictEqual("Copy to clipboard");
    });

    it("As LU, I should copy and preview the note of a pin code", async () => {
      expect.assertions(3);
      const props = standalonePinCodeResourceProps();
      mockContextRequest(props.context, () => ({ ...pinCodeSecret(), description: "Gate 4, ask for Paul." }));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyNoteButton);
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        "Gate 4, ask for Paul.",
      );

      await page.click(page.previewNoteButton);
      expect(page.notePreviewed.textContent).toStrictEqual("Gate 4, ask for Paul.");
      expect(decryptCalls(props).length).toStrictEqual(1);
    });

    it("As LU, I should be told there is no note when the pin code has none", async () => {
      expect.assertions(2);
      const props = standalonePinCodeResourceProps();
      mockContextRequest(props.context, pinCodeSecret);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyNoteButton);
      expect(page.errorMessage.textContent).toStrictEqual("The note is empty and cannot be copied to clipboard.");

      await page.click(page.previewNoteButton);
      expect(page.notePreviewed.textContent).toStrictEqual("There is no note.");
    });
  });

  describe("As LU, I should see and copy a note resource.", () => {
    const noteSecret = () => ({
      object_type: "PASSBOLT_SECRET_DATA",
      description: "Wifi: office-5G\nThe password is at the reception.",
    });
    const emptyNoteSecret = () => ({ object_type: "PASSBOLT_SECRET_DATA", description: "" });

    it("As LU, I should see the note hidden and the URI, and no username, password, totp or use on this page", async () => {
      expect.assertions(7);
      const props = standaloneNoteResourceProps();
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.propertyNames).toStrictEqual(["Notes", "URI"]);
      expect(page.encryptedNote).not.toBeNull();
      expect(page.uri.textContent).toStrictEqual("https://passbolt.com");
      expect(page.username).toBeNull();
      expect(page.password).toBeNull();
      expect(page.totp).toBeNull();
      expect(page.useOnThisPageButton).toBeNull();
    });

    it("As LU, I should be able to copy the note by clicking on the copy icon", async () => {
      expect.assertions(2);
      const props = standaloneNoteResourceProps();
      mockContextRequest(props.context, noteSecret);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyNoteButton);

      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.secret.find-by-resource-id",
        props.context.storage.local.get(["resources"]).resources[0].id,
      );
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        noteSecret().description,
      );
    });

    it("As LU, I should be able to copy the note by clicking on the masked value", async () => {
      expect.assertions(1);
      const props = standaloneNoteResourceProps();
      mockContextRequest(props.context, noteSecret);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.note);

      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        noteSecret().description,
      );
    });

    it("As LU, I should preview and hide the note", async () => {
      expect.assertions(4);
      const props = standaloneNoteResourceProps();
      mockContextRequest(props.context, noteSecret);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewNoteButton.hasAttribute("disabled")).toBeFalsy();

      await page.click(page.previewNoteButton);
      expect(page.notePreviewed.textContent).toStrictEqual(noteSecret().description);

      await page.click(page.previewNoteButton);
      expect(page.notePreviewed).toBeNull();
      expect(page.encryptedNote).not.toBeNull();
    });

    it("As LU, I shouldn't be able to preview the note if disabled by API flag", async () => {
      expect.assertions(2);
      const props = standaloneNoteResourceProps();
      props.context.siteSettings.canIUse = () => false;
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewNoteButton).toBeNull();
      expect(page.copyNoteButton).not.toBeNull();
    });

    it("As LU, I shouldn't be able to preview the note if denied by RBAC", async () => {
      expect.assertions(1);
      const props = standaloneNoteResourceProps({ rbacContext: denyRbacContext() });
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewNoteButton).toBeNull();
    });

    it("As LU, I should not be able to copy the note if denied by RBAC", async () => {
      expect.assertions(3);
      const props = standaloneNoteResourceProps({ rbacContext: denyRbacContext() });
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.encryptedNote).not.toBeNull();
      expect(page.note.hasAttribute("disabled")).toBeTruthy();
      expect(page.copyNoteButton).toBeNull();
    });

    it("As LU, nothing is copied and the note stays hidden if I cancel the passphrase", async () => {
      expect.assertions(3);
      const props = standaloneNoteResourceProps();
      const abortError = new Error("The user aborted the operation");
      abortError.name = "UserAbortsOperationError";
      mockContextRequest(props.context, () => Promise.reject(abortError));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyNoteButton);
      expect(props.context.port.request).not.toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        expect.anything(),
      );
      expect(page.encryptedNote).not.toBeNull();

      mockContextRequest(props.context, () => Promise.reject(abortError));
      await page.click(page.previewNoteButton);
      expect(page.notePreviewed).toBeNull();
    });

    it("As LU, I should be told when the note is empty", async () => {
      expect.assertions(5);
      const props = standaloneNoteResourceProps();
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      mockContextRequest(props.context, emptyNoteSecret);
      await page.click(page.copyNoteButton);
      expect(page.errorMessage.textContent).toStrictEqual("The note is empty and cannot be copied to clipboard.");
      expect(props.context.port.request).not.toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        expect.anything(),
      );

      await page.click(page.previewNoteButton);
      expect(page.notePreviewed.textContent).toStrictEqual("There is no note.");
      expect(page.errorMessage).toBeNull();
      expect(decryptCalls(props).length).toStrictEqual(1);
    });
  });

  describe("As LU, I should see and copy a custom fields resource.", () => {
    it("As LU, I should see one row per custom field, in order, with its label and hidden value, the URI, and no username, password, totp or use on this page", async () => {
      expect.assertions(8);
      const props = standaloneCustomFieldsResourceProps();
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.propertyNames).toStrictEqual(["Custom fields", "License key", "Port", "no key", "Empty", "URI"]);
      expect(page.customFieldRows.length).toStrictEqual(4);
      expect([0, 1, 2, 3].map((index) => page.customFieldValueText(index))).toStrictEqual(
        Array(4).fill("Copy to clipboard"),
      );
      expect(page.uri.textContent).toStrictEqual("https://passbolt.com");
      expect(page.username).toBeNull();
      expect(page.password).toBeNull();
      expect(page.totp).toBeNull();
      expect(page.useOnThisPageButton).toBeNull();
    });

    it("As LU, I should be able to copy a single custom field value by clicking on the copy icon", async () => {
      expect.assertions(2);
      const props = standaloneCustomFieldsResourceProps();
      mockContextRequest(props.context, standaloneCustomFieldsSecretDto);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyCustomFieldButton(0));

      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.secret.find-by-resource-id",
        props.context.storage.local.get(["resources"]).resources[0].id,
      );
      expect(props.context.port.request).toHaveBeenCalledWith("passbolt.clipboard.copy-temporarily", "XYZ-123");
    });

    it("As LU, I should be able to copy a custom field value by clicking on the masked value", async () => {
      expect.assertions(1);
      const props = standaloneCustomFieldsResourceProps();
      mockContextRequest(props.context, standaloneCustomFieldsSecretDto);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.customFieldValue(0));

      expect(props.context.port.request).toHaveBeenCalledWith("passbolt.clipboard.copy-temporarily", "XYZ-123");
    });

    it("As LU, I should copy number and boolean values as text, decrypting the secret only once", async () => {
      expect.assertions(3);
      const props = standaloneCustomFieldsResourceProps();
      mockContextRequest(props.context, standaloneCustomFieldsSecretDto);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyCustomFieldButton(1));
      await page.click(page.copyCustomFieldButton(2));

      expect(props.context.port.request).toHaveBeenCalledWith("passbolt.clipboard.copy-temporarily", "8080");
      expect(props.context.port.request).toHaveBeenCalledWith("passbolt.clipboard.copy-temporarily", "true");
      expect(decryptCalls(props).length).toStrictEqual(1);
    });

    it("As LU, I should preview each custom field value independently and hide it again", async () => {
      expect.assertions(7);
      const props = standaloneCustomFieldsResourceProps();
      mockContextRequest(props.context, standaloneCustomFieldsSecretDto);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.previewCustomFieldButton(0));
      expect(page.customFieldValueText(0)).toStrictEqual("XYZ-123");
      expect(page.customFieldValueText(1)).toStrictEqual("Copy to clipboard");

      await page.click(page.previewCustomFieldButton(1));
      expect(page.customFieldValueText(0)).toStrictEqual("XYZ-123");
      expect(page.customFieldValueText(1)).toStrictEqual("8080");

      await page.click(page.previewCustomFieldButton(0));
      expect(page.customFieldValueText(0)).toStrictEqual("Copy to clipboard");
      expect(page.customFieldValueText(1)).toStrictEqual("8080");
      expect(decryptCalls(props).length).toStrictEqual(1);
    });

    it("As LU, I should be told when a custom field value is empty", async () => {
      expect.assertions(3);
      const props = standaloneCustomFieldsResourceProps();
      mockContextRequest(props.context, standaloneCustomFieldsSecretDto);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.previewCustomFieldButton(3));
      expect(page.customFieldValueText(3)).toStrictEqual("There is no value");

      await page.click(page.copyCustomFieldButton(3));
      expect(page.errorMessage.textContent).toStrictEqual(
        "The custom field value is empty and cannot be copied to clipboard.",
      );
      expect(props.context.port.request).not.toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        expect.anything(),
      );
    });

    it("As LU, I should see a single row when the resource has no custom fields", async () => {
      expect.assertions(3);
      const props = standaloneEmptyCustomFieldsResourceProps();
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.propertyNames).toStrictEqual(["Custom fields", "URI"]);
      expect(page.customFieldRows.length).toStrictEqual(0);
      expect(page.emptyCustomFields.textContent).toStrictEqual("No custom fields");
    });

    it("As LU, I shouldn't be able to preview the custom fields if disabled by API flag", async () => {
      expect.assertions(2);
      const props = standaloneCustomFieldsResourceProps();
      props.context.siteSettings.canIUse = () => false;
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewCustomFieldButton(0)).toBeNull();
      expect(page.copyCustomFieldButton(0)).not.toBeNull();
    });

    it("As LU, I shouldn't be able to preview the custom fields if denied by RBAC", async () => {
      expect.assertions(1);
      const props = standaloneCustomFieldsResourceProps({ rbacContext: denyRbacContext() });
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.previewCustomFieldButton(0)).toBeNull();
    });

    it("As LU, I should not be able to copy the custom fields if denied by RBAC", async () => {
      expect.assertions(3);
      const props = standaloneCustomFieldsResourceProps({ rbacContext: denyRbacContext() });
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.customFieldValueText(0)).toStrictEqual("Copy to clipboard");
      expect(page.customFieldValue(0).hasAttribute("disabled")).toBeTruthy();
      expect(page.copyCustomFieldButton(0)).toBeNull();
    });

    it("As LU, nothing is copied and the values stay hidden if I cancel the passphrase", async () => {
      expect.assertions(3);
      const props = standaloneCustomFieldsResourceProps();
      const abortError = new Error("The user aborted the operation");
      abortError.name = "UserAbortsOperationError";
      mockContextRequest(props.context, () => Promise.reject(abortError));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyCustomFieldButton(0));
      expect(props.context.port.request).not.toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        expect.anything(),
      );
      expect(page.customFieldValueText(0)).toStrictEqual("Copy to clipboard");

      mockContextRequest(props.context, () => Promise.reject(abortError));
      await page.click(page.previewCustomFieldButton(0));
      expect(page.customFieldValueText(0)).toStrictEqual("Copy to clipboard");
    });
  });

  describe("As LU, I should see the note and the custom fields of a password resource.", () => {
    it.each([
      [
        "v5-default with custom fields",
        () => v5DefaultResourceProps(),
        ["Username", "Password", "Notes", "Custom fields", "License key", "Port", "no key", "Empty", "URI"],
      ],
      [
        "v5-default-with-totp with custom fields",
        () => v5DefaultTotpResourceProps(),
        ["Username", "Password", "TOTP", "Notes", "Custom fields", "License key", "Port", "no key", "Empty", "URI"],
      ],
      [
        "v5-default without custom fields",
        () => v5DefaultResourceProps({}, []),
        ["Username", "Password", "Notes", "URI"],
      ],
      ["password-and-description", () => defaultProps(), ["Username", "Password", "Notes", "URI"]],
      ["password-description-totp", () => totpResourceProps(), ["Username", "Password", "TOTP", "Notes", "URI"]],
    ])("As LU, I should see the rows of a %s resource in order", async (_, buildProps, propertyNames) => {
      expect.assertions(2);
      const props = buildProps();
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      expect(page.propertyNames).toStrictEqual(propertyNames);
      expect(page.useOnThisPageButton).not.toBeNull();
    });

    it.each([
      ["v5-default", () => v5DefaultResourceProps(), v5DefaultSecretDto],
      ["password-and-description", () => defaultProps(), passwordSecret],
      ["password-description-totp", () => totpResourceProps(), passwordSecret],
    ])("As LU, I should copy, preview and hide the note of a %s resource", async (_, buildProps, secret) => {
      expect.assertions(4);
      const props = buildProps();
      mockContextRequest(props.context, secret);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyNoteButton);
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        secret().description,
      );

      await page.click(page.previewNoteButton);
      expect(page.notePreviewed.textContent).toStrictEqual(secret().description);

      await page.click(page.previewNoteButton);
      expect(page.encryptedNote).not.toBeNull();
      expect(decryptCalls(props).length).toStrictEqual(1);
    });

    it("As LU, I should copy a single custom field of a password resource", async () => {
      expect.assertions(2);
      const props = v5DefaultResourceProps();
      mockContextRequest(props.context, v5DefaultSecretDto);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyCustomFieldButton(0));

      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.secret.find-by-resource-id",
        props.context.storage.local.get(["resources"]).resources[0].id,
      );
      expect(props.context.port.request).toHaveBeenCalledWith("passbolt.clipboard.copy-temporarily", "XYZ-123");
    });

    it("As LU, revealing a custom field should mask the password, fields stay revealed together, and revealing the note should mask them", async () => {
      expect.assertions(7);
      const props = v5DefaultResourceProps();
      mockContextRequest(props.context, v5DefaultSecretDto);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.previewPasswordButton);
      expect(page.passwordText).toStrictEqual("secret-decrypted");

      await page.click(page.previewCustomFieldButton(0));
      expect(page.passwordText).toStrictEqual("Copy to clipboard");
      expect(page.customFieldValueText(0)).toStrictEqual("XYZ-123");

      await page.click(page.previewCustomFieldButton(1));
      expect(page.customFieldValueText(0)).toStrictEqual("XYZ-123");
      expect(page.customFieldValueText(1)).toStrictEqual("8080");

      await page.click(page.previewNoteButton);
      expect(page.notePreviewed.textContent).toStrictEqual(v5DefaultSecretDto().description);
      expect([0, 1].map((index) => page.customFieldValueText(index))).toStrictEqual(Array(2).fill("Copy to clipboard"));
    });

    it("As LU, I should decrypt once across the note, a custom field, the password and the TOTP, a masked note holding no plaintext", async () => {
      expect.assertions(4);
      const props = v5DefaultTotpResourceProps();
      const secret = { ...v5DefaultSecretDto(), totp: defaultTotpViewModelDto() };
      mockContextRequest(props.context, () => secret);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.previewNoteButton);
      await page.click(page.previewCustomFieldButton(0));
      expect(page.rowOf("secret-note").textContent).not.toContain(secret.description);
      expect(page.secretTitle("secret-note")).toStrictEqual("Click to copy");

      await page.click(page.copyPasswordButton);
      await page.click(page.copyTotpButton);
      expect(copyCalls(props).length).toStrictEqual(2);
      expect(decryptCalls(props).length).toStrictEqual(1);
    });

    it("As LU, I should copy the note of a password resource from the offline secret when my session is offline", async () => {
      expect.assertions(3);
      const props = v5DefaultResourceProps({
        activeSession: new UserActiveSessionEntity(offlineUserActiveSessionDto()),
      });
      mockContextRequest(props.context, v5DefaultSecretDto);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyNoteButton);

      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.offline.find-secret-by-resource-id",
        props.context.storage.local.get(["resources"]).resources[0].id,
      );
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        v5DefaultSecretDto().description,
      );
      expect(decryptCalls(props).length).toStrictEqual(0);
    });

    it("As LU, I should copy a custom field of a password resource from the offline secret when my session is offline", async () => {
      expect.assertions(3);
      const props = v5DefaultResourceProps({
        activeSession: new UserActiveSessionEntity(offlineUserActiveSessionDto()),
      });
      mockContextRequest(props.context, v5DefaultSecretDto);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyCustomFieldButton(0));

      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.offline.find-secret-by-resource-id",
        props.context.storage.local.get(["resources"]).resources[0].id,
      );
      expect(props.context.port.request).toHaveBeenCalledWith("passbolt.clipboard.copy-temporarily", "XYZ-123");
      expect(decryptCalls(props).length).toStrictEqual(0);
    });
  });

  describe("As LU, I should have one secret revealed at a time and one decryption per visit.", () => {
    const passwordAndTotpSecret = (totp) => ({ password: "secret-decrypted", description: "description", totp });

    it("As LU, revealing the TOTP should mask the revealed password without decrypting again", async () => {
      expect.assertions(4);
      const props = totpResourceProps();
      const totp = defaultTotpViewModelDto();
      mockContextRequest(props.context, () => passwordAndTotpSecret(totp));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.previewPasswordButton);
      expect(page.passwordText).toStrictEqual("secret-decrypted");

      await page.click(page.previewTotpButton);
      expect(page.totpText.replace(/\s/, "")).toStrictEqual(TotpCodeGeneratorService.generate(totp));
      expect(page.passwordText).toStrictEqual("Copy to clipboard");
      expect(decryptCalls(props).length).toStrictEqual(1);
    });

    it("As LU, a masked row should hold no plaintext while another row is revealed", async () => {
      expect.assertions(3);
      const props = totpResourceProps();
      const totp = defaultTotpViewModelDto();
      mockContextRequest(props.context, () => passwordAndTotpSecret(totp));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.previewTotpButton);

      expect(page.totpText.replace(/\s/, "")).toStrictEqual(TotpCodeGeneratorService.generate(totp));
      expect(page.rowOf("secret-password").textContent).not.toContain("secret-decrypted");
      expect(page.secretTitle("secret-password")).toStrictEqual("Click to copy");
    });

    it("As LU, I should decrypt once per visit whatever the rows I reveal or copy", async () => {
      expect.assertions(2);
      const props = totpResourceProps();
      const totp = defaultTotpViewModelDto();
      mockContextRequest(props.context, () => passwordAndTotpSecret(totp));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.previewPasswordButton);
      await page.click(page.copyTotpButton);
      await page.click(page.previewTotpButton);
      await page.click(page.copyPasswordButton);

      expect(copyCalls(props).length).toStrictEqual(2);
      expect(decryptCalls(props).length).toStrictEqual(1);
    });

    it("As LU, hiding a secret should keep it decrypted for the visit", async () => {
      expect.assertions(4);
      const props = defaultProps();
      mockContextRequest(props.context, passwordSecret);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.previewPasswordButton);
      expect(page.passwordText).toStrictEqual("secret-decrypted");
      await page.click(page.previewPasswordButton);
      expect(page.passwordText).toStrictEqual("Copy to clipboard");

      await page.click(page.copyPasswordButton);
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.clipboard.copy-temporarily",
        "secret-decrypted",
      );
      expect(decryptCalls(props).length).toStrictEqual(1);
    });

    it("As LU, the decrypted secret should be dropped when I leave the page", async () => {
      expect.assertions(2);
      const props = defaultProps();
      mockContextRequest(props.context, passwordSecret);
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.previewPasswordButton);
      expect(decryptCalls(props).length).toStrictEqual(1);
      page.unmount();

      mockContextRequest(props.context, passwordSecret);
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });
      await page.click(page.previewPasswordButton);
      expect(decryptCalls(props).length).toStrictEqual(2);
    });

    it("As LU, only the row copied last should show the copied state and the clipboard timer", async () => {
      expect.assertions(8);
      const props = totpResourceProps();
      const totp = defaultTotpViewModelDto();
      mockContextRequest(props.context, () => passwordAndTotpSecret(totp));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      await page.click(page.copyTotpButton);
      await waitForTrue(() => page.copyIconState(page.copyTotpButton) === "done");
      expect(page.hasTimer(page.copyTotpButton)).toBeTruthy();

      await page.click(page.copyPasswordButton);
      await waitForTrue(() => page.copyIconState(page.copyPasswordButton) === "done");
      expect(page.copyIconState(page.copyTotpButton)).toStrictEqual("default");
      expect(page.hasTimer(page.copyTotpButton)).toBeFalsy();
      expect(page.hasTimer(page.copyPasswordButton)).toBeTruthy();

      await page.click(page.copyLoginButton);
      await waitForTrue(() => page.copyIconState(page.copyLoginButton) === "done");
      expect(props.context.port.request).toHaveBeenCalledWith("passbolt.clipboard.copy", "admin@passbolt.com");
      expect(page.copyIconState(page.copyPasswordButton)).toStrictEqual("default");
      expect(page.hasTimer(page.copyPasswordButton)).toBeFalsy();
      expect(page.copyIconState(page.copyTotpButton)).toStrictEqual("default");
    });

    it("As LU, the copied state should go back to default when the clipboard is flushed", async () => {
      expect.assertions(4);
      jest.useFakeTimers();
      try {
        const props = defaultProps();
        // Every request answers at once: the port mock answers through a timer otherwise.
        jest
          .spyOn(props.context.port, "request")
          .mockImplementation((message) =>
            message === "passbolt.secret.find-by-resource-id" ? passwordSecret() : undefined,
          );
        let page;
        await act(async () => {
          page = new ResourceViewPagePage(props);
        });

        await act(async () => {
          fireEvent.click(page.copyPasswordButton);
        });
        expect(page.copyIconState(page.copyPasswordButton)).toStrictEqual("done");
        expect(page.hasTimer(page.copyPasswordButton)).toBeTruthy();

        act(() => {
          jest.advanceTimersByTime(30000);
        });
        expect(page.copyIconState(page.copyPasswordButton)).toStrictEqual("default");
        expect(page.hasTimer(page.copyPasswordButton)).toBeFalsy();
      } finally {
        jest.clearAllTimers();
        jest.useRealTimers();
      }
    });

    it("As LU, revealing two custom fields during one decryption should decrypt once and reveal both", async () => {
      expect.assertions(3);
      const props = standaloneCustomFieldsResourceProps();
      let resolveDecryption;
      mockContextRequest(props.context, () => new Promise((resolve) => (resolveDecryption = resolve)));
      let page;
      await act(async () => {
        page = new ResourceViewPagePage(props);
      });

      fireEvent.click(page.previewCustomFieldButton(0));
      fireEvent.click(page.previewCustomFieldButton(1));
      await act(async () => {
        resolveDecryption(standaloneCustomFieldsSecretDto());
      });

      expect(decryptCalls(props).length).toStrictEqual(1);
      expect(page.customFieldValueText(0)).toStrictEqual("XYZ-123");
      expect(page.customFieldValueText(1)).toStrictEqual("8080");
    });
  });
});
