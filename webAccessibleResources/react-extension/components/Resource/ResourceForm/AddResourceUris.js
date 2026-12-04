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
 * @since         5.2.0
 */

import React, { Component, Fragment } from "react";
import PropTypes from "prop-types";
import { Trans, withTranslation } from "react-i18next";
import { withResourceTypesLocalStorage } from "../../../../shared/context/ResourceTypesLocalStorageContext/ResourceTypesLocalStorageContext";
import AttentionSVG from "../../../../img/svg/attention.svg";
import DeleteSVG from "../../../../img/svg/delete.svg";
import AddSVG from "../../../../img/svg/add.svg";

const URIS_LIMIT = 20;
// The warnings updated once the uri input loses the focus, not while the user is typing the uri.
const WARNING_RULES_UPDATED_ON_BLUR = ["rpId"];

class AddResourceUris extends Component {
  constructor(props) {
    super(props);
    this.state = {
      warningsUpdatedOnBlur: props.warnings, // The warnings at the initialisation or when an uri input lost the focus
      urisLength: props.resource?.metadata?.uris?.length, // The number of uris the warnings updated on blur refer to
    };
    this.bindCallbacks();
  }

  /**
   * Update the warnings updated on blur when an uri is added or deleted, as it shifts the uris indexes they refer to.
   * The number of uris is compared with the state, the uris array of the previous props being updated in place.
   * @param {object} props The props
   * @param {object} state The state
   * @returns {object|null}
   */
  static getDerivedStateFromProps(props, state) {
    const urisLength = props.resource?.metadata?.uris?.length;
    if (urisLength !== state.urisLength) {
      return { warningsUpdatedOnBlur: props.warnings, urisLength };
    }
    return null;
  }

  /**
   * Get the translation function
   * @returns {function(...[*]=)}
   */
  get translate() {
    return this.props.t;
  }

  /**
   * Bind callbacks
   */
  bindCallbacks() {
    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleAddUriClick = this.handleAddUriClick.bind(this);
    this.handleDeleteUriClick = this.handleDeleteUriClick.bind(this);
    this.handleUriBlur = this.handleUriBlur.bind(this);
  }

  /**
   * Handle form input change.
   * @params {ReactEvent} The react event.
   */
  handleInputChange(event) {
    if (this.props.onChange) {
      this.props.onChange(event);
    }
  }

  /**
   * Handle an uri input losing the focus: update the warnings updated on blur.
   */
  handleUriBlur() {
    this.setState({ warningsUpdatedOnBlur: this.props.warnings });
  }

  /**
   * Handle the click on the add uri button
   */
  handleAddUriClick() {
    const eventUri = {
      target: {
        name: `metadata.uris.${this.props.resource.metadata.uris.length}`,
        value: "",
      },
    };
    this.props.onChange?.(eventUri);
  }

  /**
   * Handle the click on the delete uri button
   * @param {number} index The index of the uri to delete
   */
  handleDeleteUriClick(index) {
    const eventUri = {
      target: {
        name: `metadata.uris.${index}`,
        value: null,
      },
    };
    this.props.onChange?.(eventUri);
  }

  /**
   * Additional uris
   * @returns {Array<string>}
   */
  get additionalUris() {
    return this.props.resource.metadata.uris.slice(1);
  }

  /**
   * Has multiple uris
   * @returns {boolean}
   */
  get hasMultipleUris() {
    return this.props.resource?.metadata?.uris?.length > 0;
  }

  /**
   * Can add uri
   * @returns {boolean}
   */
  get canAddUri() {
    const lastUri = this.props.resource?.metadata?.uris?.[this.props.resource.metadata.uris.length - 1];
    return lastUri?.length > 0 && this.props.resource.metadata.uris.length < URIS_LIMIT;
  }

  /**
   * Checks if there is a max length warning for a specific property.
   *
   * @param {string} propName - The name of the property to check for max length warnings.
   * @returns {boolean} - Returns true if there is a max length warning for the property, false otherwise.
   */
  isMaxLengthWarnings(propName, association) {
    return !this.isMaxLengthError(propName) && this.props.warnings?.hasError(`${association}.${propName}`, "maxLength");
  }

  /**
   * Checks if there is a max length error for a specific property.
   *
   * @param {string} propName - The name of the property to check for max length errors.
   * @returns {boolean} - Returns true if there is a max length error for the property, false otherwise.
   */
  isMaxLengthError(propName) {
    const segments = propName.split(".");
    const propArrayName = segments[0];
    const propsArrayIndex = segments[1];
    return this.props.errors?.details?.metadata?.details?.[propArrayName]?.[propsArrayIndex]?.maxLength;
  }

  /**
   * Get the rules of the warnings to display for a property.
   * The warnings updated on blur do not change while an uri is typed.
   * @param {string} property The warnings property.
   * @returns {Array<string>}
   */
  getDisplayedWarningRules(property) {
    const rules = Object.keys(this.props.warnings?.getError(property) || {});
    const rulesUpdatedOnBlur = Object.keys(this.state.warningsUpdatedOnBlur?.getError(property) || {});
    return [
      ...rules.filter((rule) => !WARNING_RULES_UPDATED_ON_BLUR.includes(rule)),
      ...rulesUpdatedOnBlur.filter((rule) => WARNING_RULES_UPDATED_ON_BLUR.includes(rule)),
    ];
  }

