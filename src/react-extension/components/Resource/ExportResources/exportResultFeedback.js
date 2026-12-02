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

/**
 * Tell the user the resources have been exported. The export formats do not support passkeys: when some were left
 * out, the user is warned how many.
 * @param {object} actionFeedbackContext The action feedback context.
 * @param {function} translate The translation function.
 * @param {{skippedPasskeysCount: number}} [result] The export result.
 * @returns {Promise<void>}
 */
export async function displayExportResultFeedback(actionFeedbackContext, translate, result) {
  const skippedPasskeysCount = result?.skippedPasskeysCount;
  if (skippedPasskeysCount > 0) {
    await actionFeedbackContext.displayWarning(
      translate(
        "The passwords have been exported, {{count}} passkey was not exported: the export formats do not support passkeys.",
        { count: skippedPasskeysCount },
      ),
    );
  } else {
    await actionFeedbackContext.displaySuccess(translate("The passwords have been exported successfully"));
  }
}
