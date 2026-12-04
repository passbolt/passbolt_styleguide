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

import React from "react";
import { waitFor } from "@testing-library/react";
import DisplayUserSettingsWorkspacePage from "./DisplayUserSettingsWorkspace.test.page";
import { defaultProps } from "./DisplayUserSettingsWorkspace.test.data";
import { defaultAppContext } from "../../../contexts/ExtAppContext.test.data";
import SiteSettingsEntity from "../../../../shared/models/entity/siteSettings/siteSettingsEntity";
import {
  defaultProSiteSettings,
  passkeyResourceTypesAbsentSiteSettings,
  passkeyResourceTypesDisabledSiteSettings,
  passkeyUserChoiceSiteSettings,
} from "../../../../shared/models/entity/siteSettings/siteSettingsEntity.test.data";

jest.mock("../../Announcement/ManageAnnouncements/ManageAnnouncements", () => () => <></>);
jest.mock("../NavigateIntoUserSettingsWorkspace/NavigateIntoUserSettingsWorkspace", () => () => <></>);
jest.mock("../../User/DisplayUserBadgeMenu/DisplayUserBadgeMenu", () => () => <></>);
jest.mock("../DisplayUserSettingsWorkspaceBreadcrumb/DisplayUserSettingsWorkspaceBreadcrumb", () => () => <></>);
jest.mock("../DisplayUserPasskeySettings/DisplayUserPasskeySettings", () => () => (
  <span className="user-passkey-settings"></span>
));

describe("DisplayUserSettingsWorkspace", () => {
  it.each([
    ["shows", passkeyUserChoiceSiteSettings(), false],
    ["hides", defaultProSiteSettings(), true],
    ["hides, the passkey resource types being disabled,", passkeyResourceTypesDisabledSiteSettings(), true],
    ["hides, the passkey resource types flag being absent,", passkeyResourceTypesAbsentSiteSettings(), true],
  ])(
    "%s the passkeys settings page on /app/settings/passkeys depending on whether the organisation lets users choose",
    async (_, siteSettingsDto, isHidden) => {
      expect.assertions(1);
      const props = defaultProps({
        context: defaultAppContext({ siteSettings: new SiteSettingsEntity(siteSettingsDto) }),
      });

      const page = new DisplayUserSettingsWorkspacePage(props, "/app/settings/passkeys");
      await waitFor(() => {});

      expect(page.passkeySettings === null).toBe(isHidden);
    },
  );
});
