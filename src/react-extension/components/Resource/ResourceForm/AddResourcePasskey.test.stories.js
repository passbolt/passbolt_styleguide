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

import AddResourcePasskey from "./AddResourcePasskey";
import DialogWrapper from "../../Common/Dialog/DialogWrapper/DialogWrapper";

import { defaultProps, withoutPrfSupportProps } from "./AddResourcePasskey.test.data";

export default {
  title: "Components/Resource/AddResourcePasskey",
  component: AddResourcePasskey,
  decorators: [
    (Story, { args }) => (
      <div style={{ margin: "-1rem" }}>
        <DialogWrapper title="Edit a resource" className="edit-resource">
          <div className="left-sidebar">
            <div className="main-action-wrapper"></div>
            <div className="sidebar-content-sections"></div>
          </div>
          <div className="grid-and-footer">
            <div className="grid">
              <div className="resource-info">
                <div className="information"></div>
              </div>
              <div className="edit-workspace">
                <Story {...args} />
              </div>
            </div>
            <div className="submit-wrapper"></div>
          </div>
        </DialogWrapper>
      </div>
    ),
  ],
};

export const Default = {
  args: defaultProps(),
};

export const WithoutPrfSupport = {
  args: withoutPrfSupportProps(),
};
