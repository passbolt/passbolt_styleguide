import React from "react";
import { MemoryRouter } from "react-router-dom";
import PropTypes from "prop-types";
import PasskeyCreatePage from "./PasskeyCreatePage";
import { within } from "@testing-library/dom";
import { waitFor } from "@testing-library/react";
import {
  defaultPasskeyCreateRequestDto,
  defaultProps,
  mockCreateError,
  mockCreateRequest,
} from "./PasskeyCreatePage.test.data";
import Header from "../Header/Header";
import AppContext from "../../../shared/context/AppContext/AppContext";
import { defaultAppContext } from "../../contexts/AppContext.test.data";

export default {
  title: "Components/QuickAccess/PasskeyCreatePage",
  component: PasskeyCreatePage,
};

const Template = ({ context, ...args }) => (
  <AppContext.Provider value={context}>
    <MemoryRouter initialEntries={["/"]}>
      <div className="container quickaccess">
        <Header />
        <PasskeyCreatePage {...args} context={context} />
      </div>
    </MemoryRouter>
  </AppContext.Provider>
);

Template.propTypes = {
  context: PropTypes.object,
};

const parameters = {
  css: "ext_quickaccess",
};

const initialAppContext = defaultAppContext();
mockCreateRequest(initialAppContext);

export const Initial = {
  render: Template,
  args: defaultProps({ context: initialAppContext }),
  parameters: parameters,
};

const longNamesAppContext = defaultAppContext();
mockCreateRequest(
  longNamesAppContext,
  defaultPasskeyCreateRequestDto({
    rp_id: "accounts.a-very-long-subdomain-name-for-a-relying-party.example.com",
    name: "A site with a very long name that does not fit on one line of the window",
    user_name: "مستخدم بالعربية",
  }),
);

export const LongAndRightToLeftNames = {
  render: Template,
  args: defaultProps({ context: longNamesAppContext }),
  parameters: parameters,
  play: async ({ canvasElement }) => {
    const moreInformationButton = await waitFor(() =>
      within(canvasElement).getByRole("button", { name: "More information" }),
    );
    moreInformationButton.click();
  },
};

/**
 * Click on Save once the request is shown.
 * @param {{canvasElement: HTMLElement}} story The story.
 * @returns {Promise<void>}
 */
const clickOnSave = async ({ canvasElement }) => {
  const saveButton = await waitFor(() => within(canvasElement).getByRole("button", { name: "Save" }));
  saveButton.click();
};

const saveErrorAppContext = defaultAppContext();
mockCreateRequest(saveErrorAppContext);
mockCreateError(saveErrorAppContext, "Unable to reach the server, you are not connected to the network");

export const SaveError = {
  render: Template,
  args: defaultProps({ context: saveErrorAppContext }),
  parameters: parameters,
  play: clickOnSave,
};

const notRegisteredAppContext = defaultAppContext();
mockCreateRequest(notRegisteredAppContext);
mockCreateError(
  notRegisteredAppContext,
  "The passkey may be saved in passbolt, but the website could not register it.",
  "PasskeyNotRegisteredError",
);

export const NotRegistered = {
  render: Template,
  args: defaultProps({ context: notRegisteredAppContext }),
  parameters: parameters,
  play: clickOnSave,
};

const alreadySavedAppContext = defaultAppContext();
mockCreateRequest(alreadySavedAppContext);
mockCreateError(
  alreadySavedAppContext,
  "A passkey for this account is already saved.",
  "PasskeyCredentialExcludedError",
);

export const AlreadySaved = {
  render: Template,
  args: defaultProps({ context: alreadySavedAppContext }),
  parameters: parameters,
  play: clickOnSave,
};
