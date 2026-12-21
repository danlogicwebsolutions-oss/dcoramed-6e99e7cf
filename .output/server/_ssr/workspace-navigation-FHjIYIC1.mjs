import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/workspace-navigation-FHjIYIC1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var WorkspaceNavigationContext = (0, import_react.createContext)(null);
function WorkspaceNavigationProvider({ children }) {
	const [target, setTarget] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceNavigationContext.Provider, {
		value: {
			target,
			setTarget
		},
		children
	});
}
function useWorkspaceNavigation() {
	return (0, import_react.useContext)(WorkspaceNavigationContext);
}
//#endregion
export { useWorkspaceNavigation as n, WorkspaceNavigationProvider as t };
