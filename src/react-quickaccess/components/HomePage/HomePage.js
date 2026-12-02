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
 * @since         4.1.0
 */

import React from "react";
import { Link, withRouter } from "react-router-dom";
import PropTypes from "prop-types";
import { Trans, withTranslation } from "react-i18next";
import SpinnerSVG from "../../../img/svg/spinner.svg";
import { withRbac } from "../../../shared/context/Rbac/RbacContext";
import { uiActions } from "../../../shared/services/rbacs/uiActionEnumeration";
import { withAppContext } from "../../../shared/context/AppContext/AppContext";
import { filterResourcesBySearch, filterResourcesSupportedByQuickAccess } from "../../../shared/utils/filterUtils";
import { withResourcesLocalStorage } from "../../contexts/ResourceLocalStorageContext";
import memoize from "memoize-one";
import { withResourceTypesLocalStorage } from "../../../shared/context/ResourceTypesLocalStorageContext/ResourceTypesLocalStorageContext";
import ResourceTypesCollection from "../../../shared/models/entity/resourceType/resourceTypesCollection";
import { withMetadataTypesSettingsLocalStorage } from "../../../shared/context/MetadataTypesSettingsLocalStorageContext/MetadataTypesSettingsLocalStorageContext";
import MetadataTypesSettingsEntity from "../../../shared/models/entity/metadata/metadataTypesSettingsEntity";
import {
  RESOURCE_TYPE_PASSWORD_AND_DESCRIPTION_SLUG,
  RESOURCE_TYPE_V5_DEFAULT_SLUG,
} from "../../../shared/models/entity/resourceType/resourceTypeSchemasDefinition";
import DisplayResourceUrisBadge from "../../../react-extension/components/Resource/DisplayResourceUrisBadge/DisplayResourceUrisBadge";
import CanSuggestService from "../../../shared/services/canSuggestService/canSuggestService";
import CaretRightSVG from "../../../img/svg/caret_right.svg";
import FilterSVG from "../../../img/svg/filter.svg";
import UsersSVG from "../../../img/svg/users.svg";
import TagV2SVG from "../../../img/svg/tag_v2.svg";
import AttentionSVG from "../../../img/svg/attention.svg";
import MetadataKeysSettingsEntity from "../../../shared/models/entity/metadata/metadataKeysSettingsEntity";
import { withMetadataKeysSettingsLocalStorage } from "../../../shared/context/MetadataKeysSettingsLocalStorageContext/MetadataKeysSettingsLocalStorageContext";
import { sortResourcesByUriMatchingScore } from "../../../shared/utils/sortUtils";
import { withActiveSessionSessionStorage } from "../../../shared/context/ActiveSession/ActiveSessionSessionStorageContext";
import UserActiveSessionEntity from "../../../shared/models/entity/session/userActiveSessionEntity";
import { isRpIdOfUrl } from "../../../shared/utils/passkeyRpIdUtils";
import ResourceIcon from "../../../shared/components/Icons/ResourceIcon";
import PasskeyServiceWorkerService from "../../../shared/services/serviceWorker/passkey/passkeyServiceWorkerService";

const SUGGESTED_RESOURCES_LIMIT = 20;
const BROWSED_RESOURCES_LIMIT = 100;
const PASSWORD_DRAFTS_MAX_COUNT = 20; // The maximum of password drafts the browser extension keeps

class HomePage extends React.Component {
  /**
   * Should be true after the first HomePage mount
   * @type {boolean}
   * @private
   */
  static isInitialised = false;

  /**
   * Default constructor
   * @param props The component props
   */
  constructor(props) {
    super(props);
    this.state = this.defaultState;
    this.passkeyServiceWorkerService = new PasskeyServiceWorkerService(props.context.port);
    this.initEventHandlers();
  }

  /**
   * Returns the component default state
   * @return {object}
   */
  get defaultState() {
    return {
      activeTabUrl: null,
      usingOnThisTab: false,
      passwordDraftsCount: 0, // The number of generated passwords waiting to be saved
      pendingPasskeyRequests: [], // The passkey sign-ins the pages of the tab wait for
      signingInWithPasskeyId: null, // The id of the passkey the user signs in with
    };
  }

  /**
   * ComponentDidMount hook.
   * Invoked immediately after component is inserted into the tree
   */
  componentDidMount() {
    /*
     * Given the specific nature of QuickA's usage—focused on quickly consuming and creating passwords rather
     * than ongoing resource management — The local storage should be updated only the first time the application
     * is open.
     */
    if (!HomePage.isInitialised && this.props.activeSession.isSessionOnline) {
      this.props.resourcesLocalStorageContext.updateLocalStorage();
      HomePage.isInitialised = true;
    }

    // Reset the search and any search history.
    this.props.context.searchHistory = [];
    this.props.context.updateSearch("");

    this.loadActiveTabUrl();
    this.loadPasswordDrafts();
    if (this.props.context.siteSettings.isPasskeyInterceptionEnabled) {
      this.loadPendingPasskeyRequests();
    }
  }

