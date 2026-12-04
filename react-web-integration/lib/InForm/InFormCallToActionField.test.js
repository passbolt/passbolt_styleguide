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
 * @since         5.15.0
 */

import InFormCallToActionField, { CALL_TO_ACTION_REMOVAL_GRACE_DELAY } from "./InFormCallToActionField";
import InFormFieldGeometryService from "./InFormFieldGeometryService";
import ShadowRootCacheService from "../../services/ShadowDom/ShadowRootCacheService";
import ShadowMutationObserverService from "../../services/ShadowDom/ShadowMutationObserverService";
import { initializeWindow } from "./InformManager.test.data";

describe("InFormCallToActionField", () => {
  beforeAll(() => {
    initializeWindow();
  });

  beforeEach(() => {
    jest.spyOn(ShadowMutationObserverService, "observeShadowRootChanges").mockImplementation();

    ShadowRootCacheService._shadowRootsCache = new WeakMap();
    ShadowMutationObserverService._shadowRootsObservers = new WeakMap();
    ShadowMutationObserverService._shadowMutationSubscribers = new Set();

    document.body.innerHTML = "";
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // Build a call to action field
  const buildCallToActionField = (autocomplete = null) => {
    const field = document.createElement("input");
    field.type = "text";
    if (autocomplete !== null) {
      field.setAttribute("autocomplete", autocomplete);
    }

    document.body.appendChild(field);

    const host = document.createElement("div");
    const shadowRoot = host.attachShadow({ mode: "open" });

    document.body.appendChild(host);

    return new InFormCallToActionField(field, "username", shadowRoot);
  };

  describe("InFormCallToActionField::isPasskeyField", () => {
    it.each(["webauthn", "username webauthn", "current-password webauthn", "email webauthn"])(
      "should be true when the autocomplete attribute is %j",
      (autocomplete) => {
        expect.assertions(1);

        expect(buildCallToActionField(autocomplete).isPasskeyField).toBe(true);
      },
    );

    it.each([null, "", "username", "current-password"])(
      "should be false when the autocomplete attribute is %j",
      (autocomplete) => {
        expect.assertions(1);

        expect(buildCallToActionField(autocomplete).isPasskeyField).toBe(false);
      },
    );

    it("should read the autocomplete attribute the page sets after the field was found", () => {
      expect.assertions(2);

      const callToActionField = buildCallToActionField("username");
      expect(callToActionField.isPasskeyField).toBe(false);

      callToActionField.field.setAttribute("autocomplete", "username webauthn");

      expect(callToActionField.isPasskeyField).toBe(true);
    });
  });

  describe("InFormCallToActionField::createCallToActionIframe", () => {
    it("should tell the call-to-action whether the field asks for a passkey", async () => {
      expect.assertions(2);

      const callToActionField = buildCallToActionField("current-password webauthn");
      callToActionField.fieldType = "password";
      jest.spyOn(callToActionField, "calculateFieldPosition").mockReturnValue({ top: 0, left: 0 });
      const iframe = document.createElement("iframe");
      const browsingContext = {};
      Object.defineProperty(iframe, "contentWindow", { value: browsingContext });
      jest.spyOn(document, "createElement").mockReturnValue(iframe);

      await callToActionField.createCallToActionIframe();

      expect(browsingContext.location).toContain("&fieldType=password&isPasskeyField=true");
      expect(callToActionField.callToActionWindow).toBe(browsingContext);
    });
  });

  describe("InFormCallToActionField::calculateFieldPosition", () => {
    it("should delegate the position calculation to the geometry service", () => {
      expect.assertions(2);

      const callToActionField = buildCallToActionField();
      const position = { top: 42, left: 84 };
      const calculateSpy = jest.spyOn(InFormFieldGeometryService, "calculateFieldPosition").mockReturnValue(position);

      expect(callToActionField.calculateFieldPosition()).toBe(position);
      expect(calculateSpy).toHaveBeenCalledWith(callToActionField.field, callToActionField.shadowRoot);
    });
  });

  describe("InFormCallToActionField::handleScrollEvent", () => {
    it("should register a scroll listener on the field scroll parent", () => {
      expect.assertions(2);

      const scrollableParent = { addEventListener: jest.fn(), removeEventListener: jest.fn() };
      jest.spyOn(InFormFieldGeometryService, "getScrollParent").mockReturnValue(scrollableParent);

      const callToActionField = buildCallToActionField();

      expect(callToActionField.scrollableFieldParent).toBe(scrollableParent);
      expect(scrollableParent.addEventListener).toHaveBeenCalledWith("scroll", callToActionField.removeIframe);
    });
  });

  describe("InFormCallToActionField::cacheViewableRect", () => {
    it("should cache the rectangle coordinates of the field", () => {
      expect.assertions(2);

      const callToActionField = buildCallToActionField();

      expect(callToActionField.viewableRect).not.toBeNull();

      const rect = { top: 10, left: 20, width: 300, height: 40 };
      jest.spyOn(callToActionField.field, "getBoundingClientRect").mockReturnValue(rect);

      callToActionField.cacheViewableRect();

      expect(callToActionField.viewableRect).toBe(rect);
    });
  });

  describe("InFormCallToActionField::handleInsertionEvent", () => {
    it("should insert the CTA immediately when the field is already focused inside a shadow dom", () => {
      expect.assertions(2);

      const fieldHost = document.createElement("div");
      const fieldRoot = fieldHost.attachShadow({ mode: "open" });
      const field = document.createElement("input");
      fieldRoot.appendChild(field);
      document.body.appendChild(fieldHost);

      field.focus();
      expect(document.activeElement).toBe(fieldHost);

      const insertSpy = jest.spyOn(InFormCallToActionField.prototype, "insertInformCallToActionIframe");

      new InFormCallToActionField(field, "username", fieldRoot);

      expect(insertSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe("InFormCallToActionField::insertInformCallToActionIframe", () => {
    it("should not create a second iframe when a live one is already inserted", async () => {
      expect.assertions(1);

      const callToActionField = buildCallToActionField();
      const iframe = document.createElement("iframe");
      iframe.id = callToActionField.iframeId;
      callToActionField.shadowRoot.appendChild(iframe);
      // The iframe still holds the browsing context it was loaded into (jsdom gives detached frames none).
      const browsingContext = {};
      Object.defineProperty(iframe, "contentWindow", { value: browsingContext });
      callToActionField.callToActionWindow = browsingContext;
      callToActionField.createCallToActionIframe = jest.fn();

      await callToActionField.insertInformCallToActionIframe();

      expect(callToActionField.createCallToActionIframe).not.toHaveBeenCalled();
    });

    /*
     * Moving the shadow host detaches it, which destroys the browsing context of the iframes it
     * carries. The element stays in the shadow root but renders nothing, and must not keep matching
     * the insertion guard or the call-to-action could never come back.
     */
    it("should replace an iframe whose browsing context was destroyed", async () => {
      expect.assertions(2);

      const callToActionField = buildCallToActionField();
      const iframe = document.createElement("iframe");
      iframe.id = callToActionField.iframeId;
      callToActionField.shadowRoot.appendChild(iframe);
      // A browsing context that is no longer the one the call-to-action was loaded into.
      callToActionField.callToActionWindow = {};
      callToActionField.removeIframe = jest.fn();
      callToActionField.createCallToActionIframe = jest.fn().mockResolvedValue({ addEventListener: jest.fn() });
      callToActionField.handleCallToActionHover = jest.fn();

      await callToActionField.insertInformCallToActionIframe();

      expect(callToActionField.removeIframe).toHaveBeenCalledTimes(1);
      expect(callToActionField.createCallToActionIframe).toHaveBeenCalledTimes(1);
    });

    it("should report an iframe as dead once it no longer holds its browsing context", () => {
      expect.assertions(2);

      const callToActionField = buildCallToActionField();
      const iframe = document.createElement("iframe");
      callToActionField.shadowRoot.appendChild(iframe);
      const browsingContext = {};
      Object.defineProperty(iframe, "contentWindow", { value: browsingContext });

      callToActionField.callToActionWindow = browsingContext;
      expect(callToActionField.isCallToActionIframeAlive(iframe)).toStrictEqual(true);

      callToActionField.callToActionWindow = null;
      expect(callToActionField.isCallToActionIframeAlive(iframe)).toStrictEqual(false);
    });

    it("should call the before insertion callback before creating the iframe", async () => {
      expect.assertions(2);

      const onBeforeIframeInsertion = jest.fn();
      const field = document.createElement("input");
      document.body.appendChild(field);
      const shadowRoot = document.createElement("div").attachShadow({ mode: "open" });
      const callToActionField = new InFormCallToActionField(field, "username", shadowRoot, onBeforeIframeInsertion);
      callToActionField.createCallToActionIframe = jest.fn(async () => {
        expect(onBeforeIframeInsertion).toHaveBeenCalledTimes(1);
        return { addEventListener: jest.fn() };
      });
      callToActionField.handleCallToActionClicked = jest.fn();

      await callToActionField.insertInformCallToActionIframe();

      expect(callToActionField.createCallToActionIframe).toHaveBeenCalledTimes(1);
    });

    it("should not call the before insertion callback when a live iframe is already inserted", async () => {
      expect.assertions(1);

      const onBeforeIframeInsertion = jest.fn();
      const field = document.createElement("input");
      document.body.appendChild(field);
      const shadowRoot = document.createElement("div").attachShadow({ mode: "open" });
      const callToActionField = new InFormCallToActionField(field, "username", shadowRoot, onBeforeIframeInsertion);
      const iframe = document.createElement("iframe");
      iframe.id = callToActionField.iframeId;
      shadowRoot.appendChild(iframe);
      const browsingContext = {};
      Object.defineProperty(iframe, "contentWindow", { value: browsingContext });
      callToActionField.callToActionWindow = browsingContext;

      await callToActionField.insertInformCallToActionIframe();

      expect(onBeforeIframeInsertion).not.toHaveBeenCalled();
    });

    it("should create the iframe and track the pointer over it", async () => {
      expect.assertions(2);

      const callToActionField = buildCallToActionField();
      const iframe = { addEventListener: jest.fn() };
      callToActionField.createCallToActionIframe = jest.fn().mockResolvedValue(iframe);
      callToActionField.handleCallToActionHover = jest.fn();

      await callToActionField.insertInformCallToActionIframe();

      expect(callToActionField.createCallToActionIframe).toHaveBeenCalledTimes(1);
      expect(callToActionField.handleCallToActionHover).toHaveBeenCalledWith(iframe);
    });
  });

  describe("InFormCallToActionField::handleCallToActionHover", () => {
    it("should track the mouse over the CTA iframe", () => {
      expect.assertions(3);

      const callToActionField = buildCallToActionField();
      const iframe = { addEventListener: jest.fn() };

      callToActionField.handleCallToActionHover(iframe);

      expect(iframe.addEventListener).toHaveBeenCalledTimes(2);

      const mouseOverHandler = iframe.addEventListener.mock.calls.find(([event]) => event === "mouseover")[1];
      const mouseOutHandler = iframe.addEventListener.mock.calls.find(([event]) => event === "mouseout")[1];
      mouseOverHandler();

      expect(callToActionField.isCallToActionMousingOver).toBe(true);

      mouseOutHandler();

      expect(callToActionField.isCallToActionMousingOver).toBe(false);
    });
  });

  describe("InFormCallToActionField::removeInFormCallToAction", () => {
    it("should not remove the iframe when the user is mousing over the CTA", () => {
      expect.assertions(1);

      const callToActionField = buildCallToActionField();
      callToActionField.isCallToActionMousingOver = true;
      callToActionField.removeIframe = jest.fn();

      callToActionField.removeInFormCallToAction();

      expect(callToActionField.removeIframe).not.toHaveBeenCalled();
    });

    it("should not remove the iframe when the field is the active element", () => {
      expect.assertions(1);

      const callToActionField = buildCallToActionField();
      callToActionField.field.focus();
      callToActionField.removeIframe = jest.fn();

      callToActionField.removeInFormCallToAction();

      expect(callToActionField.removeIframe).not.toHaveBeenCalled();
    });

    it("should not remove the iframe while it holds the focus", () => {
      expect.assertions(1);

      const callToActionField = buildCallToActionField();
      const iframe = document.createElement("iframe");
      iframe.id = callToActionField.iframeId;
      callToActionField.shadowRoot.appendChild(iframe);
      iframe.focus();
      callToActionField.removeIframe = jest.fn();

      callToActionField.removeInFormCallToAction();

      expect(callToActionField.removeIframe).not.toHaveBeenCalled();
    });

    it("should not remove the iframe while the menu it opened is displayed", () => {
      expect.assertions(1);

      const callToActionField = buildCallToActionField();
      callToActionField.isMenuOpen = true;
      callToActionField.removeIframe = jest.fn();

      callToActionField.removeInFormCallToAction();

      expect(callToActionField.removeIframe).not.toHaveBeenCalled();
    });

    it("should remove the iframe", () => {
      expect.assertions(1);

      const callToActionField = buildCallToActionField();
      callToActionField.removeIframe = jest.fn();

      callToActionField.removeInFormCallToAction();

      expect(callToActionField.removeIframe).toHaveBeenCalledTimes(1);
    });
  });

  describe("InFormCallToActionField::keepWhileMenuOpen", () => {
    it("should keep the iframe while the menu is open and schedule its removal once the menu goes", () => {
      expect.assertions(3);
      jest.useFakeTimers();

      const callToActionField = buildCallToActionField();
      callToActionField.removeIframe = jest.fn();
      const menuField = { onRemove: jest.fn() };

      callToActionField.keepWhileMenuOpen(menuField);
      callToActionField.removeInFormCallToAction();

      expect(callToActionField.removeIframe).not.toHaveBeenCalled();

      const [onMenuRemoved] = menuField.onRemove.mock.calls[0];
      onMenuRemoved();

      // A field clicked into gets the focus right after the press that closed the menu.
      expect(callToActionField.removeIframe).not.toHaveBeenCalled();

      jest.advanceTimersByTime(CALL_TO_ACTION_REMOVAL_GRACE_DELAY);

      expect(callToActionField.removeIframe).toHaveBeenCalledTimes(1);
      jest.useRealTimers();
    });
  });

  describe("InFormCallToActionField::removeInFormCallToActionWhenMouseOut", () => {
    it("should not remove the iframe when the mouse moves on the CTA host", () => {
      expect.assertions(1);

      const callToActionField = buildCallToActionField();
      callToActionField.removeIframe = jest.fn();

      callToActionField.removeInFormCallToActionWhenMouseOut({ relatedTarget: callToActionField.shadowRoot.host });

      expect(callToActionField.removeIframe).not.toHaveBeenCalled();
    });

    it("should remove the iframe once the grace period elapsed when the mouse moves out", () => {
      expect.assertions(2);
      jest.useFakeTimers();

      const callToActionField = buildCallToActionField();
      callToActionField.removeIframe = jest.fn();

      callToActionField.removeInFormCallToActionWhenMouseOut({ relatedTarget: null });

      // The pointer may still be travelling to the call-to-action, nothing is removed yet.
      expect(callToActionField.removeIframe).not.toHaveBeenCalled();

      jest.advanceTimersByTime(CALL_TO_ACTION_REMOVAL_GRACE_DELAY);

      expect(callToActionField.removeIframe).toHaveBeenCalledTimes(1);
      jest.useRealTimers();
    });

    /*
     * A field served in a same-origin iframe reports a null relatedTarget when the pointer leaves it
     * for the call-to-action, which lives in the top document. The grace period is what keeps the
     * call-to-action alive in that case.
     */
    it("should not remove the iframe when the pointer reaches the call-to-action during the grace period", () => {
      expect.assertions(1);
      jest.useFakeTimers();

      const callToActionField = buildCallToActionField();
      callToActionField.removeIframe = jest.fn();

      callToActionField.removeInFormCallToActionWhenMouseOut({ relatedTarget: null });
      // The call-to-action `mouseover` lands after the field `mouseout`, as it does in the browser.
      callToActionField.isCallToActionMousingOver = true;
      callToActionField.cancelScheduledRemoval();

      jest.advanceTimersByTime(CALL_TO_ACTION_REMOVAL_GRACE_DELAY);

      expect(callToActionField.removeIframe).not.toHaveBeenCalled();
      jest.useRealTimers();
    });

    it("should cancel a pending removal when the pointer comes back on the field", async () => {
      expect.assertions(1);
      jest.useFakeTimers();

      const callToActionField = buildCallToActionField();
      callToActionField.removeIframe = jest.fn();
      callToActionField.createCallToActionIframe = jest.fn().mockResolvedValue(document.createElement("iframe"));
      callToActionField.handleCallToActionHover = jest.fn();

      callToActionField.removeInFormCallToActionWhenMouseOut({ relatedTarget: null });
      await callToActionField.insertInformCallToActionIframe();

      jest.advanceTimersByTime(CALL_TO_ACTION_REMOVAL_GRACE_DELAY);

      expect(callToActionField.removeIframe).not.toHaveBeenCalled();
      jest.useRealTimers();
    });
  });

  describe("InFormCallToActionField::removeIframe", () => {
    it("should remove the iframe and disconnect its port", () => {
      expect.assertions(2);

      const callToActionField = buildCallToActionField();
      const iframe = document.createElement("iframe");
      iframe.id = callToActionField.iframeId;
      callToActionField.shadowRoot.appendChild(iframe);
      jest.spyOn(window.port, "emit");

      callToActionField.removeIframe();

      expect(callToActionField.shadowRoot.querySelector("iframe")).toBeNull();
      expect(window.port.emit).toHaveBeenCalledWith("passbolt.port.disconnect", "InFormCallToAction");
    });

    it("should not affect other iframes", () => {
      expect.assertions(2);

      const callToActionField = buildCallToActionField();
      const iframe = document.createElement("iframe");
      iframe.id = "another-CTA-iframe";
      callToActionField.shadowRoot.appendChild(iframe);
      jest.spyOn(window.port, "emit");

      callToActionField.removeIframe();

      expect(callToActionField.shadowRoot.querySelector("iframe")).toBe(iframe);
      expect(window.port.emit).not.toHaveBeenCalled();
    });
  });

  describe("InFormCallToActionField::destroy", () => {
    it("should remove the field listeners, the scroll listener and the iframe", () => {
      expect.assertions(3);

      const scrollableParent = { addEventListener: jest.fn(), removeEventListener: jest.fn() };
      jest.spyOn(InFormFieldGeometryService, "getScrollParent").mockReturnValue(scrollableParent);
      const callToActionField = buildCallToActionField();
      const removeFieldListenerSpy = jest.spyOn(callToActionField.field, "removeEventListener");
      callToActionField.removeIframe = jest.fn();

      callToActionField.destroy();

      expect(removeFieldListenerSpy).toHaveBeenCalledTimes(4);
      expect(scrollableParent.removeEventListener).toHaveBeenCalledWith("scroll", callToActionField.removeIframe);
      expect(callToActionField.removeIframe).toHaveBeenCalledTimes(1);
    });
  });
});
