import DeleteResource from "./DeleteResource";
import {
  defaultPropsMultipleResource,
  defaultPropsOneResource,
  defaultPropsOneResourceLongPassword,
  propsWithSinglePasskeyResource,
} from "./DeleteResource.test.data";

export default {
  title: "Components/Resource/DeleteResource",
  component: DeleteResource,
};

export const SinglePassword = {
  args: defaultPropsOneResource(),
};

export const MultiplePassword = {
  args: defaultPropsMultipleResource(),
};

export const WithLongPassword = {
  args: defaultPropsOneResourceLongPassword(),
};

export const SinglePasskey = {
  args: propsWithSinglePasskeyResource(),
};
