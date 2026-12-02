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
 * @since         4.3.0
 */

import { v4 as uuidv4 } from "uuid";
import { ICON_TYPE_KEEPASS_ICON_SET, ICON_TYPE_PASSBOLT_ICON_SET } from "../resource/metadata/IconEntity";
import { RESOURCE_TYPE_V5_PASSKEY_SLUG } from "./resourceTypeSchemasDefinition";
export const TEST_RESOURCE_TYPE_PASSWORD_STRING = uuidv4();
export const TEST_RESOURCE_TYPE_PASSWORD_AND_DESCRIPTION = uuidv4();
export const TEST_RESOURCE_TYPE_PASSWORD_DESCRIPTION_TOTP = uuidv4();
export const TEST_RESOURCE_TYPE_TOTP = uuidv4();
export const TEST_RESOURCE_TYPE_V5_DEFAULT = uuidv4();
export const TEST_RESOURCE_TYPE_V5_PASSWORD_STRING = uuidv4();
export const TEST_RESOURCE_TYPE_V5_DEFAULT_TOTP = uuidv4();
export const TEST_RESOURCE_TYPE_V5_TOTP = uuidv4();
export const TEST_RESOURCE_TYPE_V5_CUSTOM_FIELDS = uuidv4();
export const TEST_RESOURCE_TYPE_V5_STANDALONE_NOTE = uuidv4();
export const TEST_RESOURCE_TYPE_V5_STANDALONE_PIN_CODE = uuidv4();
export const TEST_RESOURCE_TYPE_V5_PASSKEY = uuidv4();

