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
 * @since         5.18.0
 */

import React from "react";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import MockTranslationProvider from "../../../test/mock/components/Internationalisation/MockTranslationProvider";

import DisplayResourceDetailsPasskey from "./DisplayResourceDetailsPasskey";

/**
 * The DisplayResourceDetailsPasskey component represented as a page
 */
export default class DisplayResourceDetailsPasskeyPage {
  /**
   * Default constructor
   * @param props Props to attach
   */
  constructor(props) {
    this._page = render(
      <MockTranslationProvider>
        <DisplayResourceDetailsPasskey {...props} />
      </MockTranslationProvider>,
    );
    this.userEvent = userEvent.setup();
  }

  /**
   * Returns the clickable area of the header
   */
  get title() {
    return this._page.container.querySelector(".accordion-header h4 button");
  }

  /**
   * Returns the area of the content
   */
  get content() {
    return this._page.container.querySelector(".accordion-content");
  }

  /**
   * Returns the domain label
   */
  get domainLabel() {
    return this._page.container.querySelector(".information-label .domain.label").textContent;
  }

  /**
   * Returns the domain button
   */
  get domain() {
    return this._page.container.querySelector(".information-value .domain.value button");
  }

  /**
   * Returns the domain value
   */
  get domainValue() {
    return this._page.container.querySelector(".information-value .domain.value");
  }

  /**
   * Returns the website value
   */
  get websiteValue() {
    return this._page.container.querySelector(".information-value .website.value");
  }

  /**
   * Returns the username label
   */
  get usernameLabel() {
    return this._page.container.querySelector(".information-label .username.label").textContent;
  }

  /**
   * Returns the username button
   */
  get username() {
    return this._page.container.querySelector(".information-value .username.value button");
  }

  /**
   * Returns the uri label
   */
  get uriLabel() {
    return this._page.container.querySelector(".information-label .uri.label").textContent;
  }

  /**
   * Returns the uri button
   */
  get uri() {
    return this._page.container.querySelector(".information-value .uri.value button");
  }

  /**
   * Returns the PRF support label
   */
  get prfSupportLabel() {
    return this._page.container.querySelector(".information-label .prf-support.label").textContent;
  }

  /**
   * Returns the prf support value
   */
  get prfSupport() {
    return this._page.container.querySelector(".information-value .prf-support.value");
  }

  /**
   * Returns true if the page exists and the section is open in the container
   */
  exists() {
    return this.content !== null;
  }

  /** Click on the component */
  async click(component) {
    await this.userEvent.click(component);
  }
}
