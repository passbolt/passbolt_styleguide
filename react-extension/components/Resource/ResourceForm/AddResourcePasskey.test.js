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

/**
 * Unit tests on AddResourcePasskey in regard of specifications
 */

import AddResourcePasskeyPage from "./AddResourcePasskey.test.page";
import { defaultProps, withoutPrfSupportProps } from "./AddResourcePasskey.test.data";

beforeEach(() => {
  jest.resetModules();
});

describe("AddResourcePasskey", () => {
  let page; // The page to test against

  describe("As LU I can see the passkey form.", () => {
    it("As LU I can see the resource passkey information.", () => {
      expect.assertions(5);

      const props = defaultProps();
      page = new AddResourcePasskeyPage(props);

      expect(page.exists()).toBeTruthy();
      expect(page.title.textContent).toEqual("Passkey");
      expect(page.username.value).toEqual("ada@example.com");
      expect(page.domain.value).toEqual("example.com");
      expect(page.prfSupport.value).toEqual("Enabled");
    });

    it("As LU I can see the PRF support disabled if the passkey does not support it.", () => {
      expect.assertions(1);

      const props = withoutPrfSupportProps();
      page = new AddResourcePasskeyPage(props);

      expect(page.prfSupport.value).toEqual("Disabled");
    });
  });

  describe("As LU I cannot edit the passkey information.", () => {
    it("As LU I can see the passkey fields disabled.", () => {
      expect.assertions(3);

      const props = defaultProps();
      page = new AddResourcePasskeyPage(props);

      expect(page.username.hasAttribute("disabled")).toBeTruthy();
      expect(page.domain.hasAttribute("disabled")).toBeTruthy();
      expect(page.prfSupport.hasAttribute("disabled")).toBeTruthy();
    });
  });
});