/**
 * Resource with string password resource type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypePasswordStringDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_PASSWORD_STRING,
  name: "Simple password",
  slug: "password-string",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        username: {
          type: "string",
          maxLength: 255,
          nullable: true,
        },
        uri: {
          type: "string",
          maxLength: 1024,
          nullable: true,
        },
        description: {
          type: "string",
          maxLength: 10000,
          nullable: true,
        },
      },
    },
    secret: {
      type: "string",
      maxLength: 4096,
    },
  },
  ...data,
});

/**
 * Resource with encrypted description resource type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypePasswordAndDescriptionDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_PASSWORD_AND_DESCRIPTION,
  name: "Password with description",
  slug: "password-and-description",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        username: {
          type: "string",
          maxLength: 255,
          nullable: true,
        },
        uri: {
          type: "string",
          maxLength: 1024,
          nullable: true,
        },
      },
    },
    secret: {
      type: "object",
      required: ["password"],
      properties: {
        password: {
          type: "string",
          maxLength: 4096,
        },
        description: {
          type: "string",
          maxLength: 10000,
          nullable: true,
        },
      },
    },
  },
  ...data,
});

/**
 * Resource with encrypted description and TOTP resource type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypePasswordDescriptionTotpDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_PASSWORD_DESCRIPTION_TOTP,
  name: "Password, Description and TOTP",
  slug: "password-description-totp",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        username: {
          type: "string",
          maxLength: 255,
          nullable: true,
        },
        uri: {
          type: "string",
          maxLength: 1024,
          nullable: true,
        },
      },
    },
    secret: {
      type: "object",
      required: ["password", "totp"],
      properties: {
        password: {
          type: "string",
          maxLength: 4096,
        },
        description: {
          type: "string",
          maxLength: 10000,
          nullable: true,
        },
        totp: {
          type: "object",
          required: ["secret_key", "digits", "algorithm"],
          properties: {
            algorithm: {
              type: "string",
              minLength: 4,
              maxLength: 6,
            },
            secret_key: {
              type: "string",
              maxLength: 1024,
            },
            digits: {
              type: "number",
              minimum: 6,
              maximum: 8,
            },
            period: {
              type: "number",
            },
          },
        },
      },
    },
  },
  ...data,
});

/**
 * Resource TOTP resource type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypeTotpDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_TOTP,
  name: "Standalone TOTP",
  slug: "totp",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        uri: {
          type: "string",
          maxLength: 1024,
          nullable: true,
        },
      },
    },
    secret: {
      type: "object",
      required: ["totp"],
      properties: {
        totp: {
          type: "object",
          required: ["secret_key", "digits", "algorithm"],
          properties: {
            algorithm: {
              type: "string",
              minLength: 4,
              maxLength: 6,
            },
            secret_key: {
              type: "string",
              maxLength: 1024,
            },
            digits: {
              type: "number",
              minimum: 6,
              maximum: 8,
            },
            period: {
              type: "number",
            },
          },
        },
      },
    },
  },
  ...data,
});

/**
 * Resource type with secret definition DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypeWithoutSecretDefinitionDto = (data = {}) => ({
  id: uuidv4(),
  name: "Empty definition resource type",
  slug: "password-string",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        uri: {
          type: "string",
          maxLength: 1024,
          nullable: true,
        },
      },
    },
  },
  ...data,
});

/**
 * Resource V5 default type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypeV5DefaultDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_V5_DEFAULT,
  name: "V5 Default",
  slug: "v5-default",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        username: {
          type: "string",
          maxLength: 255,
          nullable: true,
        },
        uris: {
          type: "array",
          items: {
            type: "string",
            maxLength: 1024,
            nullable: true,
          },
          maxItems: 32,
        },
        description: {
          type: "string",
          maxLength: 10000,
          nullable: true,
        },
        icon: {
          type: "object",
          required: [],
          properties: {
            type: {
              type: "string",
              enum: [ICON_TYPE_KEEPASS_ICON_SET, ICON_TYPE_PASSBOLT_ICON_SET],
            },
            value: {
              type: "number",
              minimum: 0,
              nullable: true,
            },
            background_color: {
              type: "string",
              nullable: true,
            },
          },
        },
        custom_fields: {
          type: "array",
          maxItems: 128,
          items: {
            type: "object",
            required: ["id", "type"],
            properties: {
              id: {
                type: "string",
                format: "uuid",
              },
              type: {
                type: "string",
                enum: ["text", "password", "boolean", "number", "uri"],
              },
              metadata_key: {
                type: "string",
                maxLength: 255,
                nullable: true,
              },
              metadata_value: {
                anyOf: [{ type: "string", maxLength: 20000 }, { type: "number" }, { type: "boolean" }],
                nullable: true,
              },
            },
          },
        },
      },
    },
    secret: {
      type: "object",
      required: ["password"],
      properties: {
        object_type: {
          type: "string",
          enum: ["PASSBOLT_SECRET_DATA"],
        },
        password: {
          type: "string",
          maxLength: 4096,
          nullable: true,
        },
        description: {
          type: "string",
          maxLength: 50000,
          nullable: true,
        },
        custom_fields: {
          type: "array",
          maxItems: 128,
          items: {
            type: "object",
            required: ["id", "type"],
            properties: {
              id: {
                type: "string",
                format: "uuid",
              },
              type: {
                type: "string",
                enum: ["text", "password", "boolean", "number", "uri"],
              },
              secret_key: {
                type: "string",
                maxLength: 255,
                nullable: true,
              },
              secret_value: {
                anyOf: [{ type: "string", maxLength: 20000 }, { type: "number" }, { type: "boolean" }],
                nullable: true,
              },
            },
          },
        },
      },
    },
  },
  ...data,
});

/**
 * Resource V5 password string type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypeV5PasswordStringDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_V5_PASSWORD_STRING,
  name: "V5 Password",
  slug: "v5-password-string",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        username: {
          type: "string",
          maxLength: 255,
          nullable: true,
        },
        uris: {
          type: "array",
          items: {
            type: "string",
            maxLength: 1024,
            nullable: true,
          },
          maxItems: 32,
        },
        description: {
          type: "string",
          maxLength: 10000,
          nullable: true,
        },
        icon: {
          type: "object",
          required: [],
          properties: {
            type: {
              type: "string",
              enum: [ICON_TYPE_KEEPASS_ICON_SET, ICON_TYPE_PASSBOLT_ICON_SET],
            },
            value: {
              type: "number",
              minimum: 0,
              nullable: true,
            },
            background_color: {
              type: "string",
              nullable: true,
            },
          },
        },
      },
    },
    secret: {
      type: "string",
      maxLength: 4096,
    },
  },
  ...data,
});

/**
 * Resource V5 default with totp type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypeV5DefaultTotpDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_V5_DEFAULT_TOTP,
  name: "V5 Default with TOTP",
  slug: "v5-default-with-totp",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        username: {
          type: "string",
          maxLength: 255,
          nullable: true,
        },
        uris: {
          type: "array",
          items: {
            type: "string",
            maxLength: 1024,
            nullable: true,
          },
          maxItems: 32,
        },
        description: {
          type: "string",
          maxLength: 10000,
          nullable: true,
        },
        icon: {
          type: "object",
          required: [],
          properties: {
            type: {
              type: "string",
              enum: [ICON_TYPE_KEEPASS_ICON_SET, ICON_TYPE_PASSBOLT_ICON_SET],
            },
            value: {
              type: "number",
              minimum: 0,
              nullable: true,
            },
            background_color: {
              type: "string",
              nullable: true,
            },
          },
        },
        custom_fields: {
          type: "array",
          maxItems: 128,
          items: {
            type: "object",
            required: ["id", "type"],
            properties: {
              id: {
                type: "string",
                format: "uuid",
              },
              type: {
                type: "string",
                enum: ["text", "password", "boolean", "number", "uri"],
              },
              metadata_key: {
                type: "string",
                maxLength: 255,
                nullable: true,
              },
              metadata_value: {
                anyOf: [{ type: "string", maxLength: 20000 }, { type: "number" }, { type: "boolean" }],
                nullable: true,
              },
            },
          },
        },
      },
    },
    secret: {
      type: "object",
      required: ["password", "totp"],
      properties: {
        object_type: {
          type: "string",
          enum: ["PASSBOLT_SECRET_DATA"],
        },
        password: {
          type: "string",
          maxLength: 4096,
          nullable: true,
        },
        description: {
          type: "string",
          maxLength: 50000,
          nullable: true,
        },
        totp: {
          type: "object",
          required: ["secret_key", "digits", "algorithm"],
          properties: {
            algorithm: {
              type: "string",
              minLength: 4,
              maxLength: 6,
            },
            secret_key: {
              type: "string",
              maxLength: 1024,
            },
            digits: {
              type: "number",
              minimum: 6,
              maximum: 8,
            },
            period: {
              type: "number",
            },
          },
        },
        custom_fields: {
          type: "array",
          maxItems: 128,
          items: {
            type: "object",
            required: ["id", "type"],
            properties: {
              id: {
                type: "string",
                format: "uuid",
              },
              type: {
                type: "string",
                enum: ["text", "password", "boolean", "number", "uri"],
              },
              secret_key: {
                type: "string",
                maxLength: 255,
                nullable: true,
              },
              secret_value: {
                anyOf: [{ type: "string", maxLength: 20000 }, { type: "number" }, { type: "boolean" }],
                nullable: true,
              },
            },
          },
        },
      },
    },
  },
  ...data,
});

/**
 * Resource V5 TOTP resource type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypeV5TotpDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_V5_TOTP,
  name: "V5 Standalone TOTP",
  slug: "v5-totp-standalone",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        uris: {
          type: "array",
          items: {
            type: "string",
            maxLength: 1024,
            nullable: true,
          },
          maxItems: 32,
        },
        description: {
          type: "string",
          maxLength: 10000,
          nullable: true,
        },
        icon: {
          type: "object",
          required: [],
          properties: {
            type: {
              type: "string",
              enum: [ICON_TYPE_KEEPASS_ICON_SET, ICON_TYPE_PASSBOLT_ICON_SET],
            },
            value: {
              type: "number",
              minimum: 0,
              nullable: true,
            },
            background_color: {
              type: "string",
              nullable: true,
            },
          },
        },
      },
    },
    secret: {
      type: "object",
      required: ["totp"],
      properties: {
        object_type: {
          type: "string",
          enum: ["PASSBOLT_SECRET_DATA"],
        },
        totp: {
          type: "object",
          required: ["secret_key", "digits", "algorithm"],
          properties: {
            algorithm: {
              type: "string",
              minLength: 4,
              maxLength: 6,
            },
            secret_key: {
              type: "string",
              maxLength: 1024,
            },
            digits: {
              type: "number",
              minimum: 6,
              maximum: 8,
            },
            period: {
              type: "number",
            },
          },
        },
      },
    },
  },
  ...data,
});

/**
 * Resource V5 Custom fields resource type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypeV5CustomFieldsDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_V5_CUSTOM_FIELDS,
  name: "Standalone custom fields",
  slug: "v5-custom-fields",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        username: {
          type: "string",
          maxLength: 255,
          nullable: true,
        },
        uris: {
          type: "array",
          items: {
            type: "string",
            maxLength: 1024,
            nullable: true,
          },
          maxItems: 32,
        },
        description: {
          type: "string",
          maxLength: 10000,
          nullable: true,
        },
        icon: {
          type: "object",
          required: [],
          properties: {
            type: {
              type: "string",
              enum: [ICON_TYPE_KEEPASS_ICON_SET, ICON_TYPE_PASSBOLT_ICON_SET],
            },
            value: {
              type: "number",
              minimum: 0,
              nullable: true,
            },
            background_color: {
              type: "string",
              nullable: true,
            },
          },
        },
        custom_fields: {
          type: "array",
          maxItems: 128,
          items: {
            type: "object",
            required: ["id", "type"],
            properties: {
              id: {
                type: "string",
                format: "uuid",
              },
              type: {
                type: "string",
                enum: ["text", "password", "boolean", "number", "uri"],
              },
              metadata_key: {
                type: "string",
                maxLength: 255,
                nullable: true,
              },
              metadata_value: {
                anyOf: [{ type: "string", maxLength: 20000 }, { type: "number" }, { type: "boolean" }],
                nullable: true,
              },
            },
          },
        },
      },
    },
    secret: {
      type: "object",
      required: ["custom_fields", "object_type"],
      properties: {
        object_type: {
          type: "string",
          enum: ["PASSBOLT_SECRET_DATA"],
        },
        custom_fields: {
          type: "array",
          maxItems: 128,
          items: {
            type: "object",
            required: ["id", "type"],
            properties: {
              id: {
                type: "string",
                format: "uuid",
              },
              type: {
                type: "string",
                enum: ["text", "password", "boolean", "number", "uri"],
              },
              secret_key: {
                type: "string",
                maxLength: 255,
                nullable: true,
              },
              secret_value: {
                anyOf: [{ type: "string", maxLength: 20000 }, { type: "number" }, { type: "boolean" }],
                nullable: true,
              },
            },
          },
        },
      },
    },
  },
  ...data,
});

/**
 * Resource V5 standalone note type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypeV5StandaloneNoteDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_V5_STANDALONE_NOTE,
  name: "V5 Standalone note",
  slug: "v5-note",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        uris: {
          type: "array",
          items: {
            type: "string",
            maxLength: 1024,
            nullable: true,
          },
          maxItems: 32,
        },
        description: {
          type: "string",
          maxLength: 10000,
          nullable: true,
        },
        icon: {
          type: "object",
          required: [],
          properties: {
            type: {
              type: "string",
              enum: [ICON_TYPE_KEEPASS_ICON_SET, ICON_TYPE_PASSBOLT_ICON_SET],
            },
            value: {
              type: "number",
              minimum: 0,
              nullable: true,
            },
            background_color: {
              type: "string",
              nullable: true,
            },
          },
        },
      },
    },
    secret: {
      type: "object",
      required: ["description", "object_type"],
      properties: {
        object_type: {
          type: "string",
          enum: ["PASSBOLT_SECRET_DATA"],
        },
        description: {
          type: "string",
          maxLength: 50000,
        },
      },
    },
  },
  ...data,
});

/**
 * Standalone pin code type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypeV5StandalonePinCodeDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_V5_STANDALONE_PIN_CODE,
  name: "V5 Standalone pin code",
  slug: "v5-pin-code",
  definition: {
    resource: {
      type: "object",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        description: {
          type: "string",
          maxLength: 10000,
          nullable: true,
        },
        icon: {
          type: "object",
          required: [],
          properties: {
            type: {
              type: "string",
              enum: [ICON_TYPE_KEEPASS_ICON_SET, ICON_TYPE_PASSBOLT_ICON_SET],
            },
            value: {
              type: "number",
              minimum: 0,
              nullable: true,
            },
            background_color: {
              type: "string",
              nullable: true,
            },
          },
        },
      },
    },
    secret: {
      type: "object",
      required: ["pin_code", "object_type"],
      properties: {
        object_type: {
          type: "string",
          enum: ["PASSBOLT_SECRET_DATA"],
        },
        pin_code: {
          type: "string",
          minLength: 4,
          maxLength: 12,
          pattern: "^\\d+$",
        },
        description: {
          type: "string",
          maxLength: 50000,
          nullable: true,
        },
      },
    },
  },
  ...data,
});

/**
 * Passkey type DTO.
 * @param {object} data The data to override
 * @returns {object}
 */
