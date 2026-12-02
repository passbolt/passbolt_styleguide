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
 * Unit tests on DisplayResourceDetailsPasskey in regard of specifications
 */

import "../../../../../test/mocks/mockClipboard";
import { defaultProps } from "./DisplayResourceDetailsPasskey.test.data";
import DisplayResourceDetailsPasskeyPage from "./DisplayResourceDetailsPasskey.test.page";
import { defaultResourceWorkspaceContext } from "../../../contexts/ResourceWorkspaceContext.test.data";
import { resourcePasskeyDto } from "../../../../shared/models/entity/resource/resourceEntity.test.data";
import { defaultResourceMetadataDto } from "../../../../shared/models/entity/resource/metadata/resourceMetadataEntity.test.data";
import { defaultPasskeyMetadataDto } from "../../../../shared/models/entity/passkey/passkeyMetadataEntity.test.data";

describe("DisplayResourceDetailsPasskey", () => {
  let props;

  beforeEach(() => {
    jest.clearAllMocks();
    props = defaultProps();
  });

  describe("As LU I can see the passkey section", () => {
    it("I should see the domain and username of the passkey", async () => {
      expect.assertions(9);

      const page = new DisplayResourceDetailsPasskeyPage(props);

      expect(page.title.textContent).toEqual("Passkey");
      expect(page.domainLabel).toEqual("Domain");
      expect(page.domain.textContent).toEqual("example.com");
      expect(page.usernameLabel).toEqual("Username");
      expect(page.username.textContent).toEqual("ada@example.com");
      expect(page.uriLabel).toEqual("URI");
      expect(page.uri.textContent).toEqual("https://example.com");
      expect(page.prfSupportLabel).toEqual("PRF support");
      expect(page.prfSupport.textContent).toEqual("Enabled");
    });

    it("I should PRF support disabled on passkey that does not support it", async () => {
      expect.assertions(1);
      props.resourceWorkspaceContext.details.resource.metadata.passkey.prf_support = false;

      const page = new DisplayResourceDetailsPasskeyPage(props);
      expect(page.prfSupport.textContent).toEqual("Disabled");
    });

    it("I should see the domain of the passkey", async () => {
      expect.assertions(2);

      const resource = resourcePasskeyDto({
        metadata: defaultResourceMetadataDto({ uris: [], passkey: defaultPasskeyMetadataDto() }),
      });
      props = defaultProps({
        resourceWorkspaceContext: defaultResourceWorkspaceContext({ details: { resource } }),
      });
      const page = new DisplayResourceDetailsPasskeyPage(props);

      expect(page.domain).not.toBeNull();
      expect(page.domainValue.textContent).toEqual("example.com");
    });

    it("I should see the website of the passkey without a link if its first uri is on another site", async () => {
      expect.assertions(1);

      const resource = resourcePasskeyDto({
        metadata: defaultResourceMetadataDto({
          uris: ["https://other.com/login"],
          passkey: defaultPasskeyMetadataDto(),
        }),
      });
      props = defaultProps({
        resourceWorkspaceContext: defaultResourceWorkspaceContext({ details: { resource } }),
      });
      const page = new DisplayResourceDetailsPasskeyPage(props);

      expect(page.domainValue.textContent).toEqual("example.com");
    });

    it("I should see the uri of the passkey as a link even if it has no protocol", async () => {
      expect.assertions(1);

      const resource = resourcePasskeyDto({
        metadata: defaultResourceMetadataDto({
          uris: ["example.com/login"],
          passkey: defaultPasskeyMetadataDto(),
        }),
      });
      props = defaultProps({
        resourceWorkspaceContext: defaultResourceWorkspaceContext({ details: { resource } }),
      });
      const page = new DisplayResourceDetailsPasskeyPage(props);

      expect(page.uri.textContent).toEqual("example.com/login");
    });

    it("I should be able to close the passkey section", async () => {
      expect.assertions(1);

      const page = new DisplayResourceDetailsPasskeyPage(props);

      await page.click(page.title);
      expect(page.exists()).toEqual(false);
    });
  });

  describe("As LU I can use the passkey account information", () => {
    it("I should be able to copy the username to clipboard", async () => {
      expect.assertions(1);

      const page = new DisplayResourceDetailsPasskeyPage(props);

      await page.click(page.username);
      expect(props.clipboardContext.copy).toHaveBeenCalledWith(
        "ada@example.com",
        "The username has been copied to clipboard.",
      );
    });

    it("I should be able to copy the domain to clipboard", async () => {
      expect.assertions(1);

      const page = new DisplayResourceDetailsPasskeyPage(props);

      await page.click(page.domain);
      expect(props.clipboardContext.copy).toHaveBeenCalledWith(
        "example.com",
        "The domain has been copied to clipboard.",
      );
    });

    it("I should be able to open the URI", async () => {
      expect.assertions(1);

      const page = new DisplayResourceDetailsPasskeyPage(props);

      await page.click(page.uri);
      expect(props.resourceWorkspaceContext.onGoToResourceUriRequested).toHaveBeenCalledWith("https://example.com");
    });
  });
});
