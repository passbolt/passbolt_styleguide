import React from "react";
import ResourceViewPagePasskey from "./ResourceViewPagePasskey";
import { defaultProps, noPrfSupportProps, rightToLeftDomainProps } from "./ResourceViewPagePasskey.test.data";

export default {
  title: "Components/QuickAccess/ResourceViewPagePasskey",
  component: ResourceViewPagePasskey,
  decorators: [
    (Story, { args }) => (
      <div className="container quickaccess">
        <div className="resource item-browse">
          <ul className="properties">
            <Story {...args} />
          </ul>
        </div>
      </div>
    ),
  ],
  parameters: {
    css: "ext_quickaccess",
  },
};

export const PrfSupported = {
  args: defaultProps(),
};

export const PrfNotSupported = {
  args: noPrfSupportProps(),
};

export const RightToLeftDomain = {
  args: rightToLeftDomainProps(),
};
