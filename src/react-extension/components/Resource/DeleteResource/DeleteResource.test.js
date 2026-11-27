/**
 * Passbolt ~ Open source password manager for teams
 * Copyright (c) 2020 Passbolt SA (https://www.passbolt.com)
 *
 * Licensed under GNU Affero General Public License version 3 of the or any later version.
 * For full copyright and license information, please see the LICENSE.txt
 * Redistributions of files must retain the above copyright notice.
 *
 * @copyright     Copyright (c) 2020 Passbolt SA (https://www.passbolt.com)
 * @license       https://opensource.org/licenses/AGPL-3.0 AGPL License
 * @link          https://www.passbolt.com Passbolt(tm)
 * @since         2.11.0
 */

/**
 * Unit tests on DisplayComments in regard of specifications
 */

import {
  defaultPropsOneResource,
  defaultPropsMultipleResource,
  propsWithPasskeyResource,
  propsWithSinglePasskeyResource,
} from "./DeleteResource.test.data";
import DeleteResourcePage from "./DeleteResource.test.page";
import { fireEvent } from "@testing-library/react";
import PassboltApiFetchError from "../../../../shared/lib/Error/PassboltApiFetchError";

beforeEach(() => {
  jest.resetModules();
  jest.resetAllMocks();
});

describe("See Password Delete Dialog", () => {
  let page; // The page to test against

  describe("As LU I can delete one resource", () => {
    let propsOneResource;

    /**
     * Given a selected resource
     * Then I should see the name of the resource I can delete
     * Then I can delete it
     * Then I should see a toaster message
     */

    beforeEach(() => {
      propsOneResource = defaultPropsOneResource(); // The props to pass
      page = new DeleteResourcePage(propsOneResource);
    });

    it("As LU I should know what resource I am deleting", () => {
      expect.assertions(9);
      expect(page.deleteResourcePageObject.exists()).toBeTruthy();
      // title
      expect(page.deleteResourcePageObject.dialogTitle).not.toBeNull();
      expect(page.deleteResourcePageObject.dialogTitle.textContent).toBe("Delete resource?");
      // close button
      expect(page.deleteResourcePageObject.closeButton).not.toBeNull();
      // submit button
      expect(page.deleteResourcePageObject.saveButton).not.toBeNull();
      expect(page.deleteResourcePageObject.saveButton.textContent).toBe("Delete");
      // cancel button
      expect(page.deleteResourcePageObject.cancelButton).not.toBeNull();
      expect(page.deleteResourcePageObject.cancelButton.textContent).toBe("Cancel");
      // resource name
      expect(page.deleteResourcePageObject.resourceName).not.toBeNull();
    });

    it("As LU I should see a toaster message after deleting a resource", async () => {
      const submitButton = page.deleteResourcePageObject.saveButton;
      expect.assertions(3);
      // Mock the request function to make it the expected result
      jest.spyOn(propsOneResource.actionFeedbackContext, "displaySuccess");
      jest.spyOn(propsOneResource.context.port, "request").mockImplementationOnce(() => jest.fn());

      await page.deleteResourcePageObject.click(submitButton);

      const resourceIds = propsOneResource.resources.map((resource) => resource.id);
      expect(propsOneResource.context.port.request).toHaveBeenCalledWith("passbolt.resources.delete-all", resourceIds);
      expect(propsOneResource.actionFeedbackContext.displaySuccess).toHaveBeenCalledTimes(1);
      expect(propsOneResource.onClose).toHaveBeenCalledTimes(1);
    });

    it("As LU I should be able to cancel the operation by clicking on the cancel button", async () => {
      const cancelButton = page.deleteResourcePageObject.cancelButton;

      await page.deleteResourcePageObject.click(cancelButton);

      expect.assertions(1);
      expect(propsOneResource.onClose).toHaveBeenCalledTimes(1);
    });

    it("As LU I should be able to cancel the edition with the keyboard (escape)", () => {
      // Escape key pressed event
      const escapeKeyDown = { keyCode: 27 };
      fireEvent.keyDown(page.deleteResourcePageObject.dialogTitle, escapeKeyDown);

      expect.assertions(1);
      expect(propsOneResource.onClose).toHaveBeenCalledTimes(1);
    });

    it("Displays an error when the API call fail", async () => {
      const submitButton = page.deleteResourcePageObject.saveButton;
      // Mock the request function to make it return an error.
      jest.spyOn(propsOneResource.context.port, "request").mockImplementationOnce(() => {
        throw new PassboltApiFetchError("Jest simulate API error.");
      });

      await page.deleteResourcePageObject.click(submitButton);

      // Throw general error message
      expect.assertions(2);
      expect(page.deleteResourcePageObject.errorDialog).not.toBeNull();
      expect(page.deleteResourcePageObject.errorDialogMessage).not.toBeNull();
    });

    it("As LU I want to see a long  resource/tag/folders name fitting its delete dialog", async () => {
      expect(page.deleteResourcePageObject.tagName.classList.contains("dialog-variable")).toBeTruthy();
    });
  });

  describe("As LU I can delete multiple resources", () => {
    const propsMultipleResource = defaultPropsMultipleResource(); // The props to pass

    /**
     * Given multiple selected resource
     * Then I can delete it
     * Then I should see a toaster message
     */

    beforeEach(() => {
      page = new DeleteResourcePage(propsMultipleResource);
    });

    it("As LU I should see a toaster message after deleting multiple resource", async () => {
      const submitButton = page.deleteResourcePageObject.saveButton;
      // Mock the request function to make it the expected result
      jest.spyOn(propsMultipleResource.actionFeedbackContext, "displaySuccess");
      jest.spyOn(propsMultipleResource.context.port, "request").mockImplementationOnce(() => jest.fn());

      await page.deleteResourcePageObject.click(submitButton);
      const resourceIds = propsMultipleResource.resources.map((resource) => resource.id);
      expect.assertions(2);
      expect(propsMultipleResource.context.port.request).toHaveBeenCalledWith(
        "passbolt.resources.delete-all",
        resourceIds,
      );
      expect(propsMultipleResource.actionFeedbackContext.displaySuccess).toHaveBeenCalledTimes(1);
    });
  });

  describe("As LU I am told to remove a deleted passkey from the website", () => {
    it("As LU I should see the passkey notice when deleting a single passkey", () => {
      expect.assertions(3);
      const props = propsWithSinglePasskeyResource();
      page = new DeleteResourcePage(props);
      expect(page.deleteResourcePageObject.dialogTitle.textContent).toBe("Delete resource?");
      expect(page.deleteResourcePageObject.resourceName.textContent).toBe(props.resources[0].metadata.name);
      expect(page.deleteResourcePageObject.passkeyNotice.textContent).toContain(
        "Warning: Passkeys will remain active on their respective websites until you delete them there.",
      );
    });

    it("As LU I should see the passkey notice when a passkey is among the resources to delete", () => {
      expect.assertions(1);
      page = new DeleteResourcePage(propsWithPasskeyResource());
      expect(page.deleteResourcePageObject.passkeyNotice.textContent).toContain(
        "Warning: Passkeys will remain active on their respective websites until you delete them there.",
      );
    });

    it("As LU I should not see the passkey notice when no passkey is among the resources to delete", () => {
      expect.assertions(1);
      page = new DeleteResourcePage(defaultPropsMultipleResource());
      expect(page.deleteResourcePageObject.passkeyNotice).toBeNull();
    });
  });
});
