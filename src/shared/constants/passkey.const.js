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

/** Unpadded base64url whose length decodes, as in the v5-passkey resource type definition (RE2 compatible) */
export const PASSKEY_BASE64URL_PATTERN = "^(?:[\\w-]{4})*(?:[\\w-]{2,3})?$";
export const PASSKEY_BASE64URL_REGEXP = new RegExp(PASSKEY_BASE64URL_PATTERN);
/**
 * Relying party id of a passkey: a lowercase domain name, labels of 1 to 63 characters from a-z, 0-9, "-" and "_",
 * without a hyphen at either end; "_" is allowed except in the last label, which starts with a letter (excludes IP
 * addresses). Same pattern as the API resource type definition (RE2 compatible).
 */
export const PASSKEY_RP_ID_HOST_PATTERN =
  "(?:[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?\\.)*[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?";
export const PASSKEY_RP_ID_MAX_LENGTH = 253;
export const PASSKEY_RP_ID_REGEXP = new RegExp(`^${PASSKEY_RP_ID_HOST_PATTERN}$`);
/** WebAuthn credential ids: at least 16 random bytes, at most 1023 bytes, in unpadded base64url */
export const PASSKEY_CREDENTIAL_ID_MIN_LENGTH = 22;
export const PASSKEY_CREDENTIAL_ID_MAX_LENGTH = 1364;
/** WebAuthn user handles (user.id): 1 to 64 bytes, in unpadded base64url */
export const PASSKEY_USER_HANDLE_MIN_LENGTH = 2;
export const PASSKEY_USER_HANDLE_MAX_LENGTH = 86;
/** PKCS#8 DER of an ECDSA P-256 key, with or without its public key, in unpadded base64url */
export const PASSKEY_PRIVATE_KEY_MIN_LENGTH = 90;
export const PASSKEY_PRIVATE_KEY_MAX_LENGTH = 256;
/** COSE algorithm of the passkey key pair: ES256 */
export const PASSKEY_ES256_ALGORITHM = -7;
/** Algorithm of the PRF secrets */
export const PASSKEY_HMAC_ALGORITHM = "hmac-sha256";
/** Organisation policy letting each user choose how passkey requests requiring user verification are verified */
export const PASSKEY_USER_VERIFICATION_POLICY_USER_CHOICE = "user_choice";
/** Passkey verification preferences: a prompt every time, or the unlocked session counts */
export const PASSKEY_VERIFICATION_STRICT = "strict";
export const PASSKEY_VERIFICATION_NON_STRICT = "non_strict";
/** Purposes of the passkey passphrase prompt */
export const PASSKEY_PROMPT_PURPOSE_VERIFY = "verify";
export const PASSKEY_PROMPT_PURPOSE_VERIFY_ORGANISATION = "verify-organisation";
export const PASSKEY_PROMPT_PURPOSE_UNLOCK = "unlock";
/** WebAuthn ceremonies */
export const PASSKEY_CEREMONY_CREATE = "create";
export const PASSKEY_CEREMONY_GET = "get";
