import React from "react";
import {Navigate,Route,Routes,useLocation} from "react-router-dom";
import {Navigation,DashboardNavigation} from "../components/navigation/index.jsx";
import {AuthenticationGuard} from "../components/authentication-guard/index.jsx";
import {RoleBasedView} from "../components/role-based-view/index.jsx";
import {PermissionGuard} from "../components/permission-guard/index.jsx";
import {PageSkeleton} from "../components/page-skeleton/index.jsx";
import {useAuth} from "../services/authentication.js";
import {HomeOverview} from "../pages/home/overview.jsx";
import {HomeList} from "../pages/home/list.jsx";
import {HomeDetail} from "../pages/home/detail.jsx";
import {Login} from "../pages/account/login.jsx";
import {Profile} from "../pages/account/profile.jsx";
import {DashboardOverview} from "../pages/dashboard/general/overview.jsx";
import {Customization} from "../pages/dashboard/general/customization.jsx";
import {Preference} from "../pages/dashboard/general/preference.jsx";
import {Settings} from "../pages/dashboard/general/settings.jsx";
import {Audits} from "../pages/dashboard/general/audits.jsx";
import {ContentEntityPage} from "../pages/dashboard/content/entities.jsx";
import {RelationPage} from "../pages/dashboard/content/relation.jsx";
import {WorkshopPage} from "../pages/dashboard/content/workshop.jsx";
import {TechnicianPage} from "../pages/dashboard/content/technician.jsx";
import {ContactPage} from "../pages/dashboard/content/contact.jsx";
import {MediaPage} from "../pages/dashboard/content/media.jsx";
import {UserPage} from "../pages/dashboard/administration/user.jsx";
import {RolePage} from "../pages/dashboard/administration/role.jsx";
import {PermissionPage} from "../pages/dashboard/administration/permission.jsx";

function AccountDefault(){
 const{user,loading}=useAuth();
 if(loading)return <main className="page-shell"><div className="skeleton-card"/></main>;
 return <Navigate to={user?"/account/profile":"/account/login"} replace/>;
}
function LoginRoute(){
 const{user,role,loading}=useAuth(),location=useLocation();
 if(loading)return <PageSkeleton variant="profile"/>;
 if(user){
  const requested=location.state?.from;
  const destination=requested?.startsWith("/dashboard")&&!["Owner","Admin"].includes(role)?"/account/profile":requested||"/account/profile";
  return <Navigate to={destination} replace/>;
 }
 return <Login/>;
}
function DashboardRoute({children,permission}){
 return <AuthenticationGuard><RoleBasedView allow={["Owner","Admin"]}><PermissionGuard permission={permission}><DashboardNavigation/>{children}</PermissionGuard></RoleBasedView></AuthenticationGuard>;
}
export function AppRoutes(){
 return <><Navigation/><Routes>
  <Route path="/" element={<Navigate to="/home/overview" replace/>}/>
  <Route path="/home" element={<Navigate to="/home/overview" replace/>}/>
  <Route path="/home/overview" element={<HomeOverview/>}/>
  <Route path="/home/list" element={<HomeList/>}/>
  <Route path="/home/detail" element={<HomeDetail/>}/>

  <Route path="/account" element={<AccountDefault/>}/>
  <Route path="/account/login" element={<LoginRoute/>}/>
  <Route path="/account/profile" element={<AuthenticationGuard><Profile/></AuthenticationGuard>}/>

  <Route path="/dashboard" element={<Navigate to="/dashboard/general/overview" replace/>}/>
  <Route path="/dashboard/general/overview" element={<DashboardRoute permission="dashboard"><DashboardOverview/></DashboardRoute>}/>
  <Route path="/dashboard/general/customization" element={<DashboardRoute permission="customizations"><Customization/></DashboardRoute>}/>
  <Route path="/dashboard/general/preference" element={<DashboardRoute permission="preferences"><Preference/></DashboardRoute>}/>
  <Route path="/dashboard/general/settings" element={<DashboardRoute permission="settings"><Settings/></DashboardRoute>}/>
  <Route path="/dashboard/general/audits" element={<DashboardRoute permission="audits"><Audits/></DashboardRoute>}/>

  <Route path="/dashboard/content/what-we-do" element={<DashboardRoute permission="content.what_we_do"><ContentEntityPage entityType="what_we_do" title="What We Do"/></DashboardRoute>}/>
  <Route path="/dashboard/content/related-products" element={<DashboardRoute permission="content.related_products"><ContentEntityPage entityType="related_products" title="Related Products"/></DashboardRoute>}/>
  <Route path="/dashboard/content/our-services" element={<DashboardRoute permission="content.our_services"><ContentEntityPage entityType="our_services" title="Our Services"/></DashboardRoute>}/>
  <Route path="/dashboard/content/our-products" element={<DashboardRoute permission="content.our_products"><ContentEntityPage entityType="our_products" title="Our Products"/></DashboardRoute>}/>
  <Route path="/dashboard/content/contact" element={<DashboardRoute permission="content.contact"><ContactPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/photos" element={<DashboardRoute permission="content.media"><MediaPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/videos" element={<DashboardRoute permission="content.media"><MediaPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/icons" element={<DashboardRoute permission="content.media"><MediaPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/relation" element={<DashboardRoute permission="content.relation"><RelationPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/technician" element={<DashboardRoute permission="content.technician"><TechnicianPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/workshop" element={<DashboardRoute permission="content.workshop"><WorkshopPage/></DashboardRoute>}/>

  <Route path="/dashboard/administration/permission" element={<DashboardRoute permission="permissions"><PermissionPage/></DashboardRoute>}/>
  <Route path="/dashboard/administration/role" element={<DashboardRoute permission="roles"><RolePage/></DashboardRoute>}/>
  <Route path="/dashboard/administration/user" element={<DashboardRoute permission="users"><UserPage/></DashboardRoute>}/>
  <Route path="*" element={<main className="page-shell"><section className="card"><h1>Not found</h1><p>The requested page does not exist.</p></section></main>}/>
 </Routes></>;
}
