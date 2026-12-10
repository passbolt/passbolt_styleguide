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
 * @since         4.1.0
 */
import { waitForTrue } from "../../../../test/utils/waitFor";
import {
  defaultResourceDto,
  resourceStandaloneCustomFieldsDto,
  resourceStandaloneNoteDto,
  resourceStandaloneTotpDto,
  resourceStandalonePinCodeNoUrisDto,
  resourcePasskeyDto,
} from "../../../shared/models/entity/resource/resourceEntity.test.data";
import {
  TEST_RESOURCE_TYPE_V5_CUSTOM_FIELDS,
  TEST_RESOURCE_TYPE_V5_STANDALONE_NOTE,
  TEST_RESOURCE_TYPE_V5_STANDALONE_PIN_CODE,
} from "../../../shared/models/entity/resourceType/resourceTypeEntity.test.data";
import {
  customFieldWithAllInMetadata,
  customFieldWithAllInSecret,
} from "../../../shared/models/entity/customField/customFieldEntity.test.data";
import CustomFieldEntity from "../../../shared/models/entity/customField/customFieldEntity";
import { defaultAppContext } from "../../contexts/AppContext.test.data";
import SiteSettingsEntity from "../../../shared/models/entity/siteSettings/siteSettingsEntity";
import { passkeyInterceptionDisabledSiteSettings } from "../../../shared/models/entity/siteSettings/siteSettingsEntity.test.data";
import { defaultProps, denyUiActionProps, passwordDraftsProps } from "./HomePage.test.data";
import HomePagePage from "./HomePage.test.page";
import { createMemoryHistory } from "history";
import { defaultResourceMetadataDto } from "../../../shared/models/entity/resource/metadata/resourceMetadataEntity.test.data";
import { defaultPasskeyMetadataDto } from "../../../shared/models/entity/passkey/passkeyMetadataEntity.test.data";
import MetadataTypesSettingsEntity from "../../../shared/models/entity/metadata/metadataTypesSettingsEntity";
import {
  defaultMetadataTypesSettingsV50FreshDto,
  defaultMetadataTypesSettingsV6Dto,
} from "../../../shared/models/entity/metadata/metadataTypesSettingsEntity.test.data";
import ResourceTypesCollection from "../../../shared/models/entity/resourceType/resourceTypesCollection";
import {
  resourceTypesV4CollectionDto,
  resourceTypesV5CollectionDto,
} from "../../../shared/models/entity/resourceType/resourceTypesCollection.test.data";
import { defaultUserDto } from "../../../shared/models/entity/user/userEntity.test.data";
import { v4 as uuidv4 } from "uuid";
import MetadataKeysSettingsEntity from "../../../shared/models/entity/metadata/metadataKeysSettingsEntity";
import { defaultMetadataKeysSettingsDto } from "../../../shared/models/entity/metadata/metadataKeysSettingsEntity.test.data";
import UserActiveSessionEntity from "../../../shared/models/entity/session/userActiveSessionEntity";
import { offlineUserActiveSessionDto } from "../../../shared/models/entity/session/userActiveSessionEntity.test.data";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("HomePage", () => {
  describe("As LU I can see an updated version of the resources", () => {
    /**
     * This test should be executed first as it's changing a static props we don't have control on
     */
    it("should ask for resource initialisation only once", async () => {
      expect.assertions(3);
      const props = defaultProps();
      expect(props.resourcesLocalStorageContext.updateLocalStorage).toHaveBeenCalledTimes(0);

      new HomePagePage(props);
      expect(props.resourcesLocalStorageContext.updateLocalStorage).toHaveBeenCalledTimes(1);

      new HomePagePage(props);
      expect(props.resourcesLocalStorageContext.updateLocalStorage).toHaveBeenCalledTimes(1);
    });
  });

  describe("As LU I can see the quickaccess homepage sections", () => {
    it("As LU I can see the quickaccess filters and groups sections", () => {
      expect.assertions(3);
      const page = new HomePagePage(defaultProps());

      expect(page.browseListTitle).toStrictEqual("Browse");
      expect(page.filtersSection?.textContent).toStrictEqual("Filters");
      expect(page.groupsSection?.textContent).toStrictEqual("Groups");
    });

    it("As LU I cannot see the quickaccess groups section if the session is offline", () => {
      expect.assertions(2);
      const props = defaultProps({
        activeSession: new UserActiveSessionEntity(offlineUserActiveSessionDto()),
      });
      const page = new HomePagePage(props);

      expect(page.filtersSection?.textContent).toStrictEqual("Filters");
      expect(page.groupsFilterEntry).toBeNull();
    });

    it("As LU I can see the quickaccess tag section if enabled by API flags", () => {
      expect.assertions(3);
      const page = new HomePagePage(defaultProps());

      expect(page.browseListTitle).toStrictEqual("Browse");
      expect(page.hasTagFilterEntry).toBeTruthy();
      expect(page.tagsSection?.textContent).toStrictEqual("Tags");
    });

    it("As LU I cannot see the quickaccess tag section if disabled by API flags", () => {
      expect.assertions(2);
      const data = {
        siteSettings: {
          getServerTimezone: () => "",
          canIUse: () => false,
        },
      };
      const context = defaultAppContext(data);
      const page = new HomePagePage(defaultProps({ context }));

      expect(page.browseListTitle).toStrictEqual("Browse");
      expect(page.hasTagFilterEntry).toBeFalsy();
    });

    it("As LU I cannot see the quickaccess tag section if I am not allowed to", () => {
      expect.assertions(2);
      const page = new HomePagePage(denyUiActionProps());

      expect(page.browseListTitle).toStrictEqual("Browse");
      expect(page.hasTagFilterEntry).toBeFalsy();
    });
  });

  describe("As LU I can see filtered resources on the quickaccess homepage", () => {
    it("it should show suggested resources for the currently active URL", async () => {
      expect.assertions(3);
      const props = defaultProps({
        resources: [
          defaultResourceDto({
            metadata: defaultResourceMetadataDto({
              name: "apache",
              uris: ["http://www.passbolt.com", "http://www.apache.org"],
            }),
          }),
          defaultResourceDto(),
        ],
      });
      props.context.openerTabId = 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "http://www.apache.org/");
      const page = new HomePagePage(props);

      await waitForTrue(() => page.suggestedResourcesEntries?.length > 0);

      const suggestedResource = props.resources[0];

      expect(page.suggestedResourcesEntries.length).toStrictEqual(1);
      expect(page.getSuggestedResourceItem(0).textContent).toStrictEqual(
        `${suggestedResource.metadata.name} (${suggestedResource.metadata.username})${suggestedResource.metadata.uris[0]}+1`,
      );
      expect(page.getSuggestedResourceItem(0).querySelector(".teaser-image")).not.toBeNull();
    });

    it("it should show suggested OTP resources for the currently active URL", async () => {
      expect.assertions(2);
      const props = defaultProps({
        resources: [
          resourceStandaloneTotpDto({
            metadata: defaultResourceMetadataDto({
              name: "apache totp",
              username: null,
              uris: ["http://www.apache.org"],
              resource_type_id: undefined,
            }),
          }),
          defaultResourceDto(),
        ],
      });
      props.context.openerTabId = 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "http://www.apache.org/");
      const page = new HomePagePage(props);

      await waitForTrue(() => page.suggestedResourcesEntries?.length > 0);

      const suggestedResource = props.resources[0];

      expect(page.suggestedResourcesEntries.length).toStrictEqual(1);
      expect(page.getSuggestedResourceItem(0).textContent).toStrictEqual(
        `${suggestedResource.metadata.name}${suggestedResource.metadata.uris[0]}`,
      );
    });

    it("it should not suggest passkey resources to fill the currently active URL", async () => {
      expect.assertions(2);
      const props = defaultProps({
        resources: [
          resourcePasskeyDto(),
          defaultResourceDto({
            metadata: defaultResourceMetadataDto({
              name: "example password",
              uris: ["https://example.com"],
            }),
          }),
        ],
      });
      props.context.openerTabId = 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "https://example.com/login");
      props.context.port.addRequestListener("passbolt.passkey.get-tab-pending-requests", async () => []);
      const page = new HomePagePage(props);

      await waitForTrue(() => page.suggestedResourcesEntries?.length > 0);

      expect(page.suggestedResourcesEntries.length).toStrictEqual(1);
      expect(page.getSuggestedResourceItem(0).textContent).toContain("example password");
    });

    it("it should show both password and OTP suggested resources for the currently active URL", async () => {
      expect.assertions(1);
      const props = defaultProps({
        resources: [
          defaultResourceDto({
            metadata: defaultResourceMetadataDto({
              name: "apache password",
              uris: ["http://www.apache.org"],
            }),
          }),
          resourceStandaloneTotpDto({
            metadata: defaultResourceMetadataDto({
              name: "apache totp",
              uris: ["http://www.apache.org"],
              resource_type_id: undefined,
            }),
          }),
          defaultResourceDto(),
        ],
      });
      props.context.openerTabId = 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "http://www.apache.org/");
      const page = new HomePagePage(props);

      await waitForTrue(() => page.suggestedResourcesEntries?.length > 1);

      expect(page.suggestedResourcesEntries.length).toStrictEqual(2);
    });

    it("it should sort the suggested resources by their uri matching score, the strongest match first", async () => {
      expect.assertions(5);

      const activeTabUrl = "https://www.example.com/app/login";
      // Provided in ascending-score order; the sort must reverse them.
      const sameDomain = defaultResourceDto({
        metadata: defaultResourceMetadataDto({ name: "same-domain-match", uris: ["https://example.com"] }),
      });
      const sameFqdn = defaultResourceDto({
        metadata: defaultResourceMetadataDto({ name: "same-fqdn-match", uris: ["https://www.example.com/pricing"] }),
      });
      const subPage = defaultResourceDto({
        metadata: defaultResourceMetadataDto({ name: "sub-page-match", uris: ["https://www.example.com/app"] }),
      });
      const exact = defaultResourceDto({
        metadata: defaultResourceMetadataDto({ name: "exact-match", uris: ["https://www.example.com/app/login"] }),
      });

      const props = defaultProps({ resources: [sameDomain, sameFqdn, subPage, exact] });
      props.context.openerTabId = 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => activeTabUrl);
      const page = new HomePagePage(props);

      await waitForTrue(() => page.suggestedResourcesEntries?.length > 3);

      expect(page.suggestedResourcesEntries.length).toStrictEqual(4);
      expect(page.getSuggestedResourceItem(0).textContent).toContain("exact-match");
      expect(page.getSuggestedResourceItem(1).textContent).toContain("sub-page-match");
      expect(page.getSuggestedResourceItem(2).textContent).toContain("same-fqdn-match");
      expect(page.getSuggestedResourceItem(3).textContent).toContain("same-domain-match");
    });

    it("it should show a message telling there is no suggested resources for the currently active URL", async () => {
      expect.assertions(2);
      const props = defaultProps({
        resources: [defaultResourceDto(), defaultResourceDto()],
      });
      props.context.openerTabId = 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "about:blank");
      const page = new HomePagePage(props);

      expect(page.suggestedResourcesEntries.length).toStrictEqual(0);
      expect(page.suggestedResourcesContent.textContent).toStrictEqual(
        "No passwords found for the current page. You can use the search.",
      );
    });

    it("it should filter resources by the search search", async () => {
      expect.assertions(3);
      const props = defaultProps({
        resources: [
          defaultResourceDto({ metadata: defaultResourceMetadataDto({ name: "test" }) }),
          defaultResourceDto({ metadata: defaultResourceMetadataDto({ name: "other" }) }),
        ],
      });
      props.context.openerTabId = 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "about:blank");

      //triggers a search on the available resources
      props.context.search = "test";

      const page = new HomePagePage(props);

      const expectedResource = props.resources[0];

      expect(page.browsedResources.length).toStrictEqual(1);
      expect(page.browsedResources[0].textContent).toStrictEqual(
        `${expectedResource.metadata.name} (${expectedResource.metadata.username})${expectedResource.metadata.uris[0]}`,
      );
      expect(page.browsedResources[0].querySelector(".teaser-image")).not.toBeNull();
    });

    it("it should show a message if the search does not give any results", () => {
      expect.assertions(2);
      const props = defaultProps({
        resources: [defaultResourceDto(), defaultResourceDto()],
      });
      props.context.openerTabId = 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "about:blank");

      //triggers a search on the available resources
      props.context.search = "test";

      const page = new HomePagePage(props);

      expect(page.browsedResources.length).toStrictEqual(0);
      expect(page.browsedResourcesContent.textContent).toStrictEqual(
        "No result match your search. Try with another search term.",
      );
    });
    it("it should list a PIN code resource matching the search on its name, showing the name only", () => {
      expect.assertions(2);
      const props = defaultProps({
        resources: [
          resourceStandalonePinCodeNoUrisDto(),
          defaultResourceDto({ metadata: defaultResourceMetadataDto({ name: "other" }) }),
        ],
      });
      props.context.getOpenerTabId = () => 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "about:blank");
      props.context.search = "alarm";

      const page = new HomePagePage(props);

      expect(page.browsedResources.length).toStrictEqual(1);
      expect(page.browsedResources[0].textContent).toStrictEqual("Office alarm");
    });

    it("it should list a PIN code resource matching the search on its description", () => {
      expect.assertions(1);
      const props = defaultProps({
        resources: [
          resourceStandalonePinCodeNoUrisDto({
            metadata: defaultResourceMetadataDto({
              resource_type_id: TEST_RESOURCE_TYPE_V5_STANDALONE_PIN_CODE,
              name: "Locker",
              username: null,
              uris: [],
              description: "gym building B",
            }),
          }),
        ],
      });
      props.context.getOpenerTabId = () => 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "about:blank");
      props.context.search = "gym";

      const page = new HomePagePage(props);

      expect(page.browsedResources.length).toStrictEqual(1);
    });

    it("it should never suggest a PIN code resource for the currently active URL", async () => {
      expect.assertions(1);
      const props = defaultProps({
        resources: [
          defaultResourceDto({
            metadata: defaultResourceMetadataDto({ name: "apache", uris: ["http://www.apache.org"] }),
          }),
          resourceStandalonePinCodeNoUrisDto(),
        ],
      });
      props.context.getOpenerTabId = () => 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "http://www.apache.org/");

      const page = new HomePagePage(props);
      await waitForTrue(() => page.suggestedResourcesEntries?.length > 0);

      expect(page.suggestedResourcesEntries.length).toStrictEqual(1);
    });

    it("it should list note and custom fields resources matching the search on their name, showing the name and URI only", () => {
      expect.assertions(3);
      const note = resourceStandaloneNoteDto();
      const customFields = resourceStandaloneCustomFieldsDto();
      const props = defaultProps({
        resources: [
          note,
          customFields,
          defaultResourceDto({ metadata: defaultResourceMetadataDto({ name: "other" }) }),
        ],
      });
      props.context.getOpenerTabId = () => 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "about:blank");
      props.context.search = "office";

      const page = new HomePagePage(props);

      const browsedResources = Array.from(page.browsedResources).map((el) => el.textContent);
      expect(page.browsedResources.length).toStrictEqual(2);
      expect(browsedResources).toContain(`${note.metadata.name}${note.metadata.uris[0]}`);
      expect(browsedResources).toContain(`${customFields.metadata.name}${customFields.metadata.uris[0]}`);
    });

    it("it should list a custom fields resource matching the search on one of its field labels", () => {
      expect.assertions(2);
      const customFields = resourceStandaloneCustomFieldsDto({
        metadata: defaultResourceMetadataDto({
          resource_type_id: TEST_RESOURCE_TYPE_V5_CUSTOM_FIELDS,
          name: "Router",
          username: null,
          custom_fields: [customFieldWithAllInMetadata({ metadata_key: "License key", metadata_value: "XYZ-123" })],
        }),
      });
      const props = defaultProps({
        resources: [customFields, defaultResourceDto({ metadata: defaultResourceMetadataDto({ name: "other" }) })],
      });
      props.context.getOpenerTabId = () => 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "about:blank");
      props.context.search = "license";

      const page = new HomePagePage(props);

      expect(page.browsedResources.length).toStrictEqual(1);
      expect(page.browsedResources[0].textContent).toStrictEqual(
        `${customFields.metadata.name}${customFields.metadata.uris[0]}`,
      );
    });

    it("it should never list a custom fields resource matching the search on one of its field values", () => {
      expect.assertions(2);
      const customFields = resourceStandaloneCustomFieldsDto({
        metadata: defaultResourceMetadataDto({
          resource_type_id: TEST_RESOURCE_TYPE_V5_CUSTOM_FIELDS,
          name: "Router",
          username: null,
          custom_fields: [customFieldWithAllInMetadata({ metadata_key: "License key", metadata_value: "XYZ-123" })],
        }),
      });
      const props = defaultProps({ resources: [customFields] });
      props.context.getOpenerTabId = () => 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "about:blank");
      props.context.search = "XYZ-123";

      const page = new HomePagePage(props);

      expect(page.browsedResources.length).toStrictEqual(0);
      expect(page.browsedResourcesContent.textContent).toStrictEqual(
        "No result match your search. Try with another search term.",
      );
    });

    it("it should never list a custom fields resource matching the search on a field label stored in the secret", () => {
      expect.assertions(2);
      const customField = new CustomFieldEntity(customFieldWithAllInSecret({ secret_key: "License key" }));
      const customFields = resourceStandaloneCustomFieldsDto({
        metadata: defaultResourceMetadataDto({
          resource_type_id: TEST_RESOURCE_TYPE_V5_CUSTOM_FIELDS,
          name: "Router",
          username: null,
          custom_fields: [customField.toMetadataDto()],
        }),
      });
      const props = defaultProps({ resources: [customFields] });
      props.context.getOpenerTabId = () => 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "about:blank");
      props.context.search = "license";

      const page = new HomePagePage(props);

      expect(page.browsedResources.length).toStrictEqual(0);
      expect(page.browsedResourcesContent.textContent).toStrictEqual(
        "No result match your search. Try with another search term.",
      );
    });

    it("it should suggest note and custom fields resources for the currently active URL", async () => {
      expect.assertions(3);
      const note = resourceStandaloneNoteDto({
        metadata: defaultResourceMetadataDto({
          resource_type_id: TEST_RESOURCE_TYPE_V5_STANDALONE_NOTE,
          name: "apache note",
          username: null,
          uris: ["http://www.apache.org"],
        }),
      });
      const customFields = resourceStandaloneCustomFieldsDto({
        metadata: defaultResourceMetadataDto(
          {
            resource_type_id: TEST_RESOURCE_TYPE_V5_CUSTOM_FIELDS,
            name: "apache custom fields",
            username: null,
            uris: ["http://www.apache.org"],
          },
          { withCustomFields: true },
        ),
      });
      const props = defaultProps({ resources: [note, customFields, defaultResourceDto()] });
      props.context.openerTabId = 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "http://www.apache.org/");

      const page = new HomePagePage(props);
      await waitForTrue(() => page.suggestedResourcesEntries?.length > 1);

      const suggestedResources = Array.from(page.suggestedResourcesEntries).map((el) => el.textContent);
      expect(page.suggestedResourcesEntries.length).toStrictEqual(2);
      expect(suggestedResources).toContain(`${note.metadata.name}${note.metadata.uris[0]}`);
      expect(suggestedResources).toContain(`${customFields.metadata.name}${customFields.metadata.uris[0]}`);
    });
  });

  describe("As LU I can see the passkeys of the site of the current tab", () => {
    const otherSitePasskey = () =>
      resourcePasskeyDto({
        metadata: defaultResourceMetadataDto({
          name: "Other site passkey",
          uris: ["https://other.com"],
          passkey: defaultPasskeyMetadataDto({ rp_id: "other.com", credential_id: "AAECAwQFBgcICQoLDA0ODw" }),
        }),
      });

    /**
     * Render the home page on a tab of www.example.com.
     * @param {Array<object>} resources The resources.
     * @param {Array<object>} pendingRequests The passkey sign-ins the tab waits for.
     * @returns {Promise<{page: HomePagePage, props: object}>}
     */
    const renderOnExampleTab = async (resources, pendingRequests = []) => {
      const props = defaultProps({ resources });
      props.context.openerTabId = 1;
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "https://www.example.com/login");
      props.context.port.addRequestListener("passbolt.passkey.get-tab-pending-requests", async (tabId) => {
        expect(tabId).toStrictEqual(1);
        return pendingRequests;
      });
      const page = new HomePagePage(props);
      await waitForTrue(() => page.passkeyEntries.length > 0);
      return { page, props };
    };

    it("I can see the passkeys of the site and its parent domains, which open their view", async () => {
      expect.assertions(5);
      const passkey = resourcePasskeyDto();
      const { page } = await renderOnExampleTab([passkey, otherSitePasskey()]);
      expect(page.passkeyEntries.length).toStrictEqual(1);
      expect(page.passkeyEntries[0].textContent).toContain("Example passkey (ada@example.com)example.com");
      expect(page.passkeyEntries[0].querySelector(".teaser-image")).not.toBeNull();
      expect(page.isPasskeyEntrySigningIn(0)).toBe(false);
    });

    it("I can see the passkeys of the site in the suggested list, before the suggested passwords", async () => {
      expect.assertions(5);
      const examplePassword = defaultResourceDto({
        metadata: defaultResourceMetadataDto({ name: "example password", uris: ["https://example.com"] }),
      });
      const { page } = await renderOnExampleTab([examplePassword, resourcePasskeyDto()]);
      const entries = page.suggestedResourcesContent.querySelectorAll("li");
      expect(entries.length).toStrictEqual(2);
      expect(entries[0].classList.contains("suggested-passkey-entry")).toBe(true);
      expect(entries[1].textContent).toContain("example password");
      // No passkeys section comes between the suggested list and the filters.
      expect(page.browseListTitle).toStrictEqual("Browse");
    });

    it("I cannot see the no password message when only passkeys match the site", async () => {
      expect.assertions(2);
      const { page } = await renderOnExampleTab([resourcePasskeyDto()]);
      expect(page.suggestedResourcesContent.querySelector(".empty-entry")).toBeNull();
    });

    it("I can see first the passkeys a sign-in of the page waits for, and sign in with one", async () => {
      expect.assertions(5);
      const waitingPasskey = resourcePasskeyDto({
        metadata: defaultResourceMetadataDto({
          name: "Waiting passkey",
          uris: ["https://example.com"],
          passkey: defaultPasskeyMetadataDto({ credential_id: "AAECAwQFBgcICQoLDA0ODw" }),
        }),
      });
      const pendingRequest = { id: uuidv4(), rp_id: "example.com", passkey_ids: [waitingPasskey.id] };
      const { page, props } = await renderOnExampleTab([resourcePasskeyDto(), waitingPasskey], [pendingRequest]);
      await waitForTrue(() => page.isPasskeyEntrySigningIn(0));
      expect(page.passkeyEntries[0].textContent).toContain("Waiting passkey (admin@passbolt.com)Sign in on this page");
      props.context.port.addRequestListener("passbolt.passkey.authenticate", async (pendingRequestId, resourceId) => {
        expect(pendingRequestId).toStrictEqual(pendingRequest.id);
        expect(resourceId).toStrictEqual(waitingPasskey.id);
      });
      await page.clickPasskeyEntry(0);
      await waitForTrue(() => props.context.closeWindow.mock.calls.length > 0);
      expect(props.context.closeWindow).toHaveBeenCalledTimes(1);
    });

    it("I stay on the home page without an error when I cancel the passphrase prompt", async () => {
      expect.assertions(3);
      const passkey = resourcePasskeyDto();
      const pendingRequest = { id: uuidv4(), rp_id: "example.com", passkey_ids: [passkey.id] };
      const { page, props } = await renderOnExampleTab([passkey], [pendingRequest]);
      await waitForTrue(() => page.isPasskeyEntrySigningIn(0));
      props.context.port.addRequestListener("passbolt.passkey.authenticate", async () => {
        throw { name: "UserAbortsOperationError" };
      });
      await page.clickPasskeyEntry(0);
      await waitForTrue(() => !page.passkeyEntries[0].querySelector("button").disabled);
      expect(props.context.closeWindow).not.toHaveBeenCalled();
      expect(page.useOnThisTabError).toBeNull();
    });

    it("I cannot see passkeys in the suggested list on a site without passkeys", async () => {
      expect.assertions(1);
      const props = defaultProps({ resources: [otherSitePasskey(), defaultResourceDto()] });
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "https://www.example.com/login");
      props.context.port.addRequestListener("passbolt.passkey.get-tab-pending-requests", async () => []);
      const page = new HomePagePage(props);
      await waitForTrue(() => page.suggestedResourcesContent);
      expect(page.passkeyEntries.length).toStrictEqual(0);
    });

    it("I cannot see passkeys in the suggested list when the organisation disabled the passkey interception", async () => {
      expect.assertions(2);
      const examplePassword = defaultResourceDto({
        metadata: defaultResourceMetadataDto({ name: "example password", uris: ["https://example.com"] }),
      });
      const passkey = resourcePasskeyDto();
      const props = defaultProps({ resources: [passkey, examplePassword] });
      props.context.siteSettings = new SiteSettingsEntity(passkeyInterceptionDisabledSiteSettings());
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "https://www.example.com/login");
      props.context.port.addRequestListener("passbolt.passkey.get-tab-pending-requests", async () => [
        { id: uuidv4(), rp_id: "example.com", passkey_ids: [passkey.id] },
      ]);
      jest.spyOn(props.context.port, "request");
      const page = new HomePagePage(props);
      // The suggested password shows once the tab url reached the page.
      await waitForTrue(() => page.suggestedResourcesEntries?.length > 0);
      expect(page.passkeyEntries.length).toStrictEqual(0);
      expect(props.context.port.request).not.toHaveBeenCalledWith(
        "passbolt.passkey.get-tab-pending-requests",
        expect.anything(),
      );
    });
  });

  describe("As LU I can use resource to auto-fill the current page", () => {
    it("I can click on a suggested resource to use it on the current tab then the quickaccess closes", async () => {
      expect.assertions(3);

      const expectedOpenerTabId = 1;
      const suggestedResource = defaultResourceDto({ metadata: { name: "apache", uris: ["http://www.apache.org"] } });

      const props = defaultProps({ resources: [suggestedResource] });
      props.context.openerTabId = expectedOpenerTabId;
      props.context.port.addRequestListener(
        "passbolt.active-tab.get-url",
        async () => suggestedResource.metadata.uris[0],
      );
      props.context.port.addRequestListener(
        "passbolt.quickaccess.use-resource-on-current-tab",
        async (resourceId, openerTabId) => {
          expect(resourceId).toStrictEqual(suggestedResource.id);
          expect(openerTabId).toStrictEqual(expectedOpenerTabId);
        },
      );

      const page = new HomePagePage(props);

      await waitForTrue(() => page.suggestedResourcesEntries?.length > 0);

      await page.clickOnSuggestedResource(0);
      await waitForTrue(() => props.context.closeWindow.mock.calls.length > 0);
      expect(props.context.closeWindow).toHaveBeenCalledTimes(1);
    });

    it("I can click on a searched resource to use it on the current tab then the quickaccess closes", async () => {
      expect.assertions(1);

      const expectedOpenerTabId = 1;
      const searchedResource = defaultResourceDto({ metadata: { name: "apache", uris: ["http://www.apache.org"] } });

      const props = defaultProps({ resources: [searchedResource] });
      props.context.openerTabId = expectedOpenerTabId;
      props.context.search = "apache";
      props.context.port.addRequestListener("passbolt.active-tab.get-url", async () => "about:blank");
      props.history = createMemoryHistory();
      const initialPath = props.history.location.pathname;

      const page = new HomePagePage(props);
      await waitForTrue(() => page.browsedResources.length > 0);

      await page.clickOnBrowsedResource(0);
      await waitForTrue(() => props.history.location.pathname !== initialPath);

      expect(props.history.location.pathname).toStrictEqual(
        `/webAccessibleResources/quickaccess/resources/view/${searchedResource.id}`,
      );
    });

    it("If I cannot use a resource on the current tab, I should see an error message and the quickaccess should not close", async () => {
      expect.assertions(2);
      const originalWindowClose = window.close;
      window.close = jest.fn();

      const expectedOpenerTabId = 1;
      const suggestedResource = defaultResourceDto({ metadata: { name: "apache", uris: ["http://www.apache.org"] } });

      const props = defaultProps({ resources: [suggestedResource] });
      props.context.openerTabId = expectedOpenerTabId;
      props.context.port.addRequestListener(
        "passbolt.active-tab.get-url",
        async () => suggestedResource.metadata.uris[0],
      );
      props.context.port.addRequestListener("passbolt.quickaccess.use-resource-on-current-tab", async () => {
        throw new Error();
      });

      const page = new HomePagePage(props);

      await waitForTrue(() => page.suggestedResourcesEntries?.length > 0);

      await page.clickOnSuggestedResource(0);
      await waitForTrue(() => page.useOnThisTabError);

      expect(page.useOnThisTabError.textContent).toStrictEqual(
        "Unable to use the password on this page. Copy and paste the information instead.",
      );
      expect(window.close).not.toHaveBeenCalled();

      window.close = originalWindowClose;
    });

    it("should not close the quickacess and not show the error message if the user aborted the operation", async () => {
      expect.assertions(2);
      const originalWindowClose = window.close;
      window.close = jest.fn();

      const expectedOpenerTabId = 1;
      const suggestedResource = defaultResourceDto({ metadata: { name: "apache", uris: ["http://www.apache.org"] } });

      const expectedError = new Error();
      expectedError.name = "UserAbortsOperationError";

      const props = defaultProps({ resources: [suggestedResource] });
      props.context.openerTabId = expectedOpenerTabId;
      props.context.port.addRequestListener(
        "passbolt.active-tab.get-url",
        async () => suggestedResource.metadata.uris[0],
      );

      let requestDone = false;
      props.context.port.addRequestListener("passbolt.quickaccess.use-resource-on-current-tab", async () => {
        requestDone = true;
        throw expectedError;
      });

      const page = new HomePagePage(props);

      await waitForTrue(() => page.suggestedResourcesEntries?.length > 0);

      await page.clickOnSuggestedResource(0);
      await waitForTrue(() => requestDone);

      expect(page.useOnThisTabError).toBeNull();
      expect(window.close).not.toHaveBeenCalled();

      window.close = originalWindowClose;
    });
  });

  describe("As LU I can create resource from the button", () => {
    it("should display the button if metadata type settings and resource types are loaded", () => {
      const props = defaultProps();
      const page = new HomePagePage(props);
      expect(page.createButton).toBeDefined();
    });

    it("should display the button if metadata type settings and resource types are loaded for v5", () => {
      const metadataTypeSettingEntity = new MetadataTypesSettingsEntity(defaultMetadataTypesSettingsV6Dto());
      const props = defaultProps({ metadataTypeSettings: metadataTypeSettingEntity });
      const page = new HomePagePage(props);
      expect(page.createButton).toBeDefined();
    });

    it("should display action aborted missing metadata keys if share metadata key is enforced and user has missing keys", async () => {
      expect.assertions(2);

      const props = defaultProps({
        context: defaultAppContext({
          loggedInUser: defaultUserDto({ missing_metadata_key_ids: [uuidv4()] }, { withRole: true }),
        }),
        metadataTypeSettings: new MetadataTypesSettingsEntity(defaultMetadataTypesSettingsV50FreshDto()),
        metadataKeysSettings: new MetadataKeysSettingsEntity(
          defaultMetadataKeysSettingsDto({ allow_usage_of_personal_keys: false }),
        ),
      });
      props.history = createMemoryHistory();

      const initialPath = props.history.location.pathname;
      const page = new HomePagePage(props);

      expect(page.createButton).toBeDefined();

      await page.clickOnCreateButton();
      await waitForTrue(() => props.history.location.pathname !== initialPath);

      expect(props.history.location.pathname).toStrictEqual(
        `/webAccessibleResources/quickaccess/resources/action-aborted-missing-metadata-keys`,
      );
    });

    it("should not display the button if metadata type settings are not loaded", () => {
      const props = defaultProps({ metadataTypeSettings: null });
      const page = new HomePagePage(props);
      expect(page.createButton).toBeNull();
    });

    it("should not display the button if resource types are not loaded", () => {
      const props = defaultProps({ resourceTypes: null });
      const page = new HomePagePage(props);
      expect(page.createButton).toBeNull();
    });

    it("should not display the button if metadata type settings default is v5 and only v4 resource types is available", () => {
      const metadataTypeSettingEntity = new MetadataTypesSettingsEntity(defaultMetadataTypesSettingsV50FreshDto());
      const resourceTypesCollection = new ResourceTypesCollection(resourceTypesV4CollectionDto());
      const props = defaultProps({
        metadataTypeSettings: metadataTypeSettingEntity,
        resourceTypes: resourceTypesCollection,
      });
      const page = new HomePagePage(props);
      expect(page.createButton).toBeNull();
    });

    it("should not display the button if metadata type settings default is v4 and only v5 resource types is available", () => {
      const resourceTypesCollection = new ResourceTypesCollection(resourceTypesV5CollectionDto());
      const props = defaultProps({ resourceTypes: resourceTypesCollection });
      const page = new HomePagePage(props);
      expect(page.createButton).toBeNull();
    });

    it("should not display the create button if the session is offline", () => {
      expect.assertions(1);
      const props = defaultProps({
        activeSession: new UserActiveSessionEntity(offlineUserActiveSessionDto()),
      });
      const page = new HomePagePage(props);
      expect(page.createButton).toBeNull();
    });
  });

  describe("As LU I can see the generated passwords waiting to be saved", () => {
    it("should display the unsaved passwords banner if password drafts exist", async () => {
      expect.assertions(1);
      const page = new HomePagePage(passwordDraftsProps());

      await waitForTrue(() => page.unsavedPasswordsBanner !== null);

      expect(page.unsavedPasswordsBanner.textContent).toStrictEqual("Review unsaved passwords - 1/20");
    });

    it("should open the unsaved passwords page when clicking on the banner", async () => {
      expect.assertions(1);
      const props = passwordDraftsProps();
      props.history = createMemoryHistory();
      const page = new HomePagePage(props);
      await waitForTrue(() => page.unsavedPasswordsBanner !== null);

      await page.clickOnUnsavedPasswordsBanner();

      expect(props.history.location.pathname).toStrictEqual("/webAccessibleResources/quickaccess/unsaved-passwords");
    });

    it("should not display the unsaved passwords banner if there is no password draft", async () => {
      expect.assertions(1);
      const props = passwordDraftsProps([]);
      const requestListener = props.context.port.requestListeners["passbolt.quickaccess.get-password-drafts"];
      const page = new HomePagePage(props);

      await waitForTrue(() => requestListener.mock.calls.length > 0);

      expect(page.unsavedPasswordsBanner).toBeNull();
    });

    it("should not display the unsaved passwords banner while searching", async () => {
      expect.assertions(1);
      const props = passwordDraftsProps(undefined, { search: "gitlab" });
      const requestListener = props.context.port.requestListeners["passbolt.quickaccess.get-password-drafts"];
      const page = new HomePagePage(props);

      await waitForTrue(() => requestListener.mock.calls.length > 0);

      expect(page.unsavedPasswordsBanner).toBeNull();
    });

    it("should not display the unsaved passwords banner if the password drafts cannot be retrieved", async () => {
      expect.assertions(2);
      const props = passwordDraftsProps();
      const error = new Error("Unable to retrieve the password drafts.");
      props.context.port.addRequestListener("passbolt.quickaccess.get-password-drafts", () => {
        throw error;
      });
      jest.spyOn(console, "error").mockImplementation(() => {});
      const page = new HomePagePage(props);

      await waitForTrue(() => console.error.mock.calls.length > 0);

      expect(console.error).toHaveBeenCalledWith(error);
      expect(page.unsavedPasswordsBanner).toBeNull();
    });
  });
});
