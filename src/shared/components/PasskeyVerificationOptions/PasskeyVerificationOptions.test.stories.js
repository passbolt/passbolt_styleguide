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
import React from "react";
import { defaultProps } from "./PasskeyVerificationOptions.test.data";
import PasskeyVerificationOptions from "./PasskeyVerificationOptions";
import { PASSKEY_VERIFICATION_NON_STRICT } from "../../constants/passkey.const";

export default {
  title: "Foundations/PasskeyVerificationOptions",
  component: PasskeyVerificationOptions,
};

const Template = (args) => <PasskeyVerificationOptions {...args} />;

export const Strict = {
  render: Template,
  args: defaultProps(),
};

export const NonStrict = {
  render: Template,
  args: defaultProps({ value: PASSKEY_VERIFICATION_NON_STRICT }),
};

export const Disabled = {
  render: Template,
  args: defaultProps({ disabled: true }),
};
