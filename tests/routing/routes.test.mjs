import test from 'node:test';
import assert from 'node:assert/strict';
import {pageNames} from '../../src/pages/index.js';
import {normalizeInternalRoute,currentRoute,resolveRoutePath} from '../../src/functions/routing.js';
import {resolvePageAccess,resolveTargetAccess,canOpenPage} from '../../src/functions/security.js';
test('only the 34 approved Notion Page routes are routable',()=>{
 assert.equal(pageNames.length,34);assert.equal(new Set(pageNames).size,34);
 for(const p of ['home','service-list','product-list','workshop-list','technician-list','gallery-grid','service-detail','product-detail','workshop-detail','technician-detail','gallery-detail','sign-in','sign-up','reset-password','profile','dashboard','relation','service','product','workshop','technician','gallery','contact','navigation','notification','region','language','theme','color','user','role','permission','brand','activity-log'])assert.ok(pageNames.includes(p),p);
});
test('Root resolves to Home and each Page has one direct slug route',()=>{
 assert.deepEqual(resolveRoutePath(''),{page:'home',path:''});for(const p of pageNames)assert.deepEqual(resolveRoutePath(p),{page:p,path:p});assert.equal(normalizeInternalRoute('service-list',pageNames),'service-list');assert.equal(normalizeInternalRoute('account/sign-in',pageNames),'');assert.equal(normalizeInternalRoute('unknown',pageNames),'');assert.equal(normalizeInternalRoute('home?next=evil',pageNames),'');
});
test('unknown URLs use the system Not Found state, not an invented Page',()=>{
 const original=globalThis.location;try{globalThis.location={pathname:'/3btechhub/not-a-page'};assert.deepEqual(currentRoute(),{page:'not-found',path:'not-a-page'});}finally{if(original===undefined)delete globalThis.location;else globalThis.location=original;}
});
test('public, member and restricted management access are distinct',()=>{
 assert.equal(canOpenPage('Visitor','home'),true);assert.equal(canOpenPage('Visitor','sign-in'),true);assert.equal(canOpenPage('Visitor','service-list'),true);assert.equal(canOpenPage('Visitor','profile'),false);assert.equal(canOpenPage('Member','profile'),true);assert.equal(canOpenPage('Member','dashboard'),true);assert.equal(canOpenPage('Admin','notification'),true);assert.equal(canOpenPage('Admin','permission'),false);assert.equal(canOpenPage('Owner','permission'),true);
});
test('unauthenticated protected routes redirect to Sign In; unauthorized roles are denied',()=>{
 assert.deepEqual(resolvePageAccess(false,'profile','Visitor'),{page:'sign-in',redirect:'sign-in'});assert.deepEqual(resolvePageAccess(false,'home','Visitor'),{page:'home',redirect:null});assert.deepEqual(resolvePageAccess(true,'permission','Admin'),{page:'permission-denied',redirect:'permission-denied'});assert.deepEqual(resolvePageAccess(true,'permission','Owner'),{page:'permission',redirect:null});assert.deepEqual(resolveTargetAccess(false,'dashboard',null,'Visitor'),{page:'sign-in',redirect:'sign-in'});
});

test('Detail Page routes accept one safe item slug while preserving the 34 Page inventory',()=>{
 assert.deepEqual(resolveRoutePath('service-detail/led-tv'),{page:'service-detail',slug:'led-tv',path:'service-detail/led-tv'});
 assert.deepEqual(resolveRoutePath('product-detail/phone-cover'),{page:'product-detail',slug:'phone-cover',path:'product-detail/phone-cover'});
 assert.equal(normalizeInternalRoute('gallery-detail/photo-01',pageNames),'gallery-detail/photo-01');
 assert.equal(normalizeInternalRoute('service-detail/../home',pageNames),'');
 assert.equal(normalizeInternalRoute('service-list/led-tv',pageNames),'');
});

