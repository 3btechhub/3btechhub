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
import {CreateAccount} from "../pages/account/create-account.jsx";
import {Profile} from "../pages/account/profile.jsx";
import {DashboardOverview} from "../pages/dashboard/general/overview.jsx";
import {SettingPage} from "../pages/dashboard/general/setting.jsx";
import {AuditPage} from "../pages/dashboard/general/audit.jsx";
import {ContentEntityPage} from "../pages/dashboard/content/entities.jsx";
import {WorkshopPage} from "../pages/dashboard/content/workshop.jsx";
import {TechnicianPage} from "../pages/dashboard/content/technician.jsx";
import {MediaPage} from "../pages/dashboard/general/media.jsx";
import {RegionPage} from "../pages/dashboard/general/region.jsx";
import {LanguagePage} from "../pages/dashboard/general/language.jsx";
import {ThemePage} from "../pages/dashboard/general/theme.jsx";
import {UserPage} from "../pages/dashboard/administration/user.jsx";
import {RolePage} from "../pages/dashboard/administration/role.jsx";
import {PermissionPage} from "../pages/dashboard/administration/permission.jsx";
import {ProductCategoryPage} from "../pages/dashboard/content/product-category.jsx";
import {ContactPage} from "../pages/dashboard/content/contact.jsx";

function AccountDefault(){
 const{user,role,loading}=useAuth();
 if(loading)return <main className="page-shell"><div className="skeleton-card"/></main>;
 return <Navigate to={user?(role==="Visitor"?"/home/overview":"/account/profile"):"/account/login"} replace/>;
}
function LoginRoute(){
 const{user,role,loading}=useAuth(),location=useLocation();
 if(loading)return <PageSkeleton variant="profile"/>;
 if(user){
  if(role==="Visitor")return <Navigate to="/home/overview" replace/>;
  const requested=location.state?.from;
  const destination=requested?.startsWith("/dashboard")&&![ "Owner","Admin"].includes(role)?"/account/profile":requested||"/account/profile";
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
  <Route path="/what-we-do" element={<Navigate to="/home/list?type=service" replace/>}/>
  <Route path="/product-category" element={<Navigate to="/home/list?type=product_category" replace/>}/>
  <Route path="/our-products" element={<Navigate to="/home/list?type=product" replace/>}/>
  <Route path="/workshops" element={<Navigate to="/home/list?type=workshop" replace/>}/>
  <Route path="/technicians" element={<Navigate to="/home/list?type=technician" replace/>}/>
  <Route path="/gallery" element={<Navigate to="/home/list?type=media" replace/>}/>

  <Route path="/account" element={<AccountDefault/>}/>
  <Route path="/account/login" element={<LoginRoute/>}/>
  <Route path="/account/create" element={<CreateAccount/>}/>
  <Route path="/account/profile" element={<AuthenticationGuard><PermissionGuard permission="account.profile"><Profile/></PermissionGuard></AuthenticationGuard>}/>
  <Route path="/login" element={<LoginRoute/>}/>
  <Route path="/create-account" element={<CreateAccount/>}/>
  <Route path="/profile" element={<AuthenticationGuard><PermissionGuard permission="account.profile"><Profile/></PermissionGuard></AuthenticationGuard>}/>

  <Route path="/dashboard" element={<Navigate to="/dashboard/overview" replace/>}/>
  <Route path="/dashboard/overview" element={<DashboardRoute permission="dashboard"><DashboardOverview/></DashboardRoute>}/>
  <Route path="/dashboard/general/audit" element={<DashboardRoute permission="audit"><AuditPage/></DashboardRoute>}/>
  <Route path="/dashboard/general/media" element={<DashboardRoute permission="content.media"><MediaPage/></DashboardRoute>}/>
  <Route path="/dashboard/general/icon" element={<DashboardRoute permission="content.icon"><MediaPage/></DashboardRoute>}/>
  <Route path="/dashboard/general/photo" element={<DashboardRoute permission="content.photo"><MediaPage/></DashboardRoute>}/>
  <Route path="/dashboard/general/video" element={<DashboardRoute permission="content.video"><MediaPage/></DashboardRoute>}/>
  <Route path="/dashboard/general/gallery" element={<Navigate to="/dashboard/content/gallery" replace/>}/>
  <Route path="/dashboard/general/region" element={<DashboardRoute permission="region"><RegionPage/></DashboardRoute>}/>
  <Route path="/dashboard/general/language" element={<DashboardRoute permission="language"><LanguagePage/></DashboardRoute>}/>
  <Route path="/dashboard/general/theme" element={<DashboardRoute permission="theme"><ThemePage/></DashboardRoute>}/>
  <Route path="/dashboard/general/setting" element={<DashboardRoute permission="setting"><SettingPage/></DashboardRoute>}/>

  <Route path="/dashboard/content/what-we-do" element={<DashboardRoute permission="content.service"><ContentEntityPage entityType="service" title="What We Do"/></DashboardRoute>}/>
  <Route path="/dashboard/content/service" element={<Navigate to="/dashboard/content/what-we-do" replace/>}/>
  <Route path="/dashboard/content/our-products" element={<DashboardRoute permission="content.product"><ContentEntityPage entityType="product" title="Our Products"/></DashboardRoute>}/>
  <Route path="/dashboard/content/product" element={<Navigate to="/dashboard/content/our-products" replace/>}/>
  <Route path="/dashboard/content/product-category" element={<DashboardRoute permission="content.product_category"><ProductCategoryPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/workshop" element={<DashboardRoute permission="content.workshop"><WorkshopPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/technician" element={<DashboardRoute permission="content.technician"><TechnicianPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/gallery" element={<DashboardRoute permission="content.gallery"><MediaPage/></DashboardRoute>}/>
  <Route path="/dashboard/content/contact" element={<DashboardRoute permission="content.contact"><ContactPage/></DashboardRoute>}/>

  <Route path="/dashboard/administration/permission" element={<DashboardRoute permission="permission"><PermissionPage/></DashboardRoute>}/>
  <Route path="/dashboard/administration/role" element={<DashboardRoute permission="role"><RolePage/></DashboardRoute>}/>
  <Route path="/dashboard/administration/user" element={<DashboardRoute permission="user"><UserPage/></DashboardRoute>}/>
  <Route path="*" element={<main className="page-shell"><section className="card"><h1>Not found</h1><p>The requested page does not exist.</p></section></main>}/>
 </Routes></>;
}