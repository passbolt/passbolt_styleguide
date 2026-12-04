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

import ResourceFormEntity from "../../../../shared/models/entity/resource/resourceFormEntity";
import { defaultResourceFormDto } from "../../../../shared/models/entity/resource/resourceFormEntity.test.data";
import { resourcePasskeyDto } from "../../../../shared/models/entity/resource/resourceEntity.test.data";
import ResourceTypesCollection from "../../../../shared/models/entity/resourceType/resourceTypesCollection";
import { resourceTypesCollectionDto } from "../../../../shared/models/entity/resourceType/resourceTypesCollection.test.data";
import { TEST_RESOURCE_TYPE_V5_PASSKEY } from "../../../../shared/models/entity/resourceType/resourceTypeEntity.test.data";
import { defaultSecretDataV5PasskeyDto } from "../../../../shared/models/entity/secretData/secretDataV5PasskeyEntity.test.data";
import { defaultPasskeyMetadataDto } from "../../../../shared/models/entity/passkey/passkeyMetadataEntity.test.data";

/**
 * Build a passkey resource form DTO.
 * @param {object} metadata The metadata to override the passkey metadata with.
 * @returns {object}
 */
function passkeyResourceFormDto(metadata = {}) {
  const resourceTypesCollection = new ResourceTypesCollection(resourceTypesCollectionDto());
  const resourceFormEntity = new ResourceFormEntity(
    defaultResourceFormDto({
      resource_type_id: TEST_RESOURCE_TYPE_V5_PASSKEY,
      metadata: { ...resourcePasskeyDto().metadata, ...metadata },
      secret: defaultSecretDataV5PasskeyDto(),
    }),
    { resourceTypes: resourceTypesCollection },
  );
  return resourceFormEntity.toDto();
}

/**
 * Default props
 * @param {object} data The props to override.
 * @returns {{resource: object}}
 */
export function defaultProps(data = {}) {
  const defaultData = {
    resource: passkeyResourceFormDto(),
  };
  return Object.assign(defaultData, data);
}

/**
 * Props with a passkey not supporting PRF
 * @param {object} data The props to override.
 * @returns {{resource: object}}
 */
export function withoutPrfSupportProps(data = {}) {
  const resource = passkeyResourceFormDto({ passkey: defaultPasskeyMetadataDto({ prf_support: false }) });
  return defaultProps({ resource, ...data });
}
