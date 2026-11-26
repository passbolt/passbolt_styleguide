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
 * @since         5.18.0
 */

import React from "react";
import PropTypes from "prop-types";
import { Trans, withTranslation } from "react-i18next";
import { withResourceWorkspace } from "../../../contexts/ResourceWorkspaceContext";
import { withClipboard } from "../../../contexts/Clipboard/ManagedClipboardServiceProvider";
import { isRpIdOfUrl } from "../../../../shared/utils/passkeyRpIdUtils";
import CaretDownSVG from "../../../../img/svg/caret_down.svg";
import CaretRightSVG from "../../../../img/svg/caret_right.svg";
import sanitizeUrl, { urlProtocols } from "../../../lib/Sanitize/sanitizeUrl";
import DisplayResourceUrisBadge from "../../Resource/DisplayResourceUrisBadge/DisplayResourceUrisBadge";

/**
 * Passkey section of the resource details: the website and account the passkey signs in to. The secret (private key)
 * is never requested.
 */
class DisplayResourceDetailsPasskey extends React.Component {
  /**
   * Constructor
   * @param {Object} props
   */
  constructor(props) {
    super(props);
    this.state = { open: true };
    this.bindCallbacks();
  }

  bindCallbacks() {
    this.handleTitleClick = this.handleTitleClick.bind(this);
    this.handleUsernameClick = this.handleUsernameClick.bind(this);
    this.handleWebsiteClick = this.handleWebsiteClick.bind(this);
    this.handleGoToResourceUriClick = this.handleGoToResourceUriClick.bind(this);
  }

  /**
   * Get the currently selected resource from workspace context
   * @returns {object} resource dto
   */
  get resource() {
    return this.props.resourceWorkspaceContext.details.resource;
  }

  /**
   * The relying party id the passkey is bound to, null if the metadata uris do not name one.
   * This is not the same a URI, the rpId is required to define by which domain the key could be used.
   * The passkey could be used on a website `example.com` with a rpId `login.example.com`
   * @returns {string|null}
   */
  get rpId() {
    return this.resource.metadata?.passkey.rp_id;
  }

  /**
   * Get the main uri. The URI is not the same as the rp_id even though they can look alike.
   * This is used to define a URI on where to open a tab in order to use the resource.
   * The URL the user is redirected could be `example.com` while the rpId is for `login.example.com`
   * @return {string}
   */
  get mainUri() {
    return this.resource.metadata.uris?.[0] ?? null;
  }

  /**
   * the resource safe uri
   * @return {string}
   */
  get safeUri() {
    const mainUri = this.mainUri;
    const isSaneUrl = sanitizeUrl(mainUri, {
      whiteListedProtocols: [urlProtocols.HTTPS],
      defaultProtocol: "",
    });

    return isSaneUrl && isRpIdOfUrl(this.rpId, mainUri);
  }

  /**
   * Get the additional uris
   * @return {Array<string>}
   */
  get additionalUris() {
    return this.resource.metadata.uris?.slice(1);
  }

  /**
   * Handle accordion title click.
   */
  handleTitleClick() {
    this.setState({ open: !this.state.open });
  }

  /**
   * Handle the username copy to clipboard on click.
   * @returns {Promise<void>}
   */
  async handleUsernameClick() {
    await this.props.clipboardContext.copy(
      this.resource.metadata.username,
      this.translate("The username has been copied to clipboard."),
    );
  }

  /**
   * Handle the website click.
   */
  async handleWebsiteClick() {
    await this.props.clipboardContext.copy(this.rpId, this.translate("The domain has been copied to clipboard."));
  }

  /**
   * Whenever the user wants to follow a resource uri.
   */
  handleGoToResourceUriClick() {
    this.props.resourceWorkspaceContext.onGoToResourceUriRequested(this.mainUri);
  }

  /**
   * Get the translate function
   * @returns {function(...*=)}
   */
  get translate() {
    return this.props.t;
  }

  /**
   * Render the component
   * @returns {JSX}
   */
  render() {
    const rpId = this.rpId;
    const hasPrfSupport = Boolean(this.resource.metadata.passkey.prf_support);
    const additionalUris = this.additionalUris;

    return (
      <div className="detailed-passkey accordion sidebar-section">
        <div className="accordion-header">
          <h4>
            <button className="no-border" type="button" onClick={this.handleTitleClick}>
              <span className="accordion-title">
                <Trans>Passkey</Trans>
              </span>
              {this.state.open && <CaretDownSVG />}
              {!this.state.open && <CaretRightSVG />}
            </button>
          </h4>
        </div>
        {this.state.open && (
          <div className="accordion-content">
            <div className="information-label">
              <span className="username label">
                <Trans>Username</Trans>
              </span>
              <span className="domain label">
                <Trans>Domain</Trans>
              </span>
              <span className="uri label">
                <Trans>URI</Trans>
              </span>
              <span className="prf-support label">
                <Trans>PRF support</Trans>
              </span>
            </div>
            <div className="information-value">
              <span className="username value">
                <button type="button" className="no-border" onClick={this.handleUsernameClick}>
                  <span>{this.resource.metadata.username}</span>
                </button>
              </span>
              <span className="domain value">
                <button type="button" className="link no-border" onClick={this.handleWebsiteClick}>
                  <span>{rpId}</span>
                </button>
              </span>
              <span className="uri value">
                {this.safeUri ? (
                  <button type="button" className="link no-border" onClick={this.handleGoToResourceUriClick}>
                    <span>{this.mainUri}</span>
                  </button>
                ) : (
                  <span>{this.mainUri}</span>
                )}
                {additionalUris?.length > 0 && <DisplayResourceUrisBadge additionalUris={additionalUris} />}
              </span>
              <span className="prf-support value">
                {hasPrfSupport ? <Trans>Enabled</Trans> : <Trans>Disabled</Trans>}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }
}

DisplayResourceDetailsPasskey.propTypes = {
  resourceWorkspaceContext: PropTypes.object,
  clipboardContext: PropTypes.object, // the clipboard service provider
  t: PropTypes.func, // The translation function
};

export default withClipboard(withResourceWorkspace(withTranslation("common")(DisplayResourceDetailsPasskey)));
