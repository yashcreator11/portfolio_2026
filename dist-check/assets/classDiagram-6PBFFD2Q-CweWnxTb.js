import { s as styles_default, c as classRenderer_v3_unified_default, a as classDiagram_default, C as ClassDB } from "./chunk-4TB4RGXK-amHZK7IZ.js";
import { _ as __name } from "./blog._slug-bnr0Gr4w.js";
import "./chunk-FMBD7UC4-BaryAmAD.js";
import "./chunk-YZCP3GAM-C5_VJ6CB.js";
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
  parser: classDiagram_default,
  get db() {
    return new ClassDB();
  },
  renderer: classRenderer_v3_unified_default,
  styles: styles_default,
  init: /* @__PURE__ */ __name((cnf) => {
    if (!cnf.class) {
      cnf.class = {};
    }
    cnf.class.arrowMarkerAbsolute = cnf.arrowMarkerAbsolute;
  }, "init")
};
export {
  diagram
};
