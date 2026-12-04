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

import { displayExportResultFeedback } from "./exportResultFeedback";
import { defaultActionFeedbackContext } from "../../../contexts/ActionFeedbackContext.test.data";

describe("displayExportResultFeedback", () => {
  const translate = (text) => text;

  it("should tell the user the resources have been exported", async () => {
    expect.assertions(2);
    const actionFeedbackContext = defaultActionFeedbackContext({ displayWarning: jest.fn() });

    await displayExportResultFeedback(actionFeedbackContext, translate, { skippedPasskeysCount: 0 });

    expect(actionFeedbackContext.displaySuccess).toHaveBeenCalledWith("The passwords have been exported successfully");
    expect(actionFeedbackContext.displayWarning).not.toHaveBeenCalled();
  });

  it("should warn the user when passkeys were not exported", async () => {
    expect.assertions(2);
    const actionFeedbackContext = defaultActionFeedbackContext({ displayWarning: jest.fn() });
    const translateSpy = jest.fn(translate);

    await displayExportResultFeedback(actionFeedbackContext, translateSpy, { skippedPasskeysCount: 2 });

    expect(translateSpy).toHaveBeenCalledWith(
      "The passwords have been exported, {{count}} passkey was not exported: the export formats do not support passkeys.",
      { count: 2 },
    );
    expect(actionFeedbackContext.displaySuccess).not.toHaveBeenCalled();
  });
});
