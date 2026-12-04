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
import MockTranslationProvider from "../../../react-extension/test/mock/components/Internationalisation/MockTranslationProvider";
import ResourceViewPagePasskey from "./ResourceViewPagePasskey";

/**
 * The ResourceViewPagePasskey component represented as a page
 */
export default class ResourceViewPagePasskeyPage {
  /**
   * Default constructor
   * @param props Props to attach
   */
  constructor(props) {
    this._page = render(
      <MockTranslationProvider>
        <ul className="properties">
          <ResourceViewPagePasskey {...props} />
        </ul>
      </MockTranslationProvider>,
    );
  }

  /**
   * The row labels.
   * @returns {Array<string>}
   */
  get propertyNames() {
    return Array.from(this._page.container.querySelectorAll("li.property .property-name")).map(
      (name) => name.textContent,
    );
  }

  /**
   * The username link.
   * @returns {Element}
   */
  get usernameLink() {
    return this._page.container.querySelector(".property:first-child a.property-value");
  }

  /**
   * The domain value.
   * @returns {Element}
   */
  get domain() {
    return this._page.container.querySelector(".passkey-domain");
  }

  /**
   * The PRF support value.
   * @returns {Element}
   */
  get prfSupport() {
    return this._page.container.querySelector(".passkey-prf-support");
  }
}
