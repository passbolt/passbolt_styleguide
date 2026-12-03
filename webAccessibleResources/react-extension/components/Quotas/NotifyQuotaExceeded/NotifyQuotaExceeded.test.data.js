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

import { defaultAdministratorAppContext, defaultUserAppContext } from "../../../contexts/ExtAppContext.test.data";
import { defaultNavigationContext } from "../../../contexts/NavigationContext.test.data";
import { QUOTA_OPERATIONS } from "../../../../shared/models/entity/quotas/QuotaCollection";

/**
 * Default props for a user.
 * @param {object} data Override the default props.
 * @returns {object}
 */
export const defaultProps = (data = {}) => ({
  context: defaultUserAppContext(),
  navigationContext: defaultNavigationContext(),
  operation: QUOTA_OPERATIONS.CREATE_RESOURCE,
  onClose: jest.fn(),
  ...data,
});

/**
 * Default props for an administrator.
 * @param {object} data Override the default props.
 * @returns {object}
 */
export const administratorProps = (data = {}) =>
  defaultProps({
    context: defaultAdministratorAppContext(),
    ...data,
  });
