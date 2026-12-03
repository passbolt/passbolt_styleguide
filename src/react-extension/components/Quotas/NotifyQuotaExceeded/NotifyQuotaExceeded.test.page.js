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
import { render, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import MockTranslationProvider from "../../../test/mock/components/Internationalisation/MockTranslationProvider";
import NotifyQuotaExceeded from "./NotifyQuotaExceeded";

/**
 * The NotifyQuotaExceeded component represented as a page
 */
export default class NotifyQuotaExceededPage {
  /**
   * Default constructor
   * @param props Props to attach
   */
  constructor(props) {
    this._page = render(
      <MockTranslationProvider>
        <NotifyQuotaExceeded {...props} />
      </MockTranslationProvider>,
    );
  }

  /**
   * Runs the current page's querySelector and return its result.
   * @param {string} selection
   * @returns {HTMLElement}
   */
  selector(selection) {
    return this._page.container.querySelector(selection);
  }

  /**
   * Returns the dialog title
   * @returns {string}
   */
  get title() {
    return this.selector(".notify-quota-exceeded-dialog .dialog-header-title").textContent;
  }

  /**
   * Returns the bold heading
   * @returns {string}
   */
  get heading() {
    return this.selector(".notify-quota-exceeded-dialog .form-content strong").textContent;
  }

  /**
   * Returns the explanation paragraphs, heading excluded
   * @returns {Array<string>}
   */
  get paragraphs() {
    const paragraphs = this._page.container.querySelectorAll(".notify-quota-exceeded-dialog .form-content p");
    return Array.from(paragraphs)
      .slice(1)
      .map((paragraph) => paragraph.textContent);
  }

  /**
   * Returns the close link button
   * @returns {HTMLElement}
   */
  get closeButton() {
    return this.selector(".notify-quota-exceeded-dialog .submit-wrapper button.cancel");
  }

  /**
   * Returns the submit button
   * @returns {HTMLElement}
   */
  get submitButton() {
    return this.selector('.notify-quota-exceeded-dialog .submit-wrapper button[type="submit"]');
  }

  /**
   * Returns the dialog close cross
   * @returns {HTMLElement}
   */
  get closeCross() {
    return this.selector(".notify-quota-exceeded-dialog .dialog-close");
  }

  /**
   * Simulates the escape key on the dialog
   * @returns {Promise<void>}
   */
  async pressEscape() {
    fireEvent.keyDown(this.selector(".notify-quota-exceeded-dialog"), { keyCode: 27 });
    await waitFor(() => {});
  }

  /**
   * Simulates a click on an element
   * @param {HTMLElement} element
   * @returns {Promise<void>}
   */
  async click(element) {
    fireEvent.click(element, { button: 0 });
    await waitFor(() => {});
  }
}
