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
import {Settings} from "../pages/dashboard/general/settings.jsx";
import {Audits} from "../pages/dashboard/general/audits.jsx";
import {ContentEntityPage} from "../pages/dashboard/content/entities.jsx";
import {WorkshopPage} from "../pages/dashboard/content/workshop.jsx";
import {TechnicianPage} from "../pages/dashboard/content/technician.jsx";
import {MediaPage} from "../pages/dashboard/content/media.jsx";
import {RegionPage} from "../pages/dashboard/general/region.jsx";
import {LanguagePage} from "../pages/dashboard/general/language.jsx";
import {ThemePage} from "../pages/dashboard/general/theme.jsx";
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
  <Route path="/dashboard/general/audits" element={<DashboardRoute permission="audits"><Audits/></DashboardRoute>}/>
  <Route path="/dashboard/general/media" element={<DashboardRoute permission="content.media"><MediaPage/></DashboardRoute>}/>
  <Route path="/dashboard/general/icon" element={<DashboardRoute permission="content.media"><MediaPage/></DashboardRoute>}/>
  <Route path="/dashboard/general/region" element={<DashboardRoute permission="regions"><RegionPage/></DashboardRoute>}/>
  <Route path="/dashboard/general/language" element={<DashboardRoute permission="settings"><LanguagePage/></DashboardRoute>}/>
  <Route path="/dashboard/general/theme" element={<DashboardRoute permission="settings"><ThemePage/></DashboardRoute>}/>
  <Route path="/dashboard/general/settings" element={<DashboardRoute permission="settings"><Settings/></DashboardRoute>}/>

  <Route path="/dashboard/content/service" element={<DashboardRoute permission="content.what_we_do"><ContentEntityPage entityType="what_we_do" title="Service"/></DashboardRoute>}/>
  <Route path="/dashboard/content/product" element={<DashboardRoute permission="content.related_products"><ContentEntityPage entityType="related_products" title="Product"/></DashboardRoute>}/>
  <Route path="/dashboard/content/workshop" element={<DashboardRoute permission="content.workshop"><WorkshopPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/technician" element={<DashboardRoute permission="content.technician"><TechnicianPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/gallery" element={<DashboardRoute permission="content.media"><MediaPage/></DashboardRoute>}/>

  <Route path="/dashboard/administration/permission" element={<DashboardRoute permission="permissions"><PermissionPage/></DashboardRoute>}/>
  <Route path="/dashboard/administration/role" element={<DashboardRoute permission="roles"><RolePage/></DashboardRoute>}/>
  <Route path="/dashboard/administration/user" element={<DashboardRoute permission="users"><UserPage/></DashboardRoute>}/>
  <Route path="*" element={<main className="page-shell"><section className="card"><h1>Not found</h1><p>The requested page does not exist.</p></section></main>}/>
 </Routes></>;
}