export const resourceTypeV5PasskeyDto = (data = {}) => ({
  id: TEST_RESOURCE_TYPE_V5_PASSKEY,
  name: "Passkey",
  slug: RESOURCE_TYPE_V5_PASSKEY_SLUG,
  definition: {
    resource: {
      type: "object",
      required: ["name", "username", "passkey"],
      properties: {
        name: {
          type: "string",
          maxLength: 255,
        },
        username: {
          type: "string",
          maxLength: 255,
        },
        passkey: {
          type: "object",
          required: ["rp_id", "credential_id", "user_handle", "prf_support"],
          properties: {
            rp_id: {
              type: "string",
              minLength: 1,
              maxLength: 253,
              pattern: "^(?:[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?\\.)*[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$",
            },
            credential_id: {
              type: "string",
              minLength: 22,
              maxLength: 1364,
              pattern: "^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$",
            },
            user_handle: {
              type: "string",
              minLength: 2,
              maxLength: 86,
              pattern: "^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$",
            },
            prf_support: {
              type: "boolean",
            },
          },
        },
        uris: {
          type: "array",
          items: {
            type: "string",
            maxLength: 1024,
            nullable: true,
          },
          maxItems: 32,
        },
        description: {
          type: "string",
          maxLength: 10000,
          nullable: true,
        },
        icon: {
          type: "object",
          required: [],
          properties: {
            type: {
              type: "string",
              enum: [ICON_TYPE_KEEPASS_ICON_SET, ICON_TYPE_PASSBOLT_ICON_SET],
            },
            value: {
              type: "number",
              minimum: 0,
              nullable: true,
            },
            background_color: {
              type: "string",
              nullable: true,
            },
          },
        },
      },
    },
    secret: {
      type: "object",
      required: ["object_type", "resource_type_slug", "username", "passkey"],
      properties: {
        object_type: {
          type: "string",
          enum: ["PASSBOLT_SECRET_DATA"],
        },
        resource_type_slug: {
          type: "string",
          enum: [RESOURCE_TYPE_V5_PASSKEY_SLUG],
        },
        username: {
          type: "string",
          maxLength: 255,
        },
        passkey: {
          type: "object",
          required: ["rp_id", "credential_id", "algorithm", "private_key"],
          properties: {
            rp_id: {
              type: "string",
              minLength: 1,
              maxLength: 253,
              pattern: "^(?:[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?\\.)*[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$",
            },
            credential_id: {
              type: "string",
              minLength: 22,
              maxLength: 1364,
              pattern: "^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$",
            },
            algorithm: {
              type: "integer",
              enum: [-7],
            },
            private_key: {
              type: "string",
              minLength: 90,
              maxLength: 256,
              pattern: "^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$",
            },
            user_display_name: {
              type: "string",
              maxLength: 255,
              nullable: true,
            },
            hmac_credentials: {
              type: "object",
              required: ["algorithm", "cred_with_uv", "cred_without_uv"],
              properties: {
                algorithm: {
                  type: "string",
                  enum: ["hmac-sha256"],
                },
                cred_with_uv: {
                  type: "string",
                  minLength: 43,
                  maxLength: 43,
                  pattern: "^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$",
                },
                cred_without_uv: {
                  type: "string",
                  minLength: 43,
                  maxLength: 43,
                  pattern: "^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$",
                },
              },
            },
          },
        },
      },
    },
  },
  ...data,
});