  /**
   * Initialize the component event handlers
   */
  initEventHandlers() {
    this.handleUseOnThisTabClick = this.handleUseOnThisTabClick.bind(this);
    this.handleSignInWithPasskeyClick = this.handleSignInWithPasskeyClick.bind(this);
  }

  /**
   * Loads the currently active tab URL, if any, into the state.
   * @returns {Promise<void>}
   */
  async loadActiveTabUrl() {
    try {
      const activeTabUrl = await this.props.context.port.request(
        "passbolt.active-tab.get-url",
        this.props.context.openerTabId,
      );
      this.setState({ activeTabUrl });
    } catch (error) {
      console.error(error);
    }
  }

  /**
   * Loads the number of generated passwords waiting to be saved, into the state.
   * @returns {Promise<void>}
   */
  async loadPasswordDrafts() {
    try {
      const passwordDrafts = await this.props.context.port.request("passbolt.quickaccess.get-password-drafts");
      this.setState({ passwordDraftsCount: passwordDrafts?.length || 0 });
    } catch (error) {
      console.error(error);
    }
  }

  /**
   * Loads the passkey sign-ins the pages of the tab wait for into the state.
   * @returns {Promise<void>}
   */
  async loadPendingPasskeyRequests() {
    try {
      const pendingPasskeyRequests = await this.passkeyServiceWorkerService.getTabPendingRequests(
        this.props.context.openerTabId,
      );
      this.setState({ pendingPasskeyRequests });
    } catch (error) {
      console.error(error);
    }
  }

  /**
   * Get the passkeys of the site of the active tab: those whose relying party is the tab host or a parent domain of
   * it. The passkeys a waiting sign-in of the page accepts come first, with the id of that sign-in.
   * @param {Array<Object>} resources The list of resources to filter.
   * @param {string} activeTabUrl The active tab url.
   * @param {Array<{id: string, passkey_ids: Array<string>}>} pendingPasskeyRequests The sign-ins the tab waits for.
   * @return {Array<{resource: Object, rpId: string, pendingRequestId: string|null}>}
   */
  filterSitePasskeys = memoize((resources, activeTabUrl, pendingPasskeyRequests) => {
    const sitePasskeys = [];
    for (const resource of resources) {
      if (!this.props.resourceTypes?.getFirstById(resource.resource_type_id)?.hasPasskey()) {
        continue;
      }
      const rpId = resource.metadata.passkey?.rp_id;
      if (!isRpIdOfUrl(rpId, activeTabUrl)) {
        continue;
      }
      const pendingRequest = pendingPasskeyRequests.find((request) => request.passkey_ids.includes(resource.id));
      sitePasskeys.push({ resource, rpId, pendingRequestId: pendingRequest?.id ?? null });
    }
    return sitePasskeys.sort((a, b) => Number(Boolean(b.pendingRequestId)) - Number(Boolean(a.pendingRequestId)));
  });

  /**
   * Get the resources for the suggested section.
   * @param {Array} resources The list of resources to filter.
   * @param {string} activeTabUrl the active tab url
   * @return {Array<Object>} The list of filtered resources.
   */
  filterSuggestedResources = memoize((resources, activeTabUrl) => {
    if (!activeTabUrl) {
      return [];
    }

    const suggestedResources = [];

    for (const i in resources) {
      const resource = resources[i];
      // A suggestion fills the page with the resource secret.
      if (!this.canDiscloseSecret(resource)) {
        continue;
      }
      if (CanSuggestService.canSuggestUris(activeTabUrl, resource.metadata.uris)) {
        suggestedResources.push(resource);
        if (suggestedResources.length === SUGGESTED_RESOURCES_LIMIT) {
          break;
        }
      }
    }

    return sortResourcesByUriMatchingScore(suggestedResources, activeTabUrl);
  });

  /**
   * Can the resource secret be shown or filled
   * @param {Object} resource The resource
   * @returns {boolean}
   */
  canDiscloseSecret(resource) {
    return this.props.resourceTypes?.getFirstById(resource.resource_type_id)?.canDiscloseSecret();
  }

  /**
   * Get the resources for the browse section.
   * @param {array} resources The list of resources to filter.
   * @param {string} search the current search to apply
   * @returns {Array<Object>} The list of resources.
   */
  filterSearchedResources = memoize((resources, search) => {
    if (search && resources) {
      return filterResourcesBySearch(resources, search, BROWSED_RESOURCES_LIMIT);
    }
    return [];
  });

  /**
   * Handles the click event of the button "Use on this tab".
   * @returns {Promise<void>}
   */
  async handleUseOnThisTabClick(resource) {
    this.setState({ usingOnThisTab: true });
    try {
      await this.props.context.port.request(
        "passbolt.quickaccess.use-resource-on-current-tab",
        resource.id,
        this.props.context.openerTabId,
      );
      await this.props.context.closeWindow();
    } catch (error) {
      if (error && error.name === "UserAbortsOperationError") {
        this.setState({ usingOnThisTab: false });
      } else {
        console.error("An error occured", error);
        this.setState({
          usingOnThisTab: false,
          useOnThisTabError: this.props.t(
            "Unable to use the password on this page. Copy and paste the information instead.",
          ),
        });
      }
    }
  }

  /**
   * Handles the click on a passkey a waiting sign-in of the page accepts: signs in with it.
   * @param {string} passkeyId The id of the passkey resource.
   * @param {string} pendingRequestId The id of the waiting sign-in.
   * @returns {Promise<void>}
   */
  async handleSignInWithPasskeyClick(passkeyId, pendingRequestId) {
    this.setState({ signingInWithPasskeyId: passkeyId, useOnThisTabError: null });
    try {
      await this.passkeyServiceWorkerService.authenticate(pendingRequestId, passkeyId);
      await this.props.context.closeWindow();
    } catch (error) {
      if (error?.name !== "UserAbortsOperationError") {
        console.error(error);
        this.setState({ useOnThisTabError: this.props.t("Unable to sign in with the passkey on this page.") });
      }
      this.setState({ signingInWithPasskeyId: null });
    }
  }

  /**
   * Get the resources the quick access can list
   * @return {Array}
   */
  get resourcesSupportedByQuickAccess() {
    return filterResourcesSupportedByQuickAccess(this.props.resources, this.props.resourceTypes);
  }

  /**
   * Has metadata types settings
   * @returns {boolean}
   */
  hasMetadataTypesSettings() {
    return Boolean(this.props.metadataTypeSettings);
  }

  /**
   * Can create password
   * @returns {boolean}
   */
  canCreatePassword() {
    // Creating a resource requires the server, the action is not offered while in an offline session.
    if (!this.props.activeSession?.isSessionOnline) {
      return false;
    }
    if (this.props.metadataTypeSettings.isDefaultResourceTypeV5) {
      return this.props.resourceTypes?.hasOneWithSlug(RESOURCE_TYPE_V5_DEFAULT_SLUG);
    } else if (this.props.metadataTypeSettings.isDefaultResourceTypeV4) {
      return this.props.resourceTypes?.hasOneWithSlug(RESOURCE_TYPE_PASSWORD_AND_DESCRIPTION_SLUG);
    } else {
      return false;
    }
  }

  /**
   * User has missing keys
   * @return {boolean}
   */
  get userHasMissingKeys() {
    return this.props.context.loggedInUser.missing_metadata_key_ids?.length > 0;
  }

  /**
   * Should display action aborted missing metadata keys
   * @return {boolean}
   */
  get shouldDisplayActionAbortedMissingMetadataKeys() {
    return (
      this.props.metadataTypeSettings.isDefaultResourceTypeV5 &&
      this.userHasMissingKeys &&
      !this.props.metadataKeysSettings?.allowUsageOfPersonalKeys
    );
  }

