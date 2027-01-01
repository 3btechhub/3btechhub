// Page entity: Content. Its View collection follows the Notion Page → View relation.
import { view as view1 } from "../../view/service/content-service.js";
import { view as view2 } from "../../view/product/content-product.js";
import { view as view3 } from "../../view/technician/content-technician.js";
import { view as view4 } from "../../view/workshop/content-workshop.js";
import { view as view5 } from "../../view/error/content-error.js";

export const page = Object.freeze({"id":"4426156ae4b381d7a26efb1c7a98ea37","name":"Content","slug":"content","file":"/page/content/","views":[view1, view2, view3, view4, view5]});
