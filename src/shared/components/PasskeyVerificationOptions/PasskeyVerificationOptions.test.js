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

import PasskeyVerificationOptionsTestPage from "./PasskeyVerificationOptions.test.page";
import { defaultProps } from "./PasskeyVerificationOptions.test.data";
import { PASSKEY_VERIFICATION_NON_STRICT } from "../../constants/passkey.const";

beforeEach(() => {
  jest.resetModules();
});

describe("PasskeyVerificationOptions", () => {
  describe("As a user I can see the passkey verification preferences", () => {
    it("should display both preferences", () => {
      expect.assertions(1);
      const page = new PasskeyVerificationOptionsTestPage(defaultProps());

      expect(page.optionNames).toStrictEqual(["Verify each time (recommended)", "Use my unlocked Passbolt session"]);
    });

    it("should check the selected preference", () => {
      expect.assertions(2);
      const page = new PasskeyVerificationOptionsTestPage(defaultProps({ value: PASSKEY_VERIFICATION_NON_STRICT }));

      expect(page.strictInput.checked).toBe(false);
      expect(page.nonStrictInput.checked).toBe(true);
    });
  });

  describe("As a user I can choose a passkey verification preference", () => {
    it("should give the chosen preference", async () => {
      expect.assertions(1);
      const props = defaultProps();
      const page = new PasskeyVerificationOptionsTestPage(props);

      await page.click(page.nonStrictInput);

      expect(props.onChange).toHaveBeenCalledWith(PASSKEY_VERIFICATION_NON_STRICT);
    });

    it("should not let the user choose when disabled", () => {
      expect.assertions(2);
      const page = new PasskeyVerificationOptionsTestPage(defaultProps({ disabled: true }));

      expect(page.strictInput.disabled).toBe(true);
      expect(page.nonStrictInput.disabled).toBe(true);
    });
  });
});
