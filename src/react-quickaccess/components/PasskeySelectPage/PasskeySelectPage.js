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
import { Trans, withTranslation } from "react-i18next";
import SpinnerSVG from "../../../img/svg/spinner.svg";
import CaretRightSVG from "../../../img/svg/caret_right.svg";
import { withAppContext } from "../../../shared/context/AppContext/AppContext";
import { withResourcesLocalStorage } from "../../contexts/ResourceLocalStorageContext";
import { withResourceTypesLocalStorage } from "../../../shared/context/ResourceTypesLocalStorageContext/ResourceTypesLocalStorageContext";
import ResourceTypesCollection from "../../../shared/models/entity/resourceType/resourceTypesCollection";
import ResourceIcon from "../../../shared/components/Icons/ResourceIcon";
import PasskeyServiceWorkerService from "../../../shared/services/serviceWorker/passkey/passkeyServiceWorkerService";

/**
 * Asks the user which passkey to sign in with on a site. Picking one is the user's consent; using another
 * authenticator or closing the window hands the request back to the browser.
 */
class PasskeySelectPage extends React.Component {
  constructor(props) {
    super(props);
    this.state = this.defaultState;
    this.passkeyServiceWorkerService = new PasskeyServiceWorkerService(props.context.port);
    this.bindCallbacks();
  }

  /**
   * Get the default state
   * @returns {object}
   */
  get defaultState() {
    return {
      request: null, // The site of the request and the passkeys the user can pick
      processingPasskeyId: null, // The passkey the site is being signed in with
      errorMessage: null,
    };
  }

  /**
   * Bind callbacks methods
   */
  bindCallbacks() {
    this.handleClose = this.handleClose.bind(this);
  }

  /**
   * Whenever the component is mounted
   */
  async componentDidMount() {
    // The page ended the request: a pick in this window could no longer answer it.
    this.props.context.port.on("passbolt.passkey.request-ended", this.handleClose);
    try {
      const request = await this.passkeyServiceWorkerService.getPendingRequest(this.props.context.bootstrapRequestId);
      this.setState({ request });
    } catch (error) {
      this.setState({ errorMessage: error.message });
    }
  }

  /**
   * Whenever the component will unmount
   */
  componentWillUnmount() {
    this.props.context.port.removeListener("passbolt.passkey.request-ended", this.handleClose);
  }

  /**
   * Sign in with the passkey the user picked.
   * @param {React.MouseEvent} event The click event.
   * @param {string} passkeyId The id of the passkey resource.
   * @returns {Promise<void>}
   */
  async handleSelect(event, passkeyId) {
    event.preventDefault();
    if (this.isProcessing || this.isEnded) {
      return;
    }
    this.setState({ processingPasskeyId: passkeyId });
    // The site is signed in while the window may lose the focus to it, which must not close it meanwhile.
    const currentWindowBlurState = this.props.context.shouldCloseAtWindowBlur;
    this.props.context.setWindowBlurBehaviour(false);
    try {
      await this.passkeyServiceWorkerService.authenticate(this.props.context.bootstrapRequestId, passkeyId);
      await this.props.context.closeWindow();
    } catch (error) {
      this.props.context.setWindowBlurBehaviour(currentWindowBlurState);
      this.handleSelectError(error);
    }
  }

  /**
   * Show why the site could not be signed in. The request still waits: the user may pick a passkey again or leave the
   * request to the browser. When the user cancelled the passphrase prompt, there is nothing to show.
   * @param {Error} error The error.
   */
  handleSelectError(error) {
    if (error.name === "UserAbortsOperationError") {
      this.setState({ processingPasskeyId: null });
    } else {
      this.setState({ processingPasskeyId: null, errorMessage: error.message });
    }
  }

  /**
   * Close the window. When no passkey was picked, the browser handles the request.
   * @returns {Promise<void>}
   */
  async handleClose() {
    await this.props.context.closeWindow();
  }

  /**
   * Whether the pending request could not be loaded and the window only offers to close.
   * @returns {boolean}
   */
  get isEnded() {
    return !this.state.request && Boolean(this.state.errorMessage);
  }

  /**
   * Whether the site is being signed in.
   * @returns {boolean}
   */
  get isProcessing() {
    return this.state.processingPasskeyId !== null;
  }

  /**
   * Render the passkeys the user can pick, names as plain text isolated from the surrounding text direction. Each
   * passkey shows the icon of its resource, once the resources of the local storage are loaded.
   * @returns {JSX.Element}
   */
  renderPasskeys() {
    return (
      <ul className="list-items">
        {this.state.request.passkeys.map((passkey) => {
          const isProcessing = this.state.processingPasskeyId === passkey.id;
          const resource = this.props.resources?.find((resource) => resource.id === passkey.id);
          const isDisabled = !isProcessing && (this.isProcessing || this.isEnded);
          return (
            <li className="browse-resource-entry" key={passkey.id}>
              <a
                href="#"
                className={`${isProcessing ? "processing" : ""} ${isDisabled ? "disabled" : ""}`}
                onClick={(event) => this.handleSelect(event, passkey.id)}
              >
                {resource && <ResourceIcon resource={resource} resourceTypes={this.props.resourceTypes} />}
                <div className="inline-resource-entry">
                  <div className="inline-resource-name">
                    <span className="title">
                      <bdi>{passkey.name}</bdi>
                    </span>
                  </div>
                  {passkey.username && (
                    <div className="uris">
                      <span className="url">
                        <bdi>{passkey.username}</bdi>
                      </span>
                    </div>
                  )}
                </div>
                {isProcessing ? <SpinnerSVG /> : <CaretRightSVG />}
              </a>
            </li>
          );
        })}
      </ul>
    );
  }

  /**
   * Render the component
   * @returns {JSX}
   */
  render() {
    const request = this.state.request;
    const rpId = request?.rp_id;
    return (
      <div className="passkey-select">
        {request && (
          <>
            <h1 className="title">
              <Trans>
                Sign in to <bdi id="rp-id">{{ rpId }}</bdi>
              </Trans>
            </h1>
            <div className="index-list">
              <div className="list-container">{this.renderPasskeys()}</div>
            </div>
          </>
        )}
        {this.state.errorMessage && <p className="passkey-message error-message">{this.state.errorMessage}</p>}
        {this.isEnded ? (
          <div className="submit-wrapper input flex-row-end">
            <button type="button" className="button primary big close" onClick={this.handleClose}>
              <Trans>Close</Trans>
            </button>
          </div>
        ) : (
          <div className="submit-wrapper input other-authenticator">
            <button type="button" className="link cancel" onClick={this.handleClose} disabled={this.isProcessing}>
              <Trans>or use another authenticator</Trans>
            </button>
          </div>
        )}
      </div>
    );
  }
}

PasskeySelectPage.propTypes = {
  context: PropTypes.any, // The application context
  resources: PropTypes.array, // The resources from the local storage
  resourceTypes: PropTypes.instanceOf(ResourceTypesCollection), // The resource types collection
};

export default withAppContext(
  withResourceTypesLocalStorage(withResourcesLocalStorage(withTranslation("common")(PasskeySelectPage))),
);