  /**
   * Get the translated warnings of an uri.
   * The maximum length warning is not returned if the maximum length error is displayed.
   * @param {number} index The index of the uri.
   * @returns {Array<string>}
   */
  getUriWarningMessages(index) {
    return this.getDisplayedWarningRules(`metadata.uris.${index}`)
      .filter((rule) => rule !== "maxLength" || !this.isMaxLengthError(`uris.${index}`))
      .map((rule) => this.getUriWarningMessage(rule))
      .filter(Boolean);
  }

  /**
   * Get the translated message of a warning of an uri.
   * @param {string} rule The rule of the warning.
   * @returns {string|null}
   */
  getUriWarningMessage(rule) {
    switch (rule) {
      case "maxLength":
        return this.translate("this is the maximum size for this field, make sure your data was not truncated.");
      case "rpId":
        return this.translate("this URI does not match the passkey domain {{rpId}}.", {
          rpId: this.props.resource?.metadata?.passkey?.rp_id,
        });
      default:
        return null;
    }
  }

  /**
   * Get the translated warnings of the uris as a whole.
   * @returns {Array<string>}
   */
  get urisWarningMessages() {
    return this.getDisplayedWarningRules("metadata.uris")
      .map((rule) => this.getUrisWarningMessage(rule))
      .filter(Boolean);
  }

  /**
   * Get the translated message of a warning of the uris as a whole.
   * @param {string} rule The rule of the warning.
   * @returns {string|null}
   */
  getUrisWarningMessage(rule) {
    switch (rule) {
      case "rpId":
        return this.translate(
          "Some URIs do not match the passkey domain {{rpId}}, the passkey will probably not be usable on them.",
          { rpId: this.props.resource?.metadata?.passkey?.rp_id },
        );
      default:
        return null;
    }
  }

  /*
   * =============================================================
   *  Render view
   * =============================================================
   */
  render() {
    return (
      <>
        <div className="title">
          <h2>
            <Trans>URIs</Trans>
          </h2>
        </div>
        <div className="content">
          <div className="uris-fields">
            <div className={`input text ${this.props.disabled ? "disabled" : ""}`}>
              <label htmlFor="resource-main-uri">
                <Trans>Main URI</Trans>
                {this.isMaxLengthWarnings("uris.0", "metadata") && <AttentionSVG className="attention-required" />}
              </label>
              <input
                id="resource-main-uri"
                disabled={this.props.disabled}
                name="metadata.uris.0"
                maxLength="1024"
                type="text"
                autoComplete="off"
                placeholder={this.translate("URI")}
                value={this.props.resource?.metadata?.uris?.[0]}
                onChange={this.handleInputChange}
                onBlur={this.handleUriBlur}
              />
              {this.isMaxLengthError("uris.0") && (
                <div className="main-uri error-message">
                  <Trans>This is the maximum size for this field, make sure your data was not truncated.</Trans>
                </div>
              )}
              {this.getUriWarningMessages(0).map((message) => (
                <div key={message} className="main-uri warning-message">
                  <strong>
                    <Trans>Warning:</Trans>
                  </strong>{" "}
                  {message}
                </div>
              ))}
            </div>
            <div className={`input text ${this.props.disabled ? "disabled" : ""}`}>
              <label htmlFor={`resource-additional-uri-${this.hasMultipleUris ? this.additionalUris.length : ""}`}>
                <Trans>Additional URI</Trans>
                {this.isMaxLengthWarnings("uris", "metadata") && <AttentionSVG className="attention-required" />}
              </label>
              {this.hasMultipleUris &&
                this.additionalUris.map((uri, index) => (
                  <Fragment key={index}>
                    <div className="additional-uri-wrapper">
                      <input
                        id={`resource-additional-uri-${index + 1}`}
                        autoFocus={index + 1 === this.additionalUris.length}
                        disabled={this.props.disabled}
                        name={`metadata.uris.${index + 1}`}
                        maxLength="1024"
                        type="text"
                        autoComplete="off"
                        placeholder={this.translate("URI")}
                        value={this.props.resource.metadata.uris[index + 1]}
                        onChange={this.handleInputChange}
                        onBlur={this.handleUriBlur}
                      />
                      <button
                        type="button"
                        className="button-icon"
                        id={`resource-delete-additional-uri-${index + 1}`}
                        onClick={() => this.handleDeleteUriClick(index + 1)}
                      >
                        <DeleteSVG />
                      </button>
                    </div>
                    {this.isMaxLengthError(`uris.${index + 1}`) && (
                      <div className={`additional-uri-${index + 1} error-message`}>
                        <Trans>This is the maximum size for this field, make sure your data was not truncated.</Trans>
                      </div>
                    )}
                    {this.getUriWarningMessages(index + 1).map((message) => (
                      <div key={message} className={`additional-uri-${index + 1} warning-message`}>
                        <strong>
                          <Trans>Warning:</Trans>
                        </strong>{" "}
                        {message}
                      </div>
                    ))}
                  </Fragment>
                ))}
            </div>
            <div className="uri-add">
              <button type="button" disabled={!this.canAddUri} onClick={this.handleAddUriClick}>
                <AddSVG />
                <span>
                  <Trans>Add URI</Trans>
                </span>
              </button>
            </div>
          </div>
        </div>
        {this.urisWarningMessages.map((message) => (
          <div key={message} className="uris warning message">
            {message}
          </div>
        ))}
      </>
    );
  }
}

AddResourceUris.propTypes = {
  resource: PropTypes.object, // The resource to edit or create
  onChange: PropTypes.func, //The resource setter
  t: PropTypes.func, // The translation function
  warnings: PropTypes.object, //The warnings validation
  errors: PropTypes.object, // The errors entity error validation
  disabled: PropTypes.bool, // The disabled property
};

export default withResourceTypesLocalStorage(withTranslation("common")(AddResourceUris));
