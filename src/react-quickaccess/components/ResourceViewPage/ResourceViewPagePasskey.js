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
import PropTypes from "prop-types";
import { Trans } from "react-i18next";
import ResourceViewPageUsername from "./ResourceViewPageUsername";
import { COPY_STATUSES } from "./secretState";

/**
 * The passkey section of the resource view page: the username, domain and PRF support rows. A passkey secret never
 * leaves the extension, the section shows metadata only.
 */
class ResourceViewPagePasskey extends React.Component {
  /**
   * Render the component
   * @returns {JSX}
   */
  render() {
    const passkey = this.props.passkey;
    return (
      <>
        <ResourceViewPageUsername
          username={this.props.username}
          onCopy={this.props.onCopyUsername}
          copyingSecret={this.props.copyingSecret}
          copyStatus={this.props.copyStatus}
        />
        <li className="property">
          <div className="information">
            <span className="property-name">
              <Trans>Domain</Trans>
            </span>
            <span className="property-value passkey-domain">
              <bdi>{passkey.rp_id}</bdi>
            </span>
          </div>
        </li>
        <li className="property">
          <div className="information">
            <span className="property-name">
              <Trans>PRF support</Trans>
            </span>
            <span className="property-value passkey-prf-support">
              {passkey.prf_support ? <Trans>Enabled</Trans> : <Trans>Disabled</Trans>}
            </span>
          </div>
        </li>
      </>
    );
  }
}

ResourceViewPagePasskey.propTypes = {
  username: PropTypes.string, // The resource username, metadata in clear
  onCopyUsername: PropTypes.func.isRequired, // The username copy handler, receives the click event
  passkey: PropTypes.shape({
    rp_id: PropTypes.string,
    prf_support: PropTypes.bool,
  }).isRequired, // The passkey metadata
  copyingSecret: PropTypes.string, // The key of the row being copied, null when none
  copyStatus: PropTypes.oneOf(Object.values(COPY_STATUSES)), // The copy status of the row being copied, null when none
};

export default ResourceViewPagePasskey;
