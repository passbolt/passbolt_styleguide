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

import ResourceViewPagePasskeyPage from "./ResourceViewPagePasskey.test.page";
import { defaultProps, noPrfSupportProps, rightToLeftDomainProps } from "./ResourceViewPagePasskey.test.data";

beforeEach(() => {
  jest.resetModules();
});

describe("ResourceViewPagePasskey", () => {
  it("As LU, I should see the username, domain and PRF support rows of a passkey", () => {
    expect.assertions(4);
    const page = new ResourceViewPagePasskeyPage(defaultProps());

    expect(page.propertyNames).toStrictEqual(["Username", "Domain", "PRF support"]);
    expect(page.usernameLink.textContent).toStrictEqual("ada@example.com");
    expect(page.domain.textContent).toStrictEqual("example.com");
    expect(page.prfSupport.textContent).toStrictEqual("Enabled");
  });

  it("As LU, I should see that a passkey without PRF support has it disabled", () => {
    expect.assertions(1);
    const page = new ResourceViewPagePasskeyPage(noPrfSupportProps());

    expect(page.prfSupport.textContent).toStrictEqual("Disabled");
  });

  it("As LU, I should see a right-to-left domain isolated from the surrounding text", () => {
    expect.assertions(2);
    const page = new ResourceViewPagePasskeyPage(rightToLeftDomainProps());

    expect(page.domain.firstElementChild.tagName).toStrictEqual("BDI");
    expect(page.domain.textContent).toStrictEqual("مثال.إختبار");
  });
});
