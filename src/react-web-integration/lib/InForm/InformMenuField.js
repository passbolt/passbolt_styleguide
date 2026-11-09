/**
 * Passbolt ~ Open source password manager for teams
 * Copyright (c) 2021 Passbolt SA (https://www.passbolt.com)
 *
 * Licensed under GNU Affero General Public License version 3 of the or any later version.
 * For full copyright and license information, please see the LICENSE.txt
 * Redistributions of files must retain the above copyright notice.
 *
 * @copyright     Copyright (c) 2021 Passbolt SA (https://www.passbolt.com)
 * @license       https://opensource.org/licenses/AGPL-3.0 AGPL License
 * @link          https://www.passbolt.com Passbolt(tm)
 * @since         3.3.0
 */

import { v4 as uuidv4 } from "uuid";
import browser from "webextension-polyfill";
import InFormFieldGeometryService from "./InFormFieldGeometryService";
import ShadowDomQueryService from "../../services/ShadowDom/ShadowDomQueryService";

/**
 * An InFormMenuField is represented by a DOM element identified as a menu field
 */
class InFormMenuField {
  /**
   * Default constructor
   * @param field
   * @param shadowRoot The shadow root
   */
  constructor(field, shadowRoot) {
    /** The field to which the in-form is attached */
    this.field = field;
    /** A unique identifier for the InFormCallToActionField */
    this.id = uuidv4();
    /** An unique identifier for the iframe */
    this.iframeId = uuidv4();
    /** Flag telling if the user is mousing over the menu (iframe) */
    this.isMenuMousingOver = false;
    /** The scrollable field parent */
    this.scrollableFieldParent = null;
    /** The shadow root **/
    this.shadowRoot = shadowRoot;
    /** In-form menu removal listener callback */
    this.removeCallback = null;

    this.bindCallbacks();
    this.insertInformMenuIframe();
    this.handleRemoveEvent();
    this.handleScrollEvent();
  }

  /**
   * Binds methods callbacks
   */
  bindCallbacks() {
    this.removeInFormMenu = this.removeInFormMenu.bind(this);
    this.removeIframe = this.removeIframe.bind(this);
    this.destroy = this.destroy.bind(this);
  }

  /**
   * Handle a callback after the menu iframe is removed
   * @param {function} callback
   */
  onRemove(callback) {
    this.removeCallback = callback;
  }

  /** MENU INSERTION */

  /**
   * Insert an in-form menu iframe
   */
  async insertInformMenuIframe() {
    const iframes = this.shadowRoot.querySelectorAll("iframe");
    // Use of Array prototype some method cause NodeList is not an array !
    const iframeId = this.iframeId;
    const isIframeAlreadyInserted = Array.prototype.some.call(iframes, (iframe) => iframe.id === iframeId);
    if (!isIframeAlreadyInserted) {
      const iframe = await this.createMenuIframe();
      this.handleMenuClicked(iframe);
    }
  }

  /**
   * Create an iframe dedicated to the menu
   * @return {HTMLIFrameElement} The created iframe
   */
  async createMenuIframe() {
    // IMPORTANT: Calculate position before inserting iframe in document to avoid issue
    const { top, left } = this.calculateIframePosition();
    const portId = await port.request("passbolt.port.generate-id", "InFormMenu");
    const iframe = document.createElement("iframe");
    this.shadowRoot.appendChild(iframe);
    const browserExtensionUrl = browser.runtime.getURL("/");
    iframe.id = this.iframeId;
    iframe.style.position = "fixed";
    iframe.style.display = "block";
    iframe.style.top = `${top}px`;
    iframe.style.left = `${left}px`;
    iframe.style.border = "none";
    iframe.style.width = "370px"; // width of the menu 350px + 20px to display shadows
    iframe.style.height = "220px"; // For 3 items in a row to be display
    iframe.style.colorScheme = "auto"; // To have the transparency on dark theme
    iframe.contentWindow.location = `${browserExtensionUrl}webAccessibleResources/passbolt-iframe-in-form-menu.html?passbolt=${portId}&applicationId=${this.id}`;
    return iframe;
  }

