/**
 * Passbolt ~ Open source password manager for teams
 * Copyright (c) 2021 Passbolt SA (https://www.passbolt.com)
 *
 * Licensed under GNU Affero General Public License version 3 of the or any later version.
 * For full copyright and license information, please see the LICENSE.txt
 * Redistributions of files must retain the above copyright notice.
 *
 * @copyright     Copyright (c) 2021 Passbolt SA (https://www.passbolt.com)
 * @license       https://opensource.org/licenses/AGPL-3.0 AGPL License
 * @link          https://www.passbolt.com Passbolt(tm)
 * @since         3.3.0
 */
import React from "react";
import { withAppContext } from "../../../shared/context/AppContext/AppContext";
import PropTypes from "prop-types";
import IconBadgeInactiveSVG from "../../../img/logo/icon-inactive.svg";
import IconWithoutBadgeSVG from "../../../img/logo/icon-without-badge.svg";
import IconBadge1SVG from "../../../img/logo/icon-badge-1.svg";
import IconBadge2SVG from "../../../img/logo/icon-badge-2.svg";
import IconBadge3SVG from "../../../img/logo/icon-badge-3.svg";
import IconBadge4SVG from "../../../img/logo/icon-badge-4.svg";
import IconBadge5SVG from "../../../img/logo/icon-badge-5.svg";
import IconBadge5PlusSVG from "../../../img/logo/icon-badge-5+.svg";
import Logger from "../../../shared/utils/logger";
import UserActiveSessionEntity from "../../../shared/models/entity/session/userActiveSessionEntity";
/**
 * This component is a call-to-action integrated into a target web page which includes
 * an identified authentication form. When some Passbolt actions are available, the performed call-to-action
 * proposes a menu of these available actions (DisplayInFormMenu)
 */
class AskInFormMenuDisplay extends React.Component {
  /**
   * Default constructor
   * @param props Component props
   */
  constructor(props) {
    super(props);
    this.state = this.defaultState;
    this.bindEventHandlers();
  }

  /**
   * Whenever the component is mounted
   */
  componentDidMount() {
    this.props.context.port.on("passbolt.auth.after-logout", this.handleUserLoggedOut.bind(this));
    this.props.context.port.on("passbolt.auth.after-login", this.handleUserLoggedIn.bind(this));
    this.props.context.port.on(
      "passbolt.passkey.conditional-request-changed",
      this.handlePasskeyRequestChanged.bind(this),
    );
    this.checkAuthenticationStatus();
  }

  /**
   * Handle when the user is logged in.
   */
  async handleUserLoggedIn() {
    const suggestedResourcesCount = await this.props.context.port.request(
      "passbolt.in-form-cta.suggested-resources",
      this.props.context.fieldType,
      this.props.context.isPasskeyField,
    );
    this.setState({
      status: {
        isActive: true,
        suggestedResourcesCount,
      },
    });
  }

  /**
   * Handle when the passkey request of the page comes or goes: its passkeys count as suggestions on a username field
   * or on a field whose autocomplete asks for a passkey.
   * The status is checked again, as the request may come while the first check is still running.
   */
  async handlePasskeyRequestChanged() {
    if (this.props.context.fieldType !== "username" && !this.props.context.isPasskeyField) {
      return;
    }
    await this.checkAuthenticationStatus();
  }

  /**
   * Handle when the user is logged out.
   */
  handleUserLoggedOut() {
    this.setState({
      status: {
        isActive: false,
        suggestedResourcesCount: 0,
      },
    });
  }

  /**
   * Returns the default state
   */
  get defaultState() {
    return {
      isReady: false, // True if the component is ready to be rendered
      status: {
        isActive: false, // By default, inactive call-to-action
        suggestedResourcesCount: null, // The number of resources to suggest
      },
    };
  }

  /**
   * Bind the event handlers
   */
  bindEventHandlers() {
    this.handleIconClick = this.handleIconClick.bind(this);
  }

  /**
   * Whenever the user clicks on the in-form passbolt icon
   */
  handleIconClick() {
    this.execute();
  }

  /**
   * Check the user authentication status
   */
  async checkAuthenticationStatus() {
    const activeSessionDto = await this.props.context.port.request("passbolt.in-form-cta.get-or-find-active-session");
    const activeSessionEntity = new UserActiveSessionEntity(activeSessionDto);

    const isActive = this.isSessionUsable(activeSessionEntity);

    const suggestedResourcesCount = isActive
      ? await this.props.context.port.request(
          "passbolt.in-form-cta.suggested-resources",
          this.props.context.fieldType,
          this.props.context.isPasskeyField,
        )
      : 0;

    this.setState({
      isReady: true,
      status: {
        isActive,
        suggestedResourcesCount,
      },
    });
  }

  /**
   * Returns true if the passbolt actions can be performed with the given session.
   * An offline session stays usable while the server is unreachable. An online session
   * that lost the network does not: its actions all go through the API, and its authentication and mfa
   * statuses are stale until the server answers again.
   * @param {UserActiveSessionEntity} activeSession The active session
   * @returns {boolean}
   */
  isSessionUsable(activeSession) {
    if (!activeSession.isAuthenticated || activeSession.isMfaRequired) {
      return false;
    }

    return activeSession.isSessionOffline || activeSession.isServerReachable;
  }

  /**
   * Returns the Inform logo to be displayed based on the user auth status and suggested resources count.
   * NOTE: data-count is used for unit tests
   * @returns {React.ReactElement}
   */
  get informLogo() {
    if (!this.state.status.isActive) {
      return <IconBadgeInactiveSVG className="in-form-icon-logo inactive" />;
    }

    const count = this.state.status.suggestedResourcesCount;

    switch (count) {
      case 0:
        return <IconWithoutBadgeSVG className="in-form-icon-logo" data-count={count} />;
      case 1:
        return <IconBadge1SVG className="in-form-icon-logo" data-count={count} />;
      case 2:
        return <IconBadge2SVG className="in-form-icon-logo" data-count={count} />;
      case 3:
        return <IconBadge3SVG className="in-form-icon-logo" data-count={count} />;
      case 4:
        return <IconBadge4SVG className="in-form-icon-logo" data-count={count} />;
      case 5:
        return <IconBadge5SVG className="in-form-icon-logo" data-count={count} />;
      default:
        return <IconBadge5PlusSVG className="in-form-icon-logo" data-count={"5+"} />;
    }
  }

  /**
   * Perform the call-to-action
   */
  async execute() {
    const isApplicationOverlaid = await this.props.context.port.request(
      "passbolt.in-form-cta.is-application-overlaid",
      this.props.context.applicationId,
    );
    if (isApplicationOverlaid) {
      Logger.error("Overlap detected, action interrupted for safety reasons");
      return;
    }
    await this.props.context.port.request("passbolt.in-form-cta.execute", this.props.context.applicationId);
  }

  /**
   * Render the component
   */
  render() {
    if (!this.state.isReady) {
      return null;
    }

    return (
      <a onClick={this.handleIconClick}>
        <div className="in-form-icon">{this.informLogo}</div>
      </a>
    );
  }
}

AskInFormMenuDisplay.propTypes = {
  context: PropTypes.any, // The application context
};

export default withAppContext(AskInFormMenuDisplay);