  /**
   * Component renderer.
   * @returns {JSX}
   */
  render() {
    const isReady = this.props.resources !== null && this.props.resourceTypes != null;
    const hasSearch = this.props.context.search?.length > 0;
    const showUnsavedPasswordsBanner = !hasSearch && this.state.passwordDraftsCount > 0;
    const showSuggestedSection = !hasSearch;
    const showBrowsedResourcesSection = hasSearch;
    const showFiltersSection = !hasSearch;
    const canUseTag =
      this.props.context.siteSettings.canIUse("tags") && this.props.rbacContext.canIUseAction(uiActions.TAGS_USE);
    // The groups are retrieved from the API, the filter is not offered while in an offline session.
    const isSessionOnline = Boolean(this.props.activeSession?.isSessionOnline);
    let browsedResources, suggestedResources;
    const canUsePasskeys = this.props.context.siteSettings.isPasskeyInterceptionEnabled;
    let sitePasskeys = [];

    if (isReady) {
      const resources = this.resourcesSupportedByQuickAccess;
      browsedResources = this.filterSearchedResources(resources, this.props.context.search);
      suggestedResources = this.filterSuggestedResources(resources, this.state.activeTabUrl);
      if (canUsePasskeys) {
        sitePasskeys = this.filterSitePasskeys(resources, this.state.activeTabUrl, this.state.pendingPasskeyRequests);
      }
    }

    return (
      <div className="index-list">
        <div className="list-container">
          {showUnsavedPasswordsBanner && (
            <div className="unsaved-passwords-banner">
              <Link to={"/webAccessibleResources/quickaccess/unsaved-passwords"}>
                <AttentionSVG className="attention-required" />
                <span className="unsaved-passwords-banner-title">
                  {this.props.t("Review unsaved passwords - {{passwordDraftsCount}}/{{passwordDraftsMaxCount}}", {
                    passwordDraftsCount: this.state.passwordDraftsCount,
                    passwordDraftsMaxCount: PASSWORD_DRAFTS_MAX_COUNT,
                  })}
                </span>
                <CaretRightSVG />
              </Link>
            </div>
          )}
          {showSuggestedSection && (
            <div className={`list-section`}>
              <div className="list-title">
                <h2>
                  <Trans>Suggested</Trans>
                </h2>
              </div>
              <ul className="list-items">
                {!isReady && (
                  <li className="empty-entry">
                    <SpinnerSVG />
                    <p className="processing-text">
                      <Trans>Retrieving your passwords</Trans>
                    </p>
                  </li>
                )}
                {isReady && suggestedResources.length === 0 && sitePasskeys.length === 0 && (
                  <li className="empty-entry">
                    <p>
                      <Trans>No passwords found for the current page. You can use the search.</Trans>
                    </p>
                  </li>
                )}
                {sitePasskeys.map(({ resource, rpId, pendingRequestId }) => {
                  const viewUrl = `/webAccessibleResources/quickaccess/resources/view/${resource.id}`;
                  const icon = <ResourceIcon resource={resource} resourceTypes={this.props.resourceTypes} />;
                  const name = (
                    <div className="inline-resource-name">
                      <span className="title">{resource.metadata.name}</span>
                      <span className="username">
                        {resource.metadata.username ? ` (${resource.metadata.username})` : ""}
                      </span>
                    </div>
                  );
                  return (
                    <li className="suggested-resource-entry suggested-passkey-entry" key={resource.id}>
                      {pendingRequestId ? (
                        <button
                          type="button"
                          className="resource-details link"
                          disabled={this.state.signingInWithPasskeyId !== null}
                          onClick={() => this.handleSignInWithPasskeyClick(resource.id, pendingRequestId)}
                        >
                          {icon}
                          <div className="inline-resource-entry">
                            {name}
                            <div className="uris">
                              <span className="url sign-in">
                                {this.state.signingInWithPasskeyId === resource.id ? (
                                  <SpinnerSVG />
                                ) : (
                                  <Trans>Sign in on this page</Trans>
                                )}
                              </span>
                            </div>
                          </div>
                        </button>
                      ) : (
                        <Link className="resource-details" to={viewUrl}>
                          {icon}
                          <div className="inline-resource-entry">
                            {name}
                            <div className="uris">
                              <span className="url">{rpId}</span>
                            </div>
                          </div>
                        </Link>
                      )}
                      <Link className="chevron-right-wrapper" to={viewUrl}>
                        <CaretRightSVG />
                      </Link>
                    </li>
                  );
                })}
                {isReady &&
                  suggestedResources.length > 0 &&
                  suggestedResources.map((resource) => (
                    <li className="suggested-resource-entry" key={resource.id}>
                      <button
                        type="button"
                        className="resource-details link"
                        onClick={() => this.handleUseOnThisTabClick(resource)}
                      >
                        <ResourceIcon resource={resource} resourceTypes={this.props.resourceTypes} />
                        <div className="inline-resource-entry">
                          <div className="inline-resource-name">
                            <span className="title">{resource.metadata.name}</span>
                            <span className="username">
                              {resource.metadata.username ? ` (${resource.metadata.username})` : ""}
                            </span>
                          </div>
                          <div className="uris">
                            <span className="url">{resource.metadata.uris?.[0]}</span>
                            {resource.metadata.uris?.length > 1 && (
                              <DisplayResourceUrisBadge additionalUris={resource.metadata.uris?.slice(1)} />
                            )}
                          </div>
                        </div>
                      </button>
                      <Link
                        className="chevron-right-wrapper"
                        to={`/webAccessibleResources/quickaccess/resources/view/${resource.id}`}
                      >
                        <CaretRightSVG />
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          )}
          {showBrowsedResourcesSection && (
            <div className="list-section">
              <div className="list-title">
                <h2>
                  <Trans>Browse</Trans>
                </h2>
              </div>
              <ul className="list-items">
                <React.Fragment>
                  {!isReady && (
                    <li className="empty-entry">
                      <SpinnerSVG />
                      <p className="processing-text">
                        <Trans>Retrieving your passwords</Trans>
                      </p>
                    </li>
                  )}
                  {isReady && browsedResources.length === 0 && (
                    <li className="empty-entry">
                      <p>
                        <Trans>No result match your search. Try with another search term.</Trans>
                      </p>
                    </li>
                  )}
                  {isReady &&
                    browsedResources.length > 0 &&
                    browsedResources.map((resource) => (
                      <li className="browse-resource-entry" key={resource.id}>
                        <Link to={`/webAccessibleResources/quickaccess/resources/view/${resource.id}`}>
                          <ResourceIcon resource={resource} resourceTypes={this.props.resourceTypes} />
                          <div className="inline-resource-entry">
                            <div className="inline-resource-name">
                              <span className="title">{resource.metadata.name}</span>
                              <span className="username">
                                {resource.metadata.username ? ` (${resource.metadata.username})` : ""}
                              </span>
                            </div>
                            <div className="uris">
                              <span className="url">{resource.metadata.uris?.[0]}</span>
                              {resource.metadata.uris?.length > 1 && (
                                <DisplayResourceUrisBadge additionalUris={resource.metadata.uris?.slice(1)} />
                              )}
                            </div>
                          </div>
                          <CaretRightSVG />
                        </Link>
                      </li>
                    ))}
                </React.Fragment>
              </ul>
            </div>
          )}
          {showFiltersSection && (
            <div className="list-section">
              <div className="list-title">
                <h2>
                  <Trans>Browse</Trans>
                </h2>
              </div>
              <ul className="list-items">
                <li className="filter-entry">
                  <Link to={"/webAccessibleResources/quickaccess/more-filters"}>
                    <FilterSVG />
                    <span className="filter-title">
                      <Trans>Filters</Trans>
                    </span>
                    <CaretRightSVG />
                  </Link>
                </li>
                {isSessionOnline && (
                  <li className="filter-entry">
                    <Link to={"/webAccessibleResources/quickaccess/resources/group"}>
                      <UsersSVG />
                      <span className="filter-title">
                        <Trans>Groups</Trans>
                      </span>
                      <CaretRightSVG />
                    </Link>
                  </li>
                )}
                {canUseTag && (
                  <li className="filter-entry">
                    <Link to={"/webAccessibleResources/quickaccess/resources/tag"}>
                      <TagV2SVG />
                      <span className="filter-title">
                        <Trans>Tags</Trans>
                      </span>
                      <CaretRightSVG />
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
        {this.hasMetadataTypesSettings() && this.canCreatePassword() && (
          <div className="submit-wrapper button-after-list input">
            <Link
              to={`/webAccessibleResources/quickaccess/resources/${this.shouldDisplayActionAbortedMissingMetadataKeys ? "action-aborted-missing-metadata-keys" : "create"}`}
              id="popupAction"
              className="button primary big full-width"
              role="button"
            >
              <Trans>Create new</Trans>
            </Link>
            {this.state.useOnThisTabError && <div className="error-message">{this.state.useOnThisTabError}</div>}
          </div>
        )}
      </div>
    );
  }
}

HomePage.propTypes = {
  context: PropTypes.any, // The application context
  rbacContext: PropTypes.any, // The role based access control context
  resources: PropTypes.array, // The resources from the local storage
  resourceTypes: PropTypes.instanceOf(ResourceTypesCollection), // The resource types collection
  resourcesLocalStorageContext: PropTypes.object, // The resources local storage context
  metadataTypeSettings: PropTypes.instanceOf(MetadataTypesSettingsEntity), // The metadata type settings
  metadataKeysSettings: PropTypes.instanceOf(MetadataKeysSettingsEntity), // The metadata key settings
  activeSession: PropTypes.instanceOf(UserActiveSessionEntity), // The user active session
  t: PropTypes.func, // The translation function
};

export default withActiveSessionSessionStorage(
  withAppContext(
    withRbac(
      withRouter(
        withResourceTypesLocalStorage(
          withResourcesLocalStorage(
            withMetadataTypesSettingsLocalStorage(
              withMetadataKeysSettingsLocalStorage(withTranslation("common")(HomePage)),
            ),
          ),
        ),
      ),
    ),
  ),
);