  /**
   * Calculates the position on the screen of the DOM field
   * @return {{top: number, left: number}}
   */
  calculateIframePosition() {
    let x = 0;
    let y = 0;
    let currentElement = this.field;
    let hasScroll = false;
    const isInIframe = this.field.ownerDocument !== document;
    const { top, left, height, width } = this.field.getBoundingClientRect();
    // If the field is in iframe get the top and left of the iframe else get the top and the left of the body
    const { top: topBody, left: leftBody } = isInIframe
      ? this.field.ownerDocument.defaultView.frameElement.getBoundingClientRect()
      : document.documentElement.getBoundingClientRect();
    /*
     * We loop to calculate the cumulated position of the field
     * from its ancestors and itself differential offset / scroll position
     */
    while (currentElement && !isNaN(currentElement.offsetLeft) && !isNaN(currentElement.offsetTop)) {
      hasScroll = hasScroll || currentElement.scrollLeft + currentElement.scrollTop > 0;
      x += currentElement.offsetLeft - currentElement.scrollLeft;
      y += currentElement.offsetTop - currentElement.scrollTop;
      currentElement = currentElement.offsetParent;
    }
    /*
     * If there is no scroll on the page, we use the getBoundingClientRect to have the position of the field
     * this avoid a position issue if there is a transform style in css
     */
    if (!hasScroll && !isInIframe) {
      x = left + width - 367; // (-370 width of the iframe + 10 to adjust with the shadow) (-7 adjustment of the call to action menu (18-25))
      y = top + height; // Calculate the bottom position of the input
    } else {
      // Then we add the body offset (notably in case of window scroll) + some local adjustments (margin / vertical aligment ) to align with the call to action icon
      x = x + leftBody + width - 367; // (-370 width of the iframe + 10 to adjust with the shadow) (-7 adjustment of the call to action menu (18-25))
      y = y + topBody + height; // Calculate the bottom position of the input
    }

    /*
     * The iframe position is fixed inside the shadow root host so we need to subtract its coordinates to have the position relative
     * to the host and not to the viewport.
     */
    const { top: hostTop, left: hostLeft } = this.shadowRoot?.host?.getBoundingClientRect() ?? { top: 0, left: 0 };

    // We prevent negative values
    return { top: Math.max(0, y - hostTop), left: Math.max(0, x - hostLeft) };
  }

  /**
   * Whenever the user clicked on the call-to-action iframe
   * @param iframe The menu iframe
   */
  handleMenuClicked(iframe) {
    /*
     * We need to know which iframe the user click on. We cannot add a listener on iframe
     * since there are from different domains (target page vs extension pagemods)
     */
    iframe.addEventListener("mouseover", () => (this.isMenuMousingOver = true));
    iframe.addEventListener("mouseout", () => (this.isMenuMousingOver = false));
  }

  /** MENU REMOVE */

  /**
   * Whenever the menu must be removed
   */
  handleRemoveEvent() {
    this.field.addEventListener("blur", this.removeInFormMenu);
    /*
     * A press or a focus change anywhere in the page closes the menu: in the field, the browser shows its own
     * autofill list instead. The click on the call-to-action already took the focus from the field, so its blur
     * cannot close the menu. Presses and focus changes in passbolt's iframes never reach the page.
     */
    this.pageDocuments.forEach((pageDocument) => {
      pageDocument.addEventListener("mousedown", this.removeIframe, true);
      pageDocument.addEventListener("focusin", this.removeIframe, true);
    });
  }

  /**
   * The documents a press or a focus change in which closes the menu: the top document and, for a field in a
   * same-origin iframe, its own.
   * @returns {Set<Document>}
   */
  get pageDocuments() {
    return new Set([document, this.field.ownerDocument]);
  }

  /**
   * Removes the in-form menu iframe from the field
   */
  removeInFormMenu() {
    const isIframeMouseOver = this.isMenuMousingOver;
    const isActiveElement = ShadowDomQueryService.deepActiveElement() === this.field;
    if (!isIframeMouseOver && !isActiveElement) {
      this.removeIframe();
    }
  }

  /**
   * Remove the menu (iframe)
   */
  removeIframe() {
    const iframes = this.shadowRoot.querySelectorAll("iframe");
    iframes.forEach((iframe) => {
      const identifierToMatch = this.iframeId;
      if (iframe.id === identifierToMatch) {
        iframe.parentNode.removeChild(iframe);
        port.emit("passbolt.port.disconnect", "InFormMenu");
        this.removeCallback?.();
      }
    });
  }

  /** SCROLL REPOSITION */

  /**
   * Whenever the user scrolls the page
   */
  handleScrollEvent() {
    // Remove the in form menu
    this.scrollableFieldParent = InFormFieldGeometryService.getScrollParent(this.field);
    this.scrollableFieldParent.addEventListener("scroll", this.removeIframe);
  }

  /** DESTROY */

  /**
   * Remove all listener and iframe to clean the page and avoid issue on extension update
   */
  destroy() {
    this.field.removeEventListener("blur", this.removeInFormMenu);
    this.pageDocuments.forEach((pageDocument) => {
      pageDocument.removeEventListener("mousedown", this.removeIframe, true);
      pageDocument.removeEventListener("focusin", this.removeIframe, true);
    });
    this.scrollableFieldParent.removeEventListener("scroll", this.removeIframe);
    this.removeIframe();
  }
}

export default InFormMenuField;
