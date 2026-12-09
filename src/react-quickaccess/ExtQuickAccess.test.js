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

import ExtQuickAccess, { BOOTSTRAP_FEATURE } from "./ExtQuickAccess";

beforeEach(() => {
  jest.clearAllMocks();
});

const createComponent = (props = {}) => {
  const port = {
    on: jest.fn(),
    request: jest.fn(() => new Promise(() => {})),
  };
  const component = new ExtQuickAccess({ port, ...props });
  jest.spyOn(component, "setState").mockImplementation((state) => Object.assign(component.state, state));
  return component;
};

describe("ExtQuickAccess", () => {
  describe("::handleBackgroundPageRequiresPassphraseEvent", () => {
    it("should prompt the passphrase for a background request.", () => {
      expect.assertions(2);
      const component = createComponent();
      component.handleBackgroundPageRequiresPassphraseEvent("background-request-id");
      expect(component.state.passphraseRequired).toBeTruthy();
      expect(component.state.passphraseRequestId).toEqual("background-request-id");
    });

    it("should keep answering the bootstrap request when another request comes in.", () => {
      expect.assertions(3);
      const component = createComponent({
        bootstrapFeature: BOOTSTRAP_FEATURE.REQUEST_PASSPHRASE,
        bootstrapRequestId: "bootstrap-request-id",
      });
      component.componentDidMount();
      component.handleBackgroundPageRequiresPassphraseEvent("resources-update-request-id");
      expect(component.state.passphraseRequired).toBeTruthy();
      expect(component.state.passphraseRequestId).toEqual("bootstrap-request-id");
      expect(component.setState).toHaveBeenCalledTimes(1);
    });
  });
});
