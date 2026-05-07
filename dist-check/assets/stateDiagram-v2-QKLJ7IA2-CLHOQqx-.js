import { s as styles_default, b as stateRenderer_v3_unified_default, a as stateDiagram_default, S as StateDB } from "./chunk-OYMX7WX6-BzXhvZAZ.js";
import { _ as __name } from "./blog._slug-bnr0Gr4w.js";
import "./chunk-55IACEB6-Bm7oJ73l.js";
import "./chunk-EDXVE4YY-B-26gSiq.js";
import "./worker-entry-p7w5wnBe.js";
import "node:events";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
import "./router-DoY5B_Ug.js";
import "./Footer-B7aQoURT.js";
import "./tag-J-CpWLek.js";
var diagram = {
  parser: stateDiagram_default,
  get db() {
    return new StateDB(2);
  },
  renderer: stateRenderer_v3_unified_default,
  styles: styles_default,
  init: /* @__PURE__ */ __name((cnf) => {
    if (!cnf.state) {
      cnf.state = {};
    }
    cnf.state.arrowMarkerAbsolute = cnf.arrowMarkerAbsolute;
  }, "init")
};
export {
  diagram
};
