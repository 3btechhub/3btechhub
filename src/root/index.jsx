import React from "react";
import {Navigate,Route,Routes,useLocation} from "react-router-dom";
import {Navigation} from "../components/navigation/index.jsx";
import {AuthenticationGuard} from "../components/authentication-guard/index.jsx";
import {RoleBasedView} from "../components/role-based-view/index.jsx";
import {PermissionGuard} from "../components/permission-guard/index.jsx";
import {PageSkeleton} from "../components/page-skeleton/index.jsx";
import {useAuth} from "../services/authentication.js";
import {Home} from "../pages/home.jsx";
import {List} from "../pages/list.jsx";
import {Detail} from "../pages/detail.jsx";
import {Login} from "../pages/login.jsx";
import {CreateAccount} from "../pages/create-account.jsx";
import {Profile} from "../pages/profile.jsx";
import {Dashboard} from "../pages/dashboard.jsx";

function LoginRoute(){
 const{user,role,loading}=useAuth(),location=useLocation();
 if(loading)return <PageSkeleton variant="login"/>;
 if(user){
  if(role==="Visitor")return <Navigate to="/" replace/>;
  const requested=location.state?.from;
  const destination=requested?.startsWith("/dashboard")&&![ "Owner","Admin"].includes(role)?"/profile":requested||"/profile";
  return <Navigate to={destination} replace/>;
 }
 return <Login/>;
}
function DashboardRoute({children}){
 return <AuthenticationGuard><RoleBasedView allow={["Owner","Admin"]}><PermissionGuard permission="dashboard">{children}</PermissionGuard></RoleBasedView></AuthenticationGuard>;
}
export function AppRoutes(){
 return <><Navigation/><Routes>
  <Route path="/" element={<Home/>}/>
  <Route path="/list" element={<List/>}/>
  <Route path="/detail" element={<Detail/>}/>
  <Route path="/login" element={<LoginRoute/>}/>
  <Route path="/create-account" element={<CreateAccount/>}/>
  <Route path="/profile" element={<AuthenticationGuard><PermissionGuard permission="account.profile"><Profile/></PermissionGuard></AuthenticationGuard>}/>
  <Route path="/dashboard" element={<DashboardRoute><Dashboard/></DashboardRoute>}/>
  <Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes></>;
}