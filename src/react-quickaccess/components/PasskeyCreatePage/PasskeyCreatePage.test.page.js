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
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MockTranslationProvider from "../../../react-extension/test/mock/components/Internationalisation/MockTranslationProvider";
import PasskeyCreatePage from "./PasskeyCreatePage";

/**
 * The PasskeyCreatePage component represented as a page
 */
export default class PasskeyCreatePagePage {
  /**
   * Default constructor
   * @param props Props to attach
   */
  constructor(props) {
    this._page = render(
      <MockTranslationProvider>
        <PasskeyCreatePage {...props} />
      </MockTranslationProvider>,
    );
    this.user = userEvent.setup();
  }

  /**
   * Returns the domain of the "More information" section
   */
  get domain() {
    return this._page.container.querySelector("#rp-id");
  }

  /**
   * Returns the PRF support of the "More information" section
   */
  get prfSupport() {
    return this._page.container.querySelector("#prf-support");
  }

  /**
   * Returns the button toggling the "More information" section
   */
  get moreInformationButton() {
    return this._page.container.querySelector(".more-information .accordion-header button");
  }

  /**
   * Returns the input of the name the passkey is saved with
   */
  get name() {
    return this._page.container.querySelector("input#name");
  }

  /**
   * Returns the user name
   */
  get userName() {
    return this._page.container.querySelector("#user-name");
  }

  /**
   * Returns the title
   */
  get title() {
    return this._page.container.querySelector(".title");
  }

  /**
   * The domain line under the title.
   * @returns {Element}
   */
  get titleDomain() {
    return this._page.container.querySelector(".title-domain");
  }

  /**
   * Returns the message telling the passkey is already saved
   */
  get alreadySavedMessage() {
    return this._page.container.querySelector(".passkey-warning.already-saved");
  }

  /**
   * Returns the message telling the website could not register the passkey
   */
  get notRegisteredMessage() {
    return this._page.container.querySelector(".passkey-warning.not-registered");
  }

  /**
   * Returns the error message
   */
  get errorMessage() {
    return this._page.container.querySelector(".passkey-message.error-message");
  }

  /**
   * Returns the save button
   */
  get saveButton() {
    return this._page.container.querySelector(".submit-wrapper .button.primary.save");
  }

  /**
   * Returns the close button the page offers once the request ended
   */
  get closeButton() {
    return this._page.container.querySelector(".submit-wrapper .button.primary.close");
  }

  /**
   * Returns the use another authenticator link
   */
  get useAnotherAuthenticatorLink() {
    return this._page.container.querySelector(".submit-wrapper .cancel");
  }

  /**
   * Returns true if the use another authenticator link is disabled
   */
  get isUseAnotherAuthenticatorDisabled() {
    return this.useAnotherAuthenticatorLink.classList.contains("disabled");
  }

  /**
   * Replace the name the passkey is saved with
   * @param {string} name The name, empty to clear it
   */
  async fillName(name) {
    await this.user.clear(this.name);
    if (name) {
      await this.user.type(this.name, name);
    }
  }

  /**
   * Toggle the "More information" section
   * @returns {Promise<void>}
   */
  async clickOnMoreInformation() {
    await this.user.click(this.moreInformationButton);
  }

  /**
   * Click on the save button
   */
  async clickOnSave() {
    await this.user.click(this.saveButton);
  }

  /**
   * Press Enter in the name input
   */
  async pressEnterInName() {
    await this.user.type(this.name, "{Enter}");
  }

  /**
   * Unmount the page, as when the user navigates away from it
   */
  unmount() {
    this._page.unmount();
  }

  /**
   * Click on the use another authenticator link
   */
  async clickOnUseAnotherAuthenticator() {
    await this.user.click(this.useAnotherAuthenticatorLink);
  }
}
