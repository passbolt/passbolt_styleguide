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
import React, { Component } from "react";
import PropTypes from "prop-types";
import { withTranslation, Trans } from "react-i18next";
import DialogWrapper from "../../Common/Dialog/DialogWrapper/DialogWrapper";
import FormSubmitButton from "../../Common/Inputs/FormSubmitButton/FormSubmitButton";
import { withAppContext } from "../../../../shared/context/AppContext/AppContext";
import { withNavigationContext } from "../../../contexts/NavigationContext";
import { QUOTA_OPERATIONS } from "../../../../shared/models/entity/quotas/QuotaCollection";

class NotifyQuotaExceeded extends Component {
  constructor(props) {
    super(props);
    this.bindCallbacks();
  }

  /**
   * Bind callbacks methods
   */
  bindCallbacks() {
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  /**
   * Is the logged in user an administrator.
   * @returns {boolean}
   */
  get isAdmin() {
    return this.props.context.loggedInUser?.role?.name === "admin";
  }

  /**
   * Get the dialog copy for the operation and the user role.
   * @returns {{title: string, heading: string, paragraphs: Array<string>}}
   */
  get copy() {
    const t = this.props.t;
    const isAdmin = this.isAdmin;
    const reviewLimits = t("Open the Usage report in organisation settings to review your limits.");
    const contactAdmin = t("Contact your administrator for help.");
    const build = (title, adminCopy, userCopy) => ({ title, ...(isAdmin ? adminCopy : userCopy) });

    switch (this.props.operation) {
      case QUOTA_OPERATIONS.IMPORT_RESOURCES:
        return build(
          t("Cannot import resources"),
          {
            heading: t("Your organisation has reached its limit for active resources for your current plan."),
            paragraphs: [reviewLimits],
          },
          {
            heading: t("Your organisation has reached its limit for active resources."),
            paragraphs: [t("You cannot import new resources until the limit is increased."), contactAdmin],
          },
        );
      case QUOTA_OPERATIONS.CREATE_RESOURCE:
        return build(
          t("Cannot create resource"),
          {
            heading: t("Your organisation has reached its limit for active resources for your current plan."),
            paragraphs: [t("You can still access existing resources."), reviewLimits],
          },
          {
            heading: t("Your organisation has reached its limit for active resources."),
            paragraphs: [t("You can still access existing resources, but you cannot create new ones."), contactAdmin],
          },
        );
      case QUOTA_OPERATIONS.DELETE_RESOURCE:
        return build(
          t("Cannot delete resource"),
          {
            heading: t("Your organisation has reached its limit for deleted resources for your current plan."),
            paragraphs: [reviewLimits],
          },
          {
            heading: t("Your organisation has reached its limit for deleted resources."),
            paragraphs: [t("You cannot delete any more resources right now."), contactAdmin],
          },
        );
      case QUOTA_OPERATIONS.CREATE_USER:
        return build(
          t("Cannot create user"),
          {
            heading: t("Your organisation has reached its limit for active and pending users for your current plan."),
            paragraphs: [reviewLimits],
          },
          {
            heading: t("Your organisation has reached its limit for active and pending users."),
            paragraphs: [t("You cannot create new users until the limit is increased."), contactAdmin],
          },
        );
      case QUOTA_OPERATIONS.DELETE_USER:
        return build(
          t("Cannot delete user"),
          {
            heading: t("Your organisation has reached its limit for deleted users for your current plan."),
            paragraphs: [reviewLimits],
          },
          {
            heading: t("Your organisation has reached its limit for deleted users."),
            paragraphs: [t("You cannot delete any more users right now."), contactAdmin],
          },
        );
      case QUOTA_OPERATIONS.CREATE_GROUP:
        return build(
          t("Cannot create group"),
          {
            heading: t("Your organisation has reached its limit for active groups for your current plan."),
            paragraphs: [reviewLimits],
          },
          {
            heading: t("Your organisation has reached its limit for active groups."),
            paragraphs: [t("You cannot create new groups until the limit is increased."), contactAdmin],
          },
        );
      case QUOTA_OPERATIONS.DELETE_GROUP:
        return build(
          t("Cannot delete group"),
          {
            heading: t("Your organisation has reached its limit for deleted groups for your current plan."),
            paragraphs: [reviewLimits],
          },
          {
            heading: t("Your organisation has reached its limit for deleted groups."),
            paragraphs: [t("You cannot delete any more groups right now."), contactAdmin],
          },
        );
    }
    throw new Error(`Unsupported quota operation: ${this.props.operation}`);
  }

  /**
   * Handle the form submit: open the usage report for an administrator, then close the dialog.
   * @param {Event} event The submit event
   */
  async handleSubmit(event) {
    event.preventDefault();
    if (this.isAdmin) {
      try {
        await this.props.navigationContext.onGoToAdministrationUsageReportRequested();
      } catch (error) {
        console.error(error);
      }
    }
    this.props.onClose();
  }

  /**
   * Render the component
   * @returns {JSX}
   */
  render() {
    const { title, heading, paragraphs } = this.copy;
    return (
      <DialogWrapper title={title} onClose={this.props.onClose} className="notify-quota-exceeded-dialog">
        <form onSubmit={this.handleSubmit}>
          <div className="form-content">
            <p>
              <strong>{heading}</strong>
            </p>
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="submit-wrapper clearfix">
            {this.isAdmin ? (
              <>
                <button type="button" className="cancel link" onClick={this.props.onClose}>
                  <Trans>Close</Trans>
                </button>
                <FormSubmitButton value={this.props.t("View usage report")} />
              </>
            ) : (
              <FormSubmitButton value={this.props.t("Close")} />
            )}
          </div>
        </form>
      </DialogWrapper>
    );
  }
}

NotifyQuotaExceeded.propTypes = {
  context: PropTypes.object, // The application context
  navigationContext: PropTypes.any, // The application navigation context
  operation: PropTypes.oneOf(Object.values(QUOTA_OPERATIONS)).isRequired, // The operation blocked by the quota
  onClose: PropTypes.func, // The close callback
  t: PropTypes.func, // The translation function
};

export default withAppContext(withNavigationContext(withTranslation("common")(NotifyQuotaExceeded)));