test('internal navigation saves the current scroll position and initializes the next history entry at the top',async()=>{
 const {navigate}=await import('../../src/functions/routing.js');
 const previous={history:globalThis.history,location:globalThis.location,window:globalThis.window,PopStateEvent:globalThis.PopStateEvent};
 let replaced=null,pushed=null,dispatched=null;
 globalThis.history={state:{entry:'current'},replaceState(state,_title,url){replaced={state,url};this.state=state;},pushState(state,_title,url){pushed={state,url};this.state=state;}};
 globalThis.location={href:'https://example.test/3btechhub/home'};
 globalThis.window={scrollY:640,dispatchEvent(event){dispatched=event;}};
 globalThis.PopStateEvent=class{constructor(type,init){this.type=type;this.state=init?.state;}};
 try{
  navigate('service-list');
  assert.equal(replaced.state.__3bScrollY,640);
  assert.equal(pushed.state.__3bScrollY,0);
  assert.equal(pushed.url,'/3btechhub/service-list');
  assert.equal(dispatched.state,pushed.state);
 }finally{
  for(const [key,value] of Object.entries(previous)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}
 }
});
test('Back/Forward restoration waits for route rendering before restoring saved scroll',async()=>{
 const {restoreScrollAfterRoute}=await import('../../src/app/lifecycle.js');
 const previous={window:globalThis.window,requestAnimationFrame:globalThis.requestAnimationFrame};
 let rendered=false,restored=null;
 globalThis.window={scrollTo(x,y){restored={x,y};}};
 globalThis.requestAnimationFrame=callback=>callback();
 try{
  await restoreScrollAfterRoute({state:{__3bScrollY:725}},async()=>{rendered=true;});
  assert.equal(rendered,true);
  assert.deepEqual(restored,{x:0,y:725});
 }finally{
  for(const [key,value] of Object.entries(previous)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}
 }
});

test('refresh restoration reuses the current history entry and continuously saves scroll position',async()=>{
 const {initializeScrollRestoration}=await import('../../src/app/lifecycle.js');
 const previous={history:globalThis.history,location:globalThis.location,window:globalThis.window,requestAnimationFrame:globalThis.requestAnimationFrame};
 let frame=null,listener=null,removed=false,restored=null;
 globalThis.history={state:{__3bScrollY:580},scrollRestoration:'auto',replaceState(state){this.state=state;}};
 globalThis.location={href:'https://example.test/3btechhub/service-list',pathname:'/3btechhub/service-list',hash:''};
 globalThis.window={scrollY:580,scrollTo(x,y){restored={x,y};},addEventListener(name,fn){if(name==='scroll')listener=fn;},removeEventListener(name){if(name==='scroll')removed=true;}};
 globalThis.requestAnimationFrame=callback=>{frame=callback;};
 try{
  const cleanup=initializeScrollRestoration();
  assert.equal(history.scrollRestoration,'manual');
  assert.equal(frame instanceof Function,true);
  frame();
  assert.deepEqual(restored,{x:0,y:580});
  window.scrollY=810;listener();assert.equal(frame instanceof Function,true);frame();
  assert.equal(history.state.__3bScrollY,810);
  cleanup();assert.equal(removed,true);
 }finally{
  for(const [key,value] of Object.entries(previous)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}
 }
});
test('same-page anchor restoration targets the anchor instead of resetting to the top',async()=>{
 const {restoreAnchorTarget}=await import('../../src/app/lifecycle.js');
 const previous={document:globalThis.document,requestAnimationFrame:globalThis.requestAnimationFrame};
 let scrolled=false;
 globalThis.document={getElementById(id){return id==='contact-section'?{scrollIntoView(){scrolled=true;}}:null;}};
 globalThis.requestAnimationFrame=callback=>callback();
 try{
  assert.equal(restoreAnchorTarget('#contact-section'),true);
  assert.equal(scrolled,true);
  assert.equal(restoreAnchorTarget(''),false);
 }finally{
  for(const [key,value] of Object.entries(previous)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}
 }
});
