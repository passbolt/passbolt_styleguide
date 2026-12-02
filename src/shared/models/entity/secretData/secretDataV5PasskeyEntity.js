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
import SecretDataEntity, { SECRET_DATA_OBJECT_TYPE } from "./secretDataEntity";
import { RESOURCE_TYPE_V5_PASSKEY_SLUG } from "../resourceType/resourceTypeSchemasDefinition";
import PasskeySecretEntity from "../passkey/passkeySecretEntity";
import assertString from "validator/es/lib/util/assertString";
import EntityValidationError from "../abstract/entityValidationError";

const PASSKEY_USERNAME_MAX_LENGTH = 255;

class SecretDataV5PasskeyEntity extends SecretDataEntity {
  /**
   * Get the secret data v5 passkey schema
   * @returns {object}
   */
  static getSchema() {
    return {
      type: "object",
      required: ["object_type", "resource_type_slug", "username", "passkey"],
      properties: {
        ...SecretDataEntity.getSchema().properties,
        // The type the secret was written for, whatever resource type the server labels it with.
        resource_type_slug: {
          type: "string",
          enum: [RESOURCE_TYPE_V5_PASSKEY_SLUG],
        },
        // WebAuthn user.name, equal to the metadata username.
        username: {
          type: "string",
          maxLength: PASSKEY_USERNAME_MAX_LENGTH,
        },
        passkey: PasskeySecretEntity.getSchema(),
      },
    };
  }

  /**
   * @inheritDoc
   */
  static get associations() {
    return {
      passkey: PasskeySecretEntity,
    };
  }

  /**
   * @inheritDoc
   * The schema object type lets null through.
   * @throws {EntityValidationError} If the passkey is null.
   */
  validateBuildRules() {
    if (this._props.passkey === null) {
      const error = new EntityValidationError();
      error.addError("passkey", "type", "The passkey is not a valid object.");
      throw error;
    }
  }

  /**
   * Return the default secret data v5 passkey. A passkey is only created by a registration, which sets every property.
   * @param {object} data the data to override the default with
   * @param {object} [options] Options.
   * @returns {SecretDataV5PasskeyEntity}
   */
  static createFromDefault(data = {}, options) {
    const defaultData = {
      object_type: SECRET_DATA_OBJECT_TYPE,
      resource_type_slug: RESOURCE_TYPE_V5_PASSKEY_SLUG,
    };

    return new SecretDataV5PasskeyEntity({ ...defaultData, ...data }, options);
  }

  /**
   * Return the default secret property.
   * @param {string} propName the property
   * @returns {undefined} A passkey has no default secret property.
   */
  static getDefaultProp(propName) {
    assertString(propName);
    return;
  }

  /**
   * Are secret different
   * @param {object} secretDto
   * @returns {boolean}
   */
  areSecretsDifferent(secretDto) {
    const passkey = this._passkey?.toDto();
    const otherPasskey = secretDto?.passkey;
    const { hmac_credentials: hmacCredentialsSchema, ...passkeyProperties } =
      PasskeySecretEntity.getSchema().properties;
    return (
      this._props.username !== secretDto?.username ||
      Object.keys(passkeyProperties).some((prop) => passkey?.[prop] !== otherPasskey?.[prop]) ||
      Object.keys(hmacCredentialsSchema.properties).some(
        (prop) => passkey?.hmac_credentials?.[prop] !== otherPasskey?.hmac_credentials?.[prop],
      )
    );
  }

  /**
   * @inheritDoc
   */
  toDto() {
    const result = { ...this._props };
    if (this._passkey) {
      result.passkey = this._passkey.toDto();
    }
    return result;
  }

  /*
   * ==================================================
   * Dynamic properties getters
   * ==================================================
   */

  /**
   * Get the username
   * @returns {string}
   */
  get username() {
    return this._props.username;
  }

  /**
   * Get the passkey properties
   * @returns {PasskeySecretEntity|null}
   */
  get passkey() {
    return this._passkey ?? null;
  }

  /**
   * Get the relying party id
   * @returns {string|null}
   */
  get rpId() {
    return this._passkey?.rpId ?? null;
  }

  /**
   * Get the credential id
   * @returns {string|null} base64url
   */
  get credentialId() {
    return this._passkey?.credentialId ?? null;
  }

  /**
   * Get the user display name
   * @returns {string|null}
   */
  get userDisplayName() {
    return this._passkey?.userDisplayName ?? null;
  }

  /**
   * Get the COSE algorithm identifier
   * @returns {number|null}
   */
  get algorithm() {
    return this._passkey?.algorithm ?? null;
  }

  /**
   * Get the private key
   * @returns {string|null} base64url PKCS#8
   */
  get privateKey() {
    return this._passkey?.privateKey ?? null;
  }

  /**
   * Get the PRF secrets
   * @returns {PasskeyHmacCredentialsEntity|null}
   */
  get hmacCredentials() {
    return this._passkey?.hmacCredentials ?? null;
  }
}

export default SecretDataV5PasskeyEntity;
