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

import { defaultSecretState } from "./secretState.test.data";

/**
 * Default component props: a username and a passkey with PRF support, the page secret state idle.
 * @param {object} props Override the default props.
 * @returns {object}
 */
export function defaultProps(props = {}) {
  return {
    username: "ada@example.com",
    onCopyUsername: jest.fn(),
    passkey: { rp_id: "example.com", prf_support: true },
    ...defaultSecretState(),
    ...props,
  };
}

/**
 * Props with a passkey without PRF support.
 * @param {object} props Override the default props.
 * @returns {object}
 */
export function noPrfSupportProps(props = {}) {
  return defaultProps({ passkey: { rp_id: "example.com", prf_support: false }, ...props });
}

/**
 * Props with a right-to-left domain.
 * @param {object} props Override the default props.
 * @returns {object}
 */
export function rightToLeftDomainProps(props = {}) {
  return defaultProps({ passkey: { rp_id: "مثال.إختبار", prf_support: true }, ...props });
}
