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

import NotifyQuotaExceeded from "./NotifyQuotaExceeded";
import { QUOTA_OPERATIONS } from "../../../../shared/models/entity/quotas/QuotaCollection";
import { administratorProps, defaultProps } from "./NotifyQuotaExceeded.test.data";

export default {
  title: "Components/Quotas/NotifyQuotaExceeded",
  component: NotifyQuotaExceeded,
  argTypes: {
    operation: {
      control: "select",
      options: Object.values(QUOTA_OPERATIONS),
    },
  },
};

export const User = {
  args: defaultProps(),
};

export const Administrator = {
  args: administratorProps(),
};
