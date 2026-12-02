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
 * @since         4.10.0
 */
import ResourceTypesCollection from "../../../shared/models/entity/resourceType/resourceTypesCollection";
import { resourceTypesCollectionDto } from "../../../shared/models/entity/resourceType/resourceTypesCollection.test.data";
import MetadataTypesSettingsEntity from "../../../shared/models/entity/metadata/metadataTypesSettingsEntity";
import {
  defaultMetadataTypesSettingsV4Dto,
  defaultMetadataTypesSettingsV6Dto,
} from "../../../shared/models/entity/metadata/metadataTypesSettingsEntity.test.data";
import { defaultPasswordPoliciesContext } from "../../../shared/context/PasswordPoliciesContext/PasswordPoliciesContext.test.data";
import { defaultAppContext } from "../../../react-extension/contexts/ExtAppContext.test.data";
import { defaultMetadataKeysDtos } from "../../../shared/models/entity/metadata/metadataKeysCollection.test.data";
import { defaultUserDto } from "../../../shared/models/entity/user/userEntity.test.data";
import MetadataKeysSettingsEntity from "../../../shared/models/entity/metadata/metadataKeysSettingsEntity";
import { defaultMetadataKeysSettingsDto } from "../../../shared/models/entity/metadata/metadataKeysSettingsEntity.test.data";
import UserActiveSessionEntity from "../../../shared/models/entity/session/userActiveSessionEntity";
import {
  defaultUserActiveSessionDto,
  offlineUserActiveSessionDto,
} from "../../../shared/models/entity/session/userActiveSessionEntity.test.data";
import { resourcePasskeyDto } from "../../../shared/models/entity/resource/resourceEntity.test.data";
import { defaultResourceMetadataDto } from "../../../shared/models/entity/resource/metadata/resourceMetadataEntity.test.data";
import { defaultIconDto } from "../../../shared/models/entity/resource/metadata/iconEntity.test.data";
import { TEST_RESOURCE_TYPE_V5_PASSKEY } from "../../../shared/models/entity/resourceType/resourceTypeEntity.test.data";

/**
 * The passkey resources the conditional passkey request of the page offers. The second one has a custom icon
 * background color.
 * @returns {Array<object>}
 */
export const suggestedPasskeysDto = () => [
  resourcePasskeyDto({
    id: "8e3874ae-4b40-590b-968a-418f704b9d9a",
    metadata: defaultResourceMetadataDto({
      resource_type_id: TEST_RESOURCE_TYPE_V5_PASSKEY,
      name: "GitHub",
      username: "ada",
    }),
  }),
  resourcePasskeyDto({
    id: "9a1c2f3e-7b6d-4e5a-8c9b-0d1e2f3a4b5c",
    metadata: defaultResourceMetadataDto({
      resource_type_id: TEST_RESOURCE_TYPE_V5_PASSKEY,
      name: "GitHub work",
      username: "ada-work",
      icon: defaultIconDto({ value: null }),
    }),
  }),
];

/**
 * Default component props.
 * @param {object} data Override the default props.
 * @returns {object}
 */
export function defaultProps(data = {}) {
  return {
    context: defaultAppContext(),
    resourceTypes: new ResourceTypesCollection(resourceTypesCollectionDto()),
    metadataTypeSettings: new MetadataTypesSettingsEntity(defaultMetadataTypesSettingsV4Dto()),
    metadataKeysSettings: new MetadataKeysSettingsEntity(defaultMetadataKeysSettingsDto()),
    passwordPoliciesContext: defaultPasswordPoliciesContext(),
    activeSession: new UserActiveSessionEntity(defaultUserActiveSessionDto()),
    ...data,
  };
}

/**
 * The id of the conditional passkey request of the page.
 * @type {string}
 */
export const TEST_PASSKEY_REQUEST_ID = "f3a9d1c4-62b8-4e0f-9b7a-2c5d8e1f4a30";

/**
 * The passkeys the conditional passkey request of the page offers, as the background gives them.
 * @returns {Array<object>}
 */
export const defaultSuggestedPasskeysDto = () => [
  { id: "8e3874ae-4b40-590b-968a-418f704b9d9a", name: "GitHub", username: "ada" },
  { id: "9a1c2f3e-7b6d-4e5a-8c9b-0d1e2f3a4b5c", name: "GitHub work", username: "ada-work" },
];

/**
 * Component props of a user signed-in with an offline session.
 * @param {object} data Override the default props.
 * @returns {object}
 */
export function offlineSessionProps(data = {}) {
  return defaultProps({
    activeSession: new UserActiveSessionEntity(offlineUserActiveSessionDto()),
    ...data,
  });
}

/**
 * Default component props with missing metadata key.
 * @param {Object} data
 * @returns props with missing metadata key
 */
export function defaultPropsWithMissingMetadataKey(data = {}) {
  const metadataKeys = defaultMetadataKeysDtos();
  const missingMetadataKeys = metadataKeys.map((metadata) => metadata.id);
  const metadataTypeSettings = new MetadataTypesSettingsEntity(defaultMetadataTypesSettingsV6Dto());
  const metadataKeysSettings = new MetadataKeysSettingsEntity(
    defaultMetadataKeysSettingsDto({ allow_usage_of_personal_keys: false }),
  );
  const context = defaultAppContext({
    loggedInUser: defaultUserDto({ missing_metadata_key_ids: missingMetadataKeys }),
  });
  return defaultProps({ context, metadataTypeSettings, metadataKeysSettings, ...data });
}
