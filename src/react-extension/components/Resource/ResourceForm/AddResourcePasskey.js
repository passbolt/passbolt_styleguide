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
 * @since         5.0.0
 */

import React, { Component } from "react";
import PropTypes from "prop-types";
import { Trans, withTranslation } from "react-i18next";
import { withAppContext } from "../../../../shared/context/AppContext/AppContext";

class AddResourcePasskey extends Component {
  /*
   * =============================================================
   *  Render view
   * =============================================================
   */
  render() {
    const prfSupportText = this.props.resource?.metadata?.passkey.prf_support
      ? this.props.t("Enabled")
      : this.props.t("Disabled");

    return (
      <>
        <div className="title">
          <h2>
            <Trans>Passkey</Trans>
          </h2>
        </div>
        <div className="content">
          <div className="passkey-fields">
            <div className="input text">
              <label htmlFor="resource-username">
                <Trans>Username</Trans>
              </label>
              <input
                id="resource-username"
                disabled={true}
                name="metadata.username"
                type="text"
                className="fluid"
                maxLength="255"
                autoComplete="off"
                placeholder={this.props.t("Username")}
                value={this.props.resource?.metadata?.username}
              />
            </div>

            <div className="input text">
              <label htmlFor="resource-domain">
                <Trans>Domain</Trans>
              </label>
              <input
                id="resource-domain"
                disabled={true}
                name="metadata.rp_id"
                type="text"
                className="fluid"
                maxLength="255"
                autoComplete="off"
                placeholder={this.props.t("Domain")}
                value={this.props.resource?.metadata?.passkey.rp_id}
              />
            </div>

            <div className="input text">
              <label htmlFor="resource-prf-support">
                <Trans>PRF support</Trans>
              </label>
              <input
                id="resource-prf-support"
                disabled={true}
                name="metadata.prf_support"
                type="text"
                className="fluid"
                maxLength="255"
                autoComplete="off"
                value={prfSupportText}
              />
            </div>
          </div>
        </div>
      </>
    );
  }
}

AddResourcePasskey.propTypes = {
  context: PropTypes.any, // The app context
  resource: PropTypes.object, // The resource to edit or create
  t: PropTypes.func, // The translation function
};

export default withAppContext(withTranslation("common")(AddResourcePasskey));
