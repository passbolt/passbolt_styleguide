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
import { waitForTrue } from "../../../../test/utils/waitFor";
import PasskeyCreatePagePage from "./PasskeyCreatePage.test.page";
import {
  defaultPasskeyCreateRequestDto,
  defaultProps,
  mockCreateError,
  mockCreateRequest,
} from "./PasskeyCreatePage.test.data";

beforeEach(() => {
  jest.resetModules();
});

describe("PasskeyCreatePage", () => {
  /**
   * Render the page once the background gave the create request.
   * @param {object} props The props.
   * @returns {Promise<PasskeyCreatePagePage>}
   */
  const renderWithRequest = async (props) => {
    const page = new PasskeyCreatePagePage(props);
    await waitForTrue(() => page.name !== null);
    return page;
  };

  it("As a signed-in user asked to save a passkey, I should see the domain and the name the site gave, with more information closed", async () => {
    expect.assertions(6);
    const props = defaultProps();
    mockCreateRequest(props.context);
    const page = await renderWithRequest(props);
    expect(page.title.textContent).toStrictEqual("Would you like to save this passkey?");
    expect(page.titleDomain.textContent).toStrictEqual("For example.com");
    expect(page.titleDomain.firstElementChild.tagName).toStrictEqual("BDI");
    expect(page.name.value).toStrictEqual("Example");
    expect(page.moreInformationButton.getAttribute("aria-expanded")).toStrictEqual("false");
    expect(page.domain).toBeNull();
  });

  it.each([
    ["Enabled", true],
    ["Disabled", false],
  ])(
    "As a signed-in user, I should see the username, domain and PRF support %s in more information",
    async (expectedPrfSupport, prfSupport) => {
      expect.assertions(3);
      const props = defaultProps();
      mockCreateRequest(props.context, defaultPasskeyCreateRequestDto({ prf_support: prfSupport }));
      const page = await renderWithRequest(props);
      await page.clickOnMoreInformation();
      expect(page.userName.textContent).toStrictEqual("ada@example.com");
      expect(page.domain.textContent).toStrictEqual("example.com");
      expect(page.prfSupport.textContent).toStrictEqual(expectedPrfSupport);
    },
  );

  it("As a signed-in user, I should close more information again", async () => {
    expect.assertions(1);
    const props = defaultProps();
    mockCreateRequest(props.context);
    const page = await renderWithRequest(props);
    await page.clickOnMoreInformation();
    await page.clickOnMoreInformation();
    expect(page.domain).toBeNull();
  });

  it("As a signed-in user asked to save a passkey, I should see the names the site gave as plain text isolated from the page direction", async () => {
    expect.assertions(3);
    const props = defaultProps();
    const markup = '<img src="x" alt="injected">';
    const rightToLeftOverride = String.fromCharCode(0x202e);
    mockCreateRequest(
      props.context,
      defaultPasskeyCreateRequestDto({ name: markup, user_name: `${rightToLeftOverride}evil` }),
    );
    const page = await renderWithRequest(props);
    await page.clickOnMoreInformation();
    expect(page.name.value).toStrictEqual(markup);
    expect(page.name.parentElement.querySelector("img")).toBeNull();
    expect(page.userName.firstElementChild.tagName).toStrictEqual("BDI");
  });

  it("As a signed-in user, I should save the passkey and close the window", async () => {
    expect.assertions(3);
    const props = defaultProps();
    mockCreateRequest(props.context);
    const create = jest.fn();
    props.context.port.addRequestListener("passbolt.passkey.create", create);
    const page = await renderWithRequest(props);
    await page.clickOnSave();
    expect(create.mock.calls[0].slice(0, 2)).toStrictEqual([props.context.bootstrapRequestId, "Example"]);
    expect(props.context.setWindowBlurBehaviour).toHaveBeenCalledWith(false);
    expect(props.context.closeWindow).toHaveBeenCalledTimes(1);
  });

  it("As a signed-in user, I should save the passkey by pressing Enter in its name", async () => {
    expect.assertions(1);
    const props = defaultProps();
    mockCreateRequest(props.context);
    const create = jest.fn();
    props.context.port.addRequestListener("passbolt.passkey.create", create);
    const page = await renderWithRequest(props);
    await page.pressEnterInName();
    expect(create.mock.calls[0].slice(0, 2)).toStrictEqual([props.context.bootstrapRequestId, "Example"]);
  });

  it.each([
    ["a name of my choice", "Work account", "Work account"],
    ["a cleared name", "", "no name"],
    ["a name made of spaces", "   ", "   "],
  ])("As a signed-in user, I should save the passkey with %s", async (_, name, expectedName) => {
    expect.assertions(1);
    const props = defaultProps();
    mockCreateRequest(props.context);
    const create = jest.fn();
    props.context.port.addRequestListener("passbolt.passkey.create", create);
    const page = await renderWithRequest(props);
    await page.fillName(name);
    await page.clickOnSave();
    expect(create.mock.calls[0].slice(0, 2)).toStrictEqual([props.context.bootstrapRequestId, expectedName]);
  });

  it("As a signed-in user, I should not type a name longer than a resource name can be", async () => {
    expect.assertions(1);
    const props = defaultProps();
    mockCreateRequest(props.context);
    const page = await renderWithRequest(props);
    expect(page.name.maxLength).toStrictEqual(255);
  });

  it("As a signed-in user, I should be told when a passkey for this account is already saved", async () => {
    expect.assertions(4);
    const props = defaultProps();
    mockCreateRequest(props.context);
    mockCreateError(props.context, "A passkey for this account is already saved.", "PasskeyCredentialExcludedError");
    const page = await renderWithRequest(props);
    await page.clickOnSave();
    expect(page.alreadySavedMessage.textContent).toStrictEqual(
      "Warning: A passkey for this account is already saved in Passbolt.",
    );
    expect(page.closeButton.textContent).toStrictEqual("Close");
    expect(page.useAnotherAuthenticatorLink).toBeNull();
    expect(props.context.closeWindow).not.toHaveBeenCalled();
  });

  it("As a signed-in user, I should see why the passkey could not be saved, and save again or use another authenticator", async () => {
    expect.assertions(5);
    const props = defaultProps();
    mockCreateRequest(props.context);
    props.context.port.addRequestListener("passbolt.passkey.create", () => {
      throw new Error("Could not save.");
    });
    const page = await renderWithRequest(props);
    await page.clickOnSave();
    expect(page.errorMessage.textContent).toStrictEqual("Could not save.");
    expect(page.saveButton.disabled).toBe(false);
    expect(page.isUseAnotherAuthenticatorDisabled).toBe(false);
    expect(page.closeButton).toBeNull();
    expect(props.context.setWindowBlurBehaviour).toHaveBeenLastCalledWith(true);
  });

  it("As a signed-in user, I should save the passkey again after a failed save", async () => {
    expect.assertions(2);
    const props = defaultProps();
    mockCreateRequest(props.context);
    const create = jest
      .fn()
      .mockImplementationOnce(() => {
        throw new Error("Could not save.");
      })
      .mockImplementationOnce(() => {});
    props.context.port.addRequestListener("passbolt.passkey.create", create);
    const page = await renderWithRequest(props);
    await page.clickOnSave();
    await page.clickOnSave();
    expect(page.errorMessage).toBeNull();
    expect(props.context.closeWindow).toHaveBeenCalledTimes(1);
  });

  it("As a signed-in user who cleared the name, I should still see it empty after a failed save", async () => {
    expect.assertions(3);
    const props = defaultProps();
    mockCreateRequest(props.context);
    const create = jest.fn(() => {
      throw new Error("Could not save.");
    });
    props.context.port.addRequestListener("passbolt.passkey.create", create);
    const page = await renderWithRequest(props);
    await page.fillName("");
    await page.clickOnSave();
    expect(create.mock.calls[0].slice(0, 2)).toStrictEqual([props.context.bootstrapRequestId, "no name"]);
    expect(page.errorMessage.textContent).toStrictEqual("Could not save.");
    expect(page.name.value).toStrictEqual("");
  });

  it("As a signed-in user, I should only close the window when the site could not register the saved passkey", async () => {
    expect.assertions(4);
    const props = defaultProps();
    mockCreateRequest(props.context);
    mockCreateError(props.context, "The passkey may be saved in Passbolt.", "PasskeyNotRegisteredError");
    const page = await renderWithRequest(props);
    await page.clickOnSave();
    expect(page.notRegisteredMessage.textContent).toStrictEqual(
      "Warning: The passkey may be saved in Passbolt, but the website could not register it.",
    );
    expect(page.errorMessage).toBeNull();
    expect(page.closeButton.textContent).toStrictEqual("Close");
    expect(page.saveButton).toBeNull();
  });

  it("As a signed-in user who cancels the passphrase prompt, I should be back on the save window", async () => {
    expect.assertions(4);
    const props = defaultProps();
    mockCreateRequest(props.context);
    props.context.port.addRequestListener("passbolt.passkey.create", () => {
      const error = new Error("The dialog has been closed.");
      error.name = "UserAbortsOperationError";
      throw error;
    });
    const page = await renderWithRequest(props);
    await page.clickOnSave();
    expect(props.context.closeWindow).not.toHaveBeenCalled();
    expect(page.errorMessage).toBeNull();
    expect(page.saveButton.disabled).toBe(false);
    expect(page.isUseAnotherAuthenticatorDisabled).toBe(false);
  });

  it("As a signed-in user, the window should restore its blur behaviour after a failed save", async () => {
    expect.assertions(1);
    const props = defaultProps();
    props.context.shouldCloseAtWindowBlur = false;
    mockCreateRequest(props.context);
    props.context.port.addRequestListener("passbolt.passkey.create", () => {
      throw new Error("Could not save.");
    });
    const page = await renderWithRequest(props);
    await page.clickOnSave();
    expect(props.context.setWindowBlurBehaviour.mock.calls).toStrictEqual([[false], [false]]);
  });

  it("As a signed-in user, the window should close when the site ends the request", async () => {
    expect.assertions(1);
    const props = defaultProps();
    mockCreateRequest(props.context);
    await renderWithRequest(props);
    await props.context.port.emit("passbolt.passkey.request-ended");
    expect(props.context.closeWindow).toHaveBeenCalledTimes(1);
  });

  it("As a signed-in user who left the page, the window should not close when the site ends the request", async () => {
    expect.assertions(1);
    const props = defaultProps();
    mockCreateRequest(props.context);
    const page = await renderWithRequest(props);
    page.unmount();
    await props.context.port.emit("passbolt.passkey.request-ended");
    expect(props.context.closeWindow).not.toHaveBeenCalled();
  });

  it("As a signed-in user, I should not see the username the site left empty", async () => {
    expect.assertions(2);
    const props = defaultProps();
    mockCreateRequest(props.context, defaultPasskeyCreateRequestDto({ user_name: "" }));
    const page = await renderWithRequest(props);
    await page.clickOnMoreInformation();
    expect(page.userName).toBeNull();
    expect(page.domain.textContent).toStrictEqual("example.com");
  });

  it("As a signed-in user, I should be told when the site no longer waits for the passkey", async () => {
    expect.assertions(3);
    const props = defaultProps();
    props.context.port.addRequestListener("passbolt.passkey.get-pending-request", () => {
      throw new Error("The passkey request is no longer pending.");
    });
    const page = new PasskeyCreatePagePage(props);
    await waitForTrue(() => page.errorMessage !== null);
    expect(page.errorMessage.textContent).toStrictEqual("The passkey request is no longer pending.");
    expect(page.closeButton.textContent).toStrictEqual("Close");
    expect(page.saveButton).toBeNull();
  });

  it("As a signed-in user, I should leave the passkey to another authenticator without saving it", async () => {
    expect.assertions(2);
    const props = defaultProps();
    mockCreateRequest(props.context);
    const create = jest.fn();
    props.context.port.addRequestListener("passbolt.passkey.create", create);
    const page = await renderWithRequest(props);
    await page.clickOnUseAnotherAuthenticator();
    expect(props.context.closeWindow).toHaveBeenCalledTimes(1);
    expect(create).not.toHaveBeenCalled();
  });

  it("As a signed-in user, I should not leave the passkey to another authenticator while it is being saved", async () => {
    expect.assertions(2);
    const props = defaultProps();
    mockCreateRequest(props.context);
    props.context.port.addRequestListener("passbolt.passkey.create", () => new Promise(() => {}));
    const page = await renderWithRequest(props);
    await page.clickOnSave();
    await page.clickOnUseAnotherAuthenticator();
    expect(page.isUseAnotherAuthenticatorDisabled).toBe(true);
    expect(props.context.closeWindow).not.toHaveBeenCalled();
  });
});
