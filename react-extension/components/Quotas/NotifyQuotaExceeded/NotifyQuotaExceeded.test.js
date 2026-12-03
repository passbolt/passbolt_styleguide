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

import { defaultUserAppContext } from "../../../contexts/ExtAppContext.test.data";
import { administratorProps, defaultProps } from "./NotifyQuotaExceeded.test.data";
import NotifyQuotaExceededPage from "./NotifyQuotaExceeded.test.page";
import { QUOTA_OPERATIONS } from "../../../../shared/models/entity/quotas/QuotaCollection";

const REVIEW_LIMITS = "Open the Usage report in organisation settings to review your limits.";
const CONTACT_ADMIN = "Contact your administrator for help.";

beforeEach(() => {
  jest.resetModules();
  jest.clearAllMocks();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("NotifyQuotaExceeded", () => {
  describe("As an administrator", () => {
    it.each([
      [QUOTA_OPERATIONS.IMPORT_RESOURCES, "Cannot import resources", "active resources", [REVIEW_LIMITS]],
      [
        QUOTA_OPERATIONS.CREATE_RESOURCE,
        "Cannot create resource",
        "active resources",
        ["You can still access existing resources.", REVIEW_LIMITS],
      ],
      [QUOTA_OPERATIONS.DELETE_RESOURCE, "Cannot delete resource", "deleted resources", [REVIEW_LIMITS]],
      [QUOTA_OPERATIONS.CREATE_USER, "Cannot create user", "active and pending users", [REVIEW_LIMITS]],
      [QUOTA_OPERATIONS.DELETE_USER, "Cannot delete user", "deleted users", [REVIEW_LIMITS]],
      [QUOTA_OPERATIONS.CREATE_GROUP, "Cannot create group", "active groups", [REVIEW_LIMITS]],
      [QUOTA_OPERATIONS.DELETE_GROUP, "Cannot delete group", "deleted groups", [REVIEW_LIMITS]],
    ])("should display the copy for %s", (operation, title, limit, paragraphs) => {
      expect.assertions(3);
      const page = new NotifyQuotaExceededPage(administratorProps({ operation }));

      expect(page.title).toStrictEqual(title);
      expect(page.heading).toStrictEqual(`Your organisation has reached its limit for ${limit} for your current plan.`);
      expect(page.paragraphs).toStrictEqual(paragraphs);
    });

    it("should open the usage report and close the dialog on View usage report", async () => {
      expect.assertions(3);
      const props = administratorProps();
      const page = new NotifyQuotaExceededPage(props);

      expect(page.submitButton.textContent).toStrictEqual("View usage report");
      await page.click(page.submitButton);

      expect(props.navigationContext.onGoToAdministrationUsageReportRequested).toHaveBeenCalledTimes(1);
      expect(props.onClose).toHaveBeenCalledTimes(1);
    });

    it("should close the dialog even if the usage report cannot be opened", async () => {
      expect.assertions(2);
      const error = new Error("Navigation failed");
      jest.spyOn(console, "error").mockImplementation(() => {});
      const props = administratorProps();
      props.navigationContext.onGoToAdministrationUsageReportRequested.mockRejectedValueOnce(error);
      const page = new NotifyQuotaExceededPage(props);

      await page.click(page.submitButton);

      expect(console.error).toHaveBeenCalledWith(error);
      expect(props.onClose).toHaveBeenCalledTimes(1);
    });

    it("should only close the dialog on Close", async () => {
      expect.assertions(3);
      const props = administratorProps();
      const page = new NotifyQuotaExceededPage(props);

      expect(page.closeButton.textContent).toStrictEqual("Close");
      await page.click(page.closeButton);

      expect(props.navigationContext.onGoToAdministrationUsageReportRequested).not.toHaveBeenCalled();
      expect(props.onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("As a user", () => {
    it.each([
      [
        QUOTA_OPERATIONS.IMPORT_RESOURCES,
        "Cannot import resources",
        "active resources",
        "You cannot import new resources until the limit is increased.",
      ],
      [
        QUOTA_OPERATIONS.CREATE_RESOURCE,
        "Cannot create resource",
        "active resources",
        "You can still access existing resources, but you cannot create new ones.",
      ],
      [
        QUOTA_OPERATIONS.DELETE_RESOURCE,
        "Cannot delete resource",
        "deleted resources",
        "You cannot delete any more resources right now.",
      ],
      [
        QUOTA_OPERATIONS.CREATE_USER,
        "Cannot create user",
        "active and pending users",
        "You cannot create new users until the limit is increased.",
      ],
      [
        QUOTA_OPERATIONS.DELETE_USER,
        "Cannot delete user",
        "deleted users",
        "You cannot delete any more users right now.",
      ],
      [
        QUOTA_OPERATIONS.CREATE_GROUP,
        "Cannot create group",
        "active groups",
        "You cannot create new groups until the limit is increased.",
      ],
      [
        QUOTA_OPERATIONS.DELETE_GROUP,
        "Cannot delete group",
        "deleted groups",
        "You cannot delete any more groups right now.",
      ],
    ])("should display the copy for %s", (operation, title, limit, action) => {
      expect.assertions(3);
      const page = new NotifyQuotaExceededPage(defaultProps({ operation }));

      expect(page.title).toStrictEqual(title);
      expect(page.heading).toStrictEqual(`Your organisation has reached its limit for ${limit}.`);
      expect(page.paragraphs).toStrictEqual([action, CONTACT_ADMIN]);
    });

    it("should only have a Close button that closes the dialog", async () => {
      expect.assertions(4);
      const props = defaultProps();
      const page = new NotifyQuotaExceededPage(props);

      expect(page.closeButton).toBeNull();
      expect(page.submitButton.textContent).toStrictEqual("Close");
      await page.click(page.submitButton);

      expect(props.navigationContext.onGoToAdministrationUsageReportRequested).not.toHaveBeenCalled();
      expect(props.onClose).toHaveBeenCalledTimes(1);
    });
  });

  it("should display the user dialog if the logged in user is unknown", () => {
    expect.assertions(2);
    const page = new NotifyQuotaExceededPage(defaultProps({ context: defaultUserAppContext({ loggedInUser: null }) }));

    expect(page.heading).toStrictEqual("Your organisation has reached its limit for active resources.");
    expect(page.closeButton).toBeNull();
  });

  it("should close the dialog on escape", async () => {
    expect.assertions(2);
    const props = administratorProps();
    const page = new NotifyQuotaExceededPage(props);

    await page.pressEscape();

    expect(props.navigationContext.onGoToAdministrationUsageReportRequested).not.toHaveBeenCalled();
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it("should close the dialog on the cross", async () => {
    expect.assertions(2);
    const props = administratorProps();
    const page = new NotifyQuotaExceededPage(props);

    await page.click(page.closeCross);

    expect(props.navigationContext.onGoToAdministrationUsageReportRequested).not.toHaveBeenCalled();
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });
});
