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
import SpinnerSVG from "../../../img/svg/spinner.svg";
import { withAppContext } from "../../../shared/context/AppContext/AppContext";
import { RESOURCE_NAME_MAX_LENGTH } from "../../../shared/constants/inputs.const";

/** The error the background gives when the site excludes a passkey the user already holds. */
const PASSKEY_CREDENTIAL_EXCLUDED_ERROR = "PasskeyCredentialExcludedError";

/** The error the background gives when the site could not register a passkey passbolt saved, or may have saved. */
const PASSKEY_NOT_REGISTERED_ERROR = "PasskeyNotRegisteredError";

/**
 * Asks the user whether to save in passbolt the passkey a site wants to register. Closing the window hands the
 * request back to the browser.
 */
class PasskeyCreatePage extends React.Component {
  constructor(props) {
    super(props);
    this.state = this.defaultState;
    this.bindCallbacks();
  }

  /**
   * Get the default state
   * @returns {object}
   */
  get defaultState() {
    return {
      request: null, // The site and account of the request
      name: "", // The name the passkey is saved with
      processing: false,
      isAlreadySaved: false, // The site excludes a passkey the user already holds
      isNotRegistered: false, // The passkey is or may be saved, but the site could not register it
      errorMessage: null,
    };
  }

  /**
   * Bind callbacks methods
   */
  bindCallbacks() {
    this.handleSave = this.handleSave.bind(this);
    this.handleClose = this.handleClose.bind(this);
    this.handleNameChange = this.handleNameChange.bind(this);
  }

  /**
   * Whenever the component is mounted
   */
  async componentDidMount() {
    // The page ended the request: the Save of this window could no longer answer it.
    this.props.context.port.on("passbolt.passkey.request-ended", this.handleClose);
    try {
      const request = await this.props.context.port.request(
        "passbolt.passkey.get-pending-request",
        this.props.requestId,
      );
      this.setState({ request, name: request.name });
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
   * Save the passkey in passbolt.
   * @returns {Promise<void>}
   */
  async handleSave() {
    this.setState({ processing: true, errorMessage: null });
    // The passkey is saved while the window may lose the focus to the site, which must not close it meanwhile.
    const currentWindowBlurState = this.props.context.shouldCloseAtWindowBlur;
    this.props.context.setWindowBlurBehaviour(false);
    try {
      const name = this.state.name.length === 0 ? "no name" : this.state.name;
      await this.props.context.port.request("passbolt.passkey.create", this.props.requestId, name);
      await this.props.context.closeWindow();
    } catch (error) {
      this.props.context.setWindowBlurBehaviour(currentWindowBlurState);
      this.handleSaveError(error);
    }
  }

  /**
   * Show why the passkey was not saved. When the passkey is already saved, or is or may be saved but not registered,
   * the site is already told so. Otherwise nothing was saved and the request still waits: the user may save again or
   * leave the request to the browser.
   * @param {Error} error The error.
   */
  handleSaveError(error) {
    if (error.name === "UserAbortsOperationError") {
      this.setState({ processing: false });
    } else if (error.name === PASSKEY_CREDENTIAL_EXCLUDED_ERROR) {
      this.setState({ processing: false, isAlreadySaved: true });
    } else if (error.name === PASSKEY_NOT_REGISTERED_ERROR) {
      this.setState({ processing: false, isNotRegistered: true });
    } else {
      this.setState({ processing: false, errorMessage: error.message });
    }
  }

  /**
   * Handle the change of the name. It may be left empty: the passkey is then saved as "no name".
   * @param {React.ChangeEvent<HTMLInputElement>} event The event.
   */
  handleNameChange(event) {
    this.setState({ name: event.target.value });
  }

  /**
   * Close the window. When nothing was saved, the browser handles the request.
   * @returns {Promise<void>}
   */
  async handleClose() {
    await this.props.context.closeWindow();
  }

  /**
   * Whether the request is ended and the window only offers to close.
   * @returns {boolean}
   */
  get isEnded() {
    const isRequestMissing = !this.state.request && Boolean(this.state.errorMessage);
    return this.state.isAlreadySaved || this.state.isNotRegistered || isRequestMissing;
  }

  /**
   * Render a property the site wrote, as plain text isolated from the surrounding text direction. Sites may leave a
   * name empty: nothing is rendered then.
   * @param {string} id The element id.
   * @param {JSX.Element} name The property name.
   * @param {string} value The property value.
   * @returns {JSX.Element|null}
   */
  renderProperty(id, name, value) {
    if (!value) {
      return null;
    }
    return (
      <li className="property">
        <div className="information">
          <span className="property-name">{name}</span>
          <span className="property-value" id={id}>
            <bdi>{value}</bdi>
          </span>
        </div>
      </li>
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
      <div className="passkey-create">
        {request && (
          <>
            <h1 className="title">
              <Trans>
                Save a passkey for <bdi id="rp-id">{{ rpId }}</bdi>
              </Trans>
            </h1>
            <ul className="properties">
              <li className="property name">
                <div className="input text">
                  <label htmlFor="name">
                    <Trans>Name</Trans>
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    className="fluid"
                    value={this.state.name}
                    onChange={this.handleNameChange}
                    disabled={this.state.processing || this.isEnded}
                    maxLength={RESOURCE_NAME_MAX_LENGTH}
                    autoComplete="off"
                  />
                </div>
              </li>
              {this.renderProperty("user-name", <Trans>Username</Trans>, request.user_name)}
              {this.renderProperty("user-display-name", <Trans>Display name</Trans>, request.user_display_name)}
            </ul>
          </>
        )}
        {this.state.isAlreadySaved && (
          <p className="passkey-message already-saved">
            <Trans>A passkey for this account is already saved in passbolt.</Trans>
          </p>
        )}
        {this.state.isNotRegistered && (
          <p className="passkey-message not-registered">
            <Trans>The passkey may be saved in passbolt, but the website could not register it.</Trans>
          </p>
        )}
        {this.state.errorMessage && <p className="passkey-message error-message">{this.state.errorMessage}</p>}
        {!this.isEnded && (
          <p className="passkey-message hint">
            <Trans>Close this window to use a security key or another passkey.</Trans>
          </p>
        )}
        <div className="submit-wrapper input flex-row-end">
          {this.isEnded ? (
            <button type="button" className="button primary big close" onClick={this.handleClose}>
              <Trans>Close</Trans>
            </button>
          ) : (
            <>
              <button type="button" className="link cancel" onClick={this.handleClose} disabled={this.state.processing}>
                <Trans>Use another authenticator</Trans>
              </button>
              <button
                type="button"
                className={`button primary big save ${this.state.processing ? "processing" : ""}`}
                onClick={this.handleSave}
                disabled={!request || this.state.processing}
              >
                <Trans>Save</Trans>
                {this.state.processing && <SpinnerSVG />}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }
}

PasskeyCreatePage.propTypes = {
  context: PropTypes.any, // The application context
  requestId: PropTypes.string, // The id of the create request QuickAccess was opened with
};

export default withAppContext(withTranslation("common")(PasskeyCreatePage));
