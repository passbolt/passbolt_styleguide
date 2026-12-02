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
import { fireEvent, render, waitFor } from "@testing-library/react";
import React from "react";
import MockTranslationProvider from "../../../react-extension/test/mock/components/Internationalisation/MockTranslationProvider";
import PasskeyVerificationOptions from "./PasskeyVerificationOptions";

/**
 * The PasskeyVerificationOptions component represented as a page
 */
export default class PasskeyVerificationOptionsTestPage {
  /**
   * Default constructor
   * @param props Props to attach
   */
  constructor(props) {
    this._page = render(
      <MockTranslationProvider>
        <PasskeyVerificationOptions {...props} />
      </MockTranslationProvider>,
    );
  }

  /**
   * Returns the strict option radio input
   * @returns {HTMLInputElement}
   */
  get strictInput() {
    return this._page.container.querySelector("#passkey-verification-strict");
  }

  /**
   * Returns the non strict option radio input
   * @returns {HTMLInputElement}
   */
  get nonStrictInput() {
    return this._page.container.querySelector("#passkey-verification-non_strict");
  }

  /**
   * Returns the option names
   * @returns {Array<string>}
   */
  get optionNames() {
    return Array.from(this._page.container.querySelectorAll(".input.radio .name")).map(
      (element) => element.textContent,
    );
  }

  /**
   * Click on the element
   * @param {HTMLElement} element The element to click on
   */
  async click(element) {
    const leftClick = { button: 0 };
    fireEvent.click(element, leftClick);
    await waitFor(() => {});
  }
}
