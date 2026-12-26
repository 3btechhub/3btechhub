/* Independent registry of all application views, including Dashboard under Root Page. */
import { roles } from "./roles-registry.js";
import { view as dashboard } from "./views/dashboard.js";
import { view as overview } from "./views/overview.js";
import { view as service } from "./views/service.js";
import { view as product } from "./views/product.js";
import { view as technician } from "./views/technician.js";
import { view as workshop } from "./views/workshop.js";
import { view as gallery } from "./views/gallery.js";
import { view as signIn } from "./views/sign-in.js";
import { view as signUp } from "./views/sign-up.js";
import { view as profile } from "./views/profile.js";
import { view as brand } from "./views/brand.js";
import { view as notification } from "./views/notification.js";
import { view as navigation } from "./views/navigation.js";
import { view as activity } from "./views/activity.js";
import { view as slotManagement } from "./views/slot-management.js";
import { view as contentService } from "./views/content-service.js";
import { view as contentProduct } from "./views/content-product.js";
import { view as contentTechnician } from "./views/content-technician.js";
import { view as contentWorkshop } from "./views/content-workshop.js";
import { view as image } from "./views/image.js";
import { view as video } from "./views/video.js";
import { view as icon } from "./views/icon.js";
import { view as file } from "./views/file.js";
import { view as region } from "./views/region.js";
import { view as language } from "./views/language.js";
import { view as theme } from "./views/theme.js";
import { view as color } from "./views/color.js";
import { view as user } from "./views/user.js";
import { view as role } from "./views/role.js";
import { view as permission } from "./views/permission.js";
export const views = [[...dashboard.slice(0,3), roles],
[...overview.slice(0,3), roles],
[...service.slice(0,3), roles],
[...product.slice(0,3), roles],
[...technician.slice(0,3), roles],
[...workshop.slice(0,3), roles],
[...gallery.slice(0,3), roles],
[...signIn.slice(0,3), roles],
[...signUp.slice(0,3), roles],
[...profile.slice(0,3), ["Owner","Admin","Member"]],
[...brand.slice(0,3), roles],
[...notification.slice(0,3), roles],
[...navigation.slice(0,3), roles],
[...activity.slice(0,3), roles],
[...slotManagement.slice(0,3), roles],
[...contentService.slice(0,3), roles],
[...contentProduct.slice(0,3), roles],
[...contentTechnician.slice(0,3), roles],
[...contentWorkshop.slice(0,3), roles],
[...image.slice(0,3), roles],
[...video.slice(0,3), roles],
[...icon.slice(0,3), roles],
[...file.slice(0,3), roles],
[...region.slice(0,3), roles],
[...language.slice(0,3), roles],
[...theme.slice(0,3), roles],
[...color.slice(0,3), roles],
[...user.slice(0,3), ["Owner","Admin"]],
[...role.slice(0,3), ["Owner","Admin"]],
[...permission.slice(0,3), ["Owner","Admin"]]];
