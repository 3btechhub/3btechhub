import { roles } from "./roles-registry.js";
import { viewDashboard } from "./view-dashboard.js";
import { viewOverview } from "./view-overview.js";
import { viewService } from "./view-service.js";
import { viewProduct } from "./view-product.js";
import { viewTechnician } from "./view-technician.js";
import { viewWorkshop } from "./view-workshop.js";
import { viewGallery } from "./view-gallery.js";
import { viewSignIn } from "./view-sign-in.js";
import { viewSignUp } from "./view-sign-up.js";
import { viewProfile } from "./view-profile.js";
import { viewBrand } from "./view-brand.js";
import { viewNotification } from "./view-notification.js";
import { viewNavigation } from "./view-navigation.js";
import { viewActivity } from "./view-activity.js";
import { viewSlotManagement } from "./view-slot-management.js";
import { viewContentService } from "./view-content-service.js";
import { viewContentProduct } from "./view-content-product.js";
import { viewContentTechnician } from "./view-content-technician.js";
import { viewContentWorkshop } from "./view-content-workshop.js";
import { viewImage } from "./view-image.js";
import { viewVideo } from "./view-video.js";
import { viewIcon } from "./view-icon.js";
import { viewFile } from "./view-file.js";
import { viewRegion } from "./view-region.js";
import { viewLanguage } from "./view-language.js";
import { viewTheme } from "./view-theme.js";
import { viewColor } from "./view-color.js";
import { viewUser } from "./view-user.js";
import { viewRole } from "./view-role.js";
import { viewPermission } from "./view-permission.js";

export const views = [
  [viewDashboard.name, viewDashboard.path, viewDashboard.parent, roles],
  [viewOverview.name, viewOverview.path, viewOverview.parent, roles],
  [viewService.name, viewService.path, viewService.parent, roles],
  [viewProduct.name, viewProduct.path, viewProduct.parent, roles],
  [viewTechnician.name, viewTechnician.path, viewTechnician.parent, roles],
  [viewWorkshop.name, viewWorkshop.path, viewWorkshop.parent, roles],
  [viewGallery.name, viewGallery.path, viewGallery.parent, roles],
  [viewSignIn.name, viewSignIn.path, viewSignIn.parent, roles],
  [viewSignUp.name, viewSignUp.path, viewSignUp.parent, roles],
  [viewProfile.name, viewProfile.path, viewProfile.parent, ["Owner","Admin","Member"]],
  [viewBrand.name, viewBrand.path, viewBrand.parent, roles],
  [viewNotification.name, viewNotification.path, viewNotification.parent, roles],
  [viewNavigation.name, viewNavigation.path, viewNavigation.parent, roles],
  [viewActivity.name, viewActivity.path, viewActivity.parent, roles],
  [viewSlotManagement.name, viewSlotManagement.path, viewSlotManagement.parent, roles],
  [viewContentService.name, viewContentService.path, viewContentService.parent, roles],
  [viewContentProduct.name, viewContentProduct.path, viewContentProduct.parent, roles],
  [viewContentTechnician.name, viewContentTechnician.path, viewContentTechnician.parent, roles],
  [viewContentWorkshop.name, viewContentWorkshop.path, viewContentWorkshop.parent, roles],
  [viewImage.name, viewImage.path, viewImage.parent, roles],
  [viewVideo.name, viewVideo.path, viewVideo.parent, roles],
  [viewIcon.name, viewIcon.path, viewIcon.parent, roles],
  [viewFile.name, viewFile.path, viewFile.parent, roles],
  [viewRegion.name, viewRegion.path, viewRegion.parent, roles],
  [viewLanguage.name, viewLanguage.path, viewLanguage.parent, roles],
  [viewTheme.name, viewTheme.path, viewTheme.parent, roles],
  [viewColor.name, viewColor.path, viewColor.parent, roles],
  [viewUser.name, viewUser.path, viewUser.parent, ["Owner","Admin"]],
  [viewRole.name, viewRole.path, viewRole.parent, ["Owner","Admin"]],
  [viewPermission.name, viewPermission.path, viewPermission.parent, ["Owner","Admin"]]
];
