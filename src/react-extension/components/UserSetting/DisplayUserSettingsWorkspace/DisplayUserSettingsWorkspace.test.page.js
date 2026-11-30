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

import { render } from "@testing-library/react";
import React from "react";
import { MemoryRouter, Route } from "react-router-dom";
import MockTranslationProvider from "../../../test/mock/components/Internationalisation/MockTranslationProvider";
import DisplayUserSettingsWorkspace from "./DisplayUserSettingsWorkspace";

/**
 * The DisplayUserSettingsWorkspace component represented as a page
 */
export default class DisplayUserSettingsWorkspacePage {
  /**
   * Default constructor
   * @param {object} props Props to attach
   * @param {string} path The current route
   */
  constructor(props, path) {
    this._page = render(
      <MockTranslationProvider>
        <MemoryRouter initialEntries={[path]}>
          <Route path="/app/settings">
            <DisplayUserSettingsWorkspace {...props} />
          </Route>
        </MemoryRouter>
      </MockTranslationProvider>,
    );
  }

  /**
   * Returns the passkeys settings page
   */
  get passkeySettings() {
    return this._page.container.querySelector(".user-passkey-settings");
  }
}
