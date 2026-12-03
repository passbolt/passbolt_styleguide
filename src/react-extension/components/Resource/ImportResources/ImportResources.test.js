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
 * Unit tests on ImportResources in regard of specifications
 */
import PassboltApiFetchError from "../../../../shared/lib/Error/PassboltApiFetchError";
import { waitFor } from "@testing-library/react";
import { defaultProps, propsWithDenyUiAction } from "./ImportResources.test.data";
import ImportResourcesResult from "./ImportResourcesResult";
import NotifyError from "../../Common/Error/NotifyError/NotifyError";
import NotifyQuotaExceeded from "../../Quotas/NotifyQuotaExceeded/NotifyQuotaExceeded";
import { QUOTA_EXCEEDED_ERROR_CODE, QUOTA_OPERATIONS } from "../../../../shared/models/entity/quotas/QuotaCollection";
import ImportResourcesPage from "./ImportResources.test.page";
import { defaultUserAppContext } from "../../../contexts/ExtAppContext.test.data";
import { act } from "react";
import { waitForTrue } from "../../../../../test/utils/waitFor";

beforeEach(() => {
  jest.resetModules();
});

describe("ImportResources", () => {
  let page; // The page to test against
  const props = defaultProps(); // The props to pass

  const mockContextRequest = (implementation) =>
    jest.spyOn(props.context.port, "request").mockImplementation(implementation);

  describe("As LU I can start import a file", () => {
    /**
     * I should see the password import dialog
     */
    beforeEach(async () => {
      await act(async () => (page = new ImportResourcesPage(props)));
    });

    it("As LU I see a success dialog after importing a file with success", async () => {
      expect.assertions(9);
      expect(page.exists()).toBeTruthy();
      expect(page.title).toBe("Import passwords");
      const file = new File(["test"], "import.csv", { type: "text/csv" });
      // check fields in the form
      await page.selectImportFile(file);
      expect(page.importFolder.checked).toBeTruthy();
      expect(page.importTag.checked).toBeTruthy();
      // Fill the form
      await page.checkImportTag();
      await page.checkImportFolder();

      const requestMockImpl = jest.fn((message, data) => data);
      mockContextRequest(requestMockImpl);

      await page.submitImport();

      const base64Content = "dABlAHMAdAA=";
      const extension = "csv";
      const options = { credentials: { password: null, keyFile: null }, folders: false, tags: false };

      await waitForTrue(() => props.context.port.request.mock.calls.length > 0);
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.import-resources.import-file",
        extension,
        base64Content,
        options,
      );
      expect(props.resourceWorkspaceContext.onResourceFileImportResult).toHaveBeenCalled();
      expect(props.resourceWorkspaceContext.onResourceFileToImport).toHaveBeenCalled();
      expect(props.dialogContext.open).toHaveBeenCalledWith(ImportResourcesResult);
      expect(props.onClose).toHaveBeenCalled();
    });

    it("As LU I cannot update the form fields and I should see a processing feedback while submitting the form", async () => {
      const file = new File(["test"], "import.csv", { type: "text/csv" });
      // check fields in the form
      await page.selectImportFile(file);
      // Mock the request function to make it the expected result
      let updateResolve;
      const requestMockImpl = jest.fn(
        () =>
          new Promise((resolve) => {
            updateResolve = resolve;
          }),
      );
      mockContextRequest(requestMockImpl);
      await page.submitImport();

      // API calls are made on submit, wait they are resolved.
      await waitFor(() => {
        expect(page.importFile.getAttribute("disabled")).not.toBeNull();
        expect(page.importTag.getAttribute("disabled")).not.toBeNull();
        expect(page.importFolder.getAttribute("disabled")).not.toBeNull();
        expect(page.saveButton.getAttribute("disabled")).not.toBeNull();
        expect(page.saveButton.className).toBe("button primary form disabled processing");
        expect(page.saveButton.hasAttribute("disabled")).toBeTruthy();
        expect(page.cancelButton.className).toBe("link cancel");
        expect(page.cancelButton.hasAttribute("disabled")).toBeTruthy();
        updateResolve();
      });
    });

    it("As LU I shouldn’t be able to submit the form if there is an error", async () => {
      expect.assertions(1);
      const file = new File(["test"], "import.csv", { type: "text/csv" });
      // check fields in the form
      await page.selectImportFile(file);
      const error = { name: "FileFormatError", message: "error" };

      // Mock the request function to make it return an error.
      jest.spyOn(props.context.port, "request").mockImplementationOnce(() => {
        throw error;
      });

      await act(async () => {
        await page.submitImport();
      });

      /*
       * API calls are made on submit, wait they are resolved.
       * Throw error message
       */
      expect(page.errorMessage).toBe(error.message);
    });

    it("As LU I shouldn’t be able to submit the form if there is an error in kdbx file", async () => {
      expect.assertions(2);
      const file = new File(["test"], "import.kdbx", { type: "kdbx" });
      // check fields in the form
      await page.selectImportFile(file);
      const error = { name: "KdbxError", code: "InvalidKey" };

      // Mock the request function to make it return an error.
      jest.spyOn(props.context.port, "request").mockImplementationOnce(() => {
        throw error;
      });

      await page.submitImport();

      const resourceFileToImport = {
        b64FileContent: "dGVzdA==",
        fileType: "kdbx",
        options: {
          folders: true,
          tags: true,
        },
      };

      await waitForTrue(() =>
        props.resourceWorkspaceContext.onResourceFileToImport.mock.calls.some(
          (call) => JSON.stringify(call[0]) === JSON.stringify(resourceFileToImport),
        ),
      );

      expect(props.resourceWorkspaceContext.onResourceFileToImport).toHaveBeenCalledWith(resourceFileToImport);
      expect(props.dialogContext.open).toHaveBeenCalledWith(ImportResourcesResult);
    });

    it("As LU I can stop importing passwords by clicking on the cancel button", async () => {
      expect.assertions(1);
      await page.cancelImport();
      expect(props.onClose).toHaveBeenCalled();
    });

    it("As LU I can stop importing passwords by closing the dialog", async () => {
      expect.assertions(1);
      await page.closeDialog();
      expect(props.onClose).toHaveBeenCalled();
    });

    it("As LU I can stop importing passwords with the keyboard (escape)", async () => {
      expect.assertions(1);
      await page.escapeKey();
      expect(props.onClose).toHaveBeenCalled();
    });

    it("As LU I should see an error dialog if the submit operation fails for an unexpected reason", async () => {
      expect.assertions(1);
      const file = new File(["test"], "import.csv", { type: "text/csv" });
      // check fields in the form
      await page.selectImportFile(file);
      // Mock the request function to make it return an error.
      const error = new PassboltApiFetchError("Jest simulate API error.");
      jest.spyOn(props.context.port, "request").mockImplementationOnce(() => {
        throw error;
      });

      await act(async () => {
        await page.submitImport();
      });

      await waitForTrue(() => props.dialogContext.open.mock.calls.length > 0);

      // API calls are made on submit, wait they are resolved.
      expect(props.dialogContext.open).toHaveBeenCalledWith(NotifyError, { error: error });
    });
  });

  describe("As LU I see the quota dialog when the import is refused by the quota", () => {
    it("As LU I should see the quota dialog and the import dialog should be closed", async () => {
      expect.assertions(3);
      const props = defaultProps();
      const error = new PassboltApiFetchError("Quota exceeded.", {
        code: 403,
        body: { code: QUOTA_EXCEEDED_ERROR_CODE, entity: "resources", state: "active" },
      });
      jest.spyOn(props.context.port, "request").mockImplementationOnce(() => {
        throw error;
      });
      let page;
      await act(async () => (page = new ImportResourcesPage(props)));

      await page.selectImportFile(new File(["test"], "import.csv", { type: "text/csv" }));
      await act(async () => {
        await page.submitImport();
      });

      expect(props.dialogContext.open).toHaveBeenCalledTimes(1);
      expect(props.dialogContext.open).toHaveBeenCalledWith(NotifyQuotaExceeded, {
        operation: QUOTA_OPERATIONS.IMPORT_RESOURCES,
      });
      expect(props.onClose).toHaveBeenCalledTimes(1);
    });

    it("As LU I should see an error dialog if the API refuses the import for another reason", async () => {
      expect.assertions(2);
      const props = defaultProps();
      const error = new PassboltApiFetchError("Forbidden.", { code: 403, body: { code: "OTHER_ERROR" } });
      jest.spyOn(props.context.port, "request").mockImplementationOnce(() => {
        throw error;
      });
      let page;
      await act(async () => (page = new ImportResourcesPage(props)));

      await page.selectImportFile(new File(["test"], "import.csv", { type: "text/csv" }));
      await act(async () => {
        await page.submitImport();
      });

      expect(props.dialogContext.open).toHaveBeenCalledWith(NotifyError, { error: error });
      expect(props.onClose).not.toHaveBeenCalled();
    });
  });

  describe("As LU I can import resources and folders", () => {
    it("As LU I can import resources and folders", async () => {
      expect.assertions(3);
      const props = defaultProps(); // The props to pass
      jest.spyOn(props.context.port, "request");
      let page;
      await act(async () => (page = new ImportResourcesPage(props)));

      const file = new File(["test"], "import.csv", { type: "text/csv" });
      await page.selectImportFile(file);
      await page.submitImport();

      await waitForTrue(() => props.context.port.request.mock.calls.length > 0);
      expect(page.importFolder).not.toBeNull();
      expect(page.importFolder.checked).toBeTruthy();
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.import-resources.import-file",
        expect.any(String),
        expect.any(String),
        expect.objectContaining({
          folders: true,
        }),
      );
    });

    it("As LU I can import resources without folders", async () => {
      expect.assertions(3);
      const props = defaultProps(); // The props to pass
      jest.spyOn(props.context.port, "request");
      let page;
      await act(async () => (page = new ImportResourcesPage(props)));

      const file = new File(["test"], "import.csv", { type: "text/csv" });
      await page.selectImportFile(file);
      await page.checkImportFolder();
      await page.submitImport();

      await waitForTrue(() => props.context.port.request.mock.calls.length > 0);
      expect(page.importFolder).not.toBeNull();
      expect(page.importFolder.checked).toBeFalsy();
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.import-resources.import-file",
        expect.any(String),
        expect.any(String),
        expect.objectContaining({
          folders: false,
        }),
      );
    });

    it("As LU I cannot import resources with folders if disabled by API flag", async () => {
      expect.assertions(2);
      const appContext = {
        siteSettings: {
          canIUse: () => false,
        },
      };
      const context = defaultUserAppContext(appContext); // The applicative context
      const props = defaultProps({ context });
      jest.spyOn(props.context.port, "request");
      let page;
      await act(async () => (page = new ImportResourcesPage(props)));

      const file = new File(["test"], "import.csv", { type: "text/csv" });
      await page.selectImportFile(file);
      await page.submitImport();

      await waitForTrue(() => props.context.port.request.mock.calls.length > 0);
      expect(page.importFolder).toBeNull();
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.import-resources.import-file",
        expect.any(String),
        expect.any(String),
        expect.objectContaining({
          folders: false,
        }),
      );
    });

    it("As LU I cannot import resources with folders if denied by RBAC", async () => {
      expect.assertions(2);
      const props = propsWithDenyUiAction();
      jest.spyOn(props.context.port, "request");
      let page;
      await act(async () => (page = new ImportResourcesPage(props)));

      const file = new File(["test"], "import.csv", { type: "text/csv" });
      await page.selectImportFile(file);
      await page.submitImport();

      await waitForTrue(() => props.context.port.request.mock.calls.length > 0);
      expect(page.importFolder).toBeNull();
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.import-resources.import-file",
        expect.any(String),
        expect.any(String),
        expect.objectContaining({
          folders: false,
        }),
      );
    });
  });

  describe("As LU I can import resources and tag them", () => {
    it("As LU I can import resources and tag them", async () => {
      expect.assertions(3);
      const props = defaultProps(); // The props to pass
      jest.spyOn(props.context.port, "request");
      let page;
      await act(async () => (page = new ImportResourcesPage(props)));
      const file = new File(["test"], "import.csv", { type: "text/csv" });
      await page.selectImportFile(file);
      await page.submitImport();

      await waitForTrue(() => props.context.port.request.mock.calls.length > 0);
      expect(page.importTag).not.toBeNull();
      expect(page.importTag.checked).toBeTruthy();
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.import-resources.import-file",
        expect.any(String),
        expect.any(String),
        expect.objectContaining({
          tags: true,
        }),
      );
    });

    it("As LU I can import resources without tagging them", async () => {
      expect.assertions(3);
      const props = defaultProps(); // The props to pass
      jest.spyOn(props.context.port, "request");
      let page;
      await act(async () => (page = new ImportResourcesPage(props)));

      const file = new File(["test"], "import.csv", { type: "text/csv" });
      await page.selectImportFile(file);
      await page.checkImportTag();
      await page.submitImport();

      // API calls are made on submit, wait they are resolved.
      expect(page.importTag).not.toBeNull();
      expect(page.importTag.checked).toBeFalsy();
      await waitForTrue(() => props.context.port.request.mock.calls.length > 0);
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.import-resources.import-file",
        expect.any(String),
        expect.any(String),
        expect.objectContaining({
          tags: false,
        }),
      );
    });

    it("As LU I cannot import resources and tag them if disabled by API flag", async () => {
      expect.assertions(2);
      const appContext = {
        siteSettings: {
          canIUse: () => false,
        },
      };
      const context = defaultUserAppContext(appContext); // The applicative context
      const props = defaultProps({ context });
      jest.spyOn(props.context.port, "request");
      let page;
      await act(async () => (page = new ImportResourcesPage(props)));

      const file = new File(["test"], "import.csv", { type: "text/csv" });
      await page.selectImportFile(file);
      await page.submitImport();

      await waitForTrue(() => props.context.port.request.mock.calls.length > 0);
      expect(page.importTag).toBeNull();
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.import-resources.import-file",
        expect.any(String),
        expect.any(String),
        expect.objectContaining({
          tags: false,
        }),
      );
    });

    it("As LU I cannot import resources and tag them if denied by RBAC", async () => {
      expect.assertions(2);
      const props = propsWithDenyUiAction();
      jest.spyOn(props.context.port, "request");
      let page;
      await act(async () => (page = new ImportResourcesPage(props)));

      const file = new File(["test"], "import.csv", { type: "text/csv" });
      await page.selectImportFile(file);
      await page.submitImport();

      await waitForTrue(() => props.context.port.request.mock.calls.length > 0);
      expect(page.importTag).toBeNull();
      expect(props.context.port.request).toHaveBeenCalledWith(
        "passbolt.import-resources.import-file",
        expect.any(String),
        expect.any(String),
        expect.objectContaining({
          tags: false,
        }),
      );
    });
  });
});
