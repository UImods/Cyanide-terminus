(function () {
'use strict';
function say(m){try{log('[RecentDock] '+String(m));}catch(e){}}
function cls(n){try{return r_class(n);}catch(e){return 0;}}
function isPtr(v){return v!==null&&v!==undefined&&v!==0&&v!=='0'&&v!=='0x0';}
function ns(s){try{return r_nsstr(String(s));}catch(e){return 0;}}
function msgM(obj,sel,a1,a2,a3,a4){if(!isPtr(obj))return 0;try{return r_msg2_main(obj,sel,a1||0,a2||0,a3||0,a4||0);}catch(e){return 0;}}
function responds(obj,sel){if(!isPtr(obj))return false;try{return typeof r_responds==='function'?r_responds(obj,sel)!=0:false;}catch(e){return false;}}
function intVal(v){if(typeof v==='string'){var n=parseInt(v,16);return isFinite(n)?(n|0):0;}var m=Number(v);return isFinite(m)?(m|0):0;}
function objcStr(p,max){if(!isPtr(p))return '';var len=intVal(msgM(p,'length'));if(!(len>0))return '';var n=Math.min(len,max||120),out='';for(var i=0;i<n;i++)out+=String.fromCharCode(intVal(msgM(p,'characterAtIndex:',i))&0xffff);return out;}
function countOf(a){return isPtr(a)?intVal(msgM(a,'count')):-1;}
function try0(o,s){return (isPtr(o)&&responds(o,s))?msgM(o,s):0;}
function num(n){return msgM(cls('NSNumber'),'numberWithInt:',n);}
function kvcNum(o,k,v){if(!responds(o,k)||!responds(o,'setValue:forKey:'))return 0;var n=msgM(msgM(cls('NSNumber'),'alloc'),'initWithDouble:',dblBits(v));if(!isPtr(n))return 0;msgM(o,'setValue:forKey:',n,ns(k));return 1;}
function parseNum(v){var m=String(v).match(/-?\d+(?:\.\d+)?/);return m?parseFloat(m[0]):0;}
function dblBits(x){var buf=new ArrayBuffer(8),dv=new DataView(buf);dv.setFloat64(0,x,true);var lo=dv.getUint32(0,true),hi=dv.getUint32(4,true);return '0x'+('00000000'+hi.toString(16)).slice(-8)+('00000000'+lo.toString(16)).slice(-8);}
function val(o,k,max){if(!responds(o,k)||!responds(o,'valueForKey:'))return 'nil';var v=msgM(o,'valueForKey:',ns(k));if(!isPtr(v))return 'nil';return objcStr(msgM(v,'description'),max||70);}
function icsOf(o){return val(o,'iconContentScale',20);}
function afOf(o){return val(o,'automaticallyAdjustsLayoutMetricsToFit',10);}
function layoutListsOnly(userList,recentList){var lists=[userList,recentList];for(var i=0;i<lists.length;i++){var l=lists[i];if(!isPtr(l))continue;if(responds(l,'setIconsNeedLayout'))msgM(l,'setIconsNeedLayout');if(responds(l,'layoutIconsIfNeeded'))msgM(l,'layoutIconsIfNeeded');if(responds(l,'layoutIconsNow'))msgM(l,'layoutIconsNow');if(responds(l,'setNeedsLayout'))msgM(l,'setNeedsLayout');if(responds(l,'layoutIfNeeded'))msgM(l,'layoutIfNeeded');}}
function layoutViewsOnly(dockView,fdc,platter){var views=[platter,msgM(fdc,'view'),dockView];for(var i=0;i<views.length;i++){var v=views[i];if(!isPtr(v))continue;if(responds(v,'setNeedsLayout'))msgM(v,'setNeedsLayout');if(responds(v,'layoutIfNeeded'))msgM(v,'layoutIfNeeded');}}
function updPlatter(dockView){if(responds(dockView,'updateMainPlatterMetrics'))msgM(dockView,'updateMainPlatterMetrics');}
function relayoutDock(dockView,fdc,userList,recentList,platter){updPlatter(dockView);layoutListsOnly(userList,recentList);layoutViewsOnly(dockView,fdc,platter);updPlatter(dockView);layoutViewsOnly(dockView,fdc,platter);}
function report(tag,dockView,platter,userList,recentList,argSm,argSvc){var o=[tag+' dv='+val(dockView,'frame',50)+' ics='+icsOf(dockView)+' pl='+val(platter,'frame',50)];o.push(tag+' ul='+val(userList,'frame',50)+' ics='+icsOf(userList)+' sp='+val(userList,'iconSpacing',20)+' af='+afOf(userList));o.push(tag+' rl='+val(recentList,'frame',50)+' ics='+icsOf(recentList)+' sp='+val(recentList,'iconSpacing',20)+' af='+afOf(recentList));o.push(tag+' ulm='+val(try0(userList,'layoutMetrics'),'description',300));o.push(tag+' cnt rlN='+countOf(try0(recentList,'subviews'))+' svcRecs='+val(argSvc,'numberOfRecents',10)+' smRec='+val(argSm,'recentsEnabled',10));for(var q=0;q<o.length;q++)say(o[q]);}
var seen={},out=[],applied=0;
function applyDock(fdc,tag){
if(!isPtr(fdc)){out.push(tag+' fdc=nil');return;}
if(responds(fdc,'loadViewIfNeeded'))msgM(fdc,'loadViewIfNeeded');
var svc=try0(fdc,'suggestionsViewController');
var sm=isPtr(svc)?try0(svc,'suggestionsModel'):0;
var rc=isPtr(sm)?try0(sm,'recentsController'):0;
var dockView=try0(fdc,'dockView');if(!isPtr(dockView))dockView=try0(fdc,'floatingDockView');
var platter=isPtr(dockView)?try0(dockView,'mainPlatterView'):0;
var userList=try0(fdc,'userIconListView');if(!isPtr(userList)&&isPtr(dockView))userList=try0(dockView,'userIconListView');
var recentList=isPtr(svc)?try0(svc,'listView'):0;if(!isPtr(recentList))recentList=try0(fdc,'recentIconListView');if(!isPtr(recentList)&&isPtr(dockView))recentList=try0(dockView,'recentIconListView');
var divider=isPtr(dockView)?try0(dockView,'recentDividerView'):0;
if(!isPtr(sm)||!isPtr(svc)||!isPtr(dockView)||!isPtr(platter)||!isPtr(userList)||!isPtr(recentList)||!isPtr(divider)){say(tag+' missing');return;}
var key='m'+String(sm);if(seen[key]){out.push(tag+' shared');return;}seen[key]=true;
var defaults=try0(sm,'floatingDockDefaults');
if(isPtr(defaults)&&responds(defaults,'recentsEnabled')&&responds(defaults,'setRecentsEnabled:')){
if(intVal(try0(defaults,'recentsEnabled'))===0)msgM(defaults,'setRecentsEnabled:',1);
}
if(intVal(try0(sm,'recentsEnabled'))===0){
if(responds(sm,'setRecentsEnabled:'))msgM(sm,'setRecentsEnabled:',1);else if(responds(sm,'_setRecentsEnabled:'))msgM(sm,'_setRecentsEnabled:',1);
}
if(responds(sm,'setMaxSuggestions:'))msgM(sm,'setMaxSuggestions:',2);
if(responds(sm,'maxSuggestions')&&responds(sm,'setValue:forKey:'))msgM(sm,'setValue:forKey:',num(2),ns('maxSuggestions'));
if(responds(svc,'setNumberOfRecents:'))msgM(svc,'setNumberOfRecents:',2);
if(isPtr(rc)&&responds(rc,'setNumberOfRecents:'))msgM(rc,'setNumberOfRecents:',2);
if(responds(sm,'setMaximumNumberOfRecents:'))msgM(sm,'setMaximumNumberOfRecents:',2);
if(responds(sm,'setMaxRecents:'))msgM(sm,'setMaxRecents:',2);
if(isPtr(rc)&&responds(rc,'setDelegate:'))msgM(rc,'setDelegate:',sm);
var loc=try0(userList,'iconLocation');if(isPtr(loc)&&responds(recentList,'setIconLocation:'))msgM(recentList,'setIconLocation:',loc);
var subs=try0(divider,'subviews'),sc=countOf(subs),sepCls=cls('SBHFloatingDockSeparatorView'),nv=0,isNew=false;
for(var si=0;si<sc;si++){var sv=msgM(subs,'objectAtIndex:',si);if(isPtr(sv)&&isPtr(sepCls)&&responds(sv,'isKindOfClass:')&&intVal(msgM(sv,'isKindOfClass:',sepCls))!==0){nv=sv;continue;}msgM(sv,'setHidden:',1);}
if(!isPtr(nv)&&isPtr(sepCls)){nv=msgM(msgM(sepCls,'alloc'),'initWithFrame:',0);if(isPtr(nv))isNew=true;}
if(isPtr(nv)){
if(isNew){msgM(nv,'setTranslatesAutoresizingMaskIntoConstraints:',0);msgM(divider,'addSubview:',nv);}
else msgM(nv,'setHidden:',0);
if(isNew||countOf(try0(nv,'constraints'))===0){
var cw=msgM(msgM(nv,'widthAnchor'),'constraintEqualToAnchor:multiplier:',msgM(divider,'widthAnchor'),dblBits(0.6667));
var ch=msgM(msgM(nv,'heightAnchor'),'constraintEqualToAnchor:multiplier:',msgM(divider,'heightAnchor'),dblBits(0.6667));
var cwMin=msgM(msgM(nv,'widthAnchor'),'constraintGreaterThanOrEqualToConstant:',dblBits(1.0));
var chMin=msgM(msgM(nv,'heightAnchor'),'constraintGreaterThanOrEqualToConstant:',dblBits(1.0));
var ccx=msgM(msgM(nv,'centerXAnchor'),'constraintEqualToAnchor:',msgM(divider,'centerXAnchor'));
var ccy=msgM(msgM(nv,'centerYAnchor'),'constraintEqualToAnchor:',msgM(divider,'centerYAnchor'));
if(isPtr(cw))msgM(cw,'setActive:',1);if(isPtr(ch))msgM(ch,'setActive:',1);if(isPtr(cwMin))msgM(cwMin,'setActive:',1);if(isPtr(chMin))msgM(chMin,'setActive:',1);if(isPtr(ccx))msgM(ccx,'setActive:',1);if(isPtr(ccy))msgM(ccy,'setActive:',1);
}
}
if(responds(sm,'_reloadRecentsAndSuggestions'))msgM(sm,'_reloadRecentsAndSuggestions');
if(isPtr(rc)&&responds(rc,'setDelegate:'))msgM(rc,'setDelegate:',sm);
if(responds(recentList,'layoutIconsNow'))msgM(recentList,'layoutIconsNow');
if(responds(svc,'_didChangeNumberOfIcons'))msgM(svc,'_didChangeNumberOfIcons');
var uF=val(userList,'frame',80),isHoriz=false;var mF=String(uF).match(/-?\d+(?:\.\d+)?/g);if(mF&&mF.length>=4)isHoriz=parseFloat(mF[2])>parseFloat(mF[3]);
var oriFix=0,cols=intVal(try0(recentList,'iconColumnsForCurrentOrientation'));
if(!isHoriz&&cols!==1&&responds(recentList,'setOrientation:')){msgM(recentList,'setOrientation:',intVal(try0(userList,'orientation')));oriFix=1;}
if(isPtr(nv))msgM(divider,'layoutIfNeeded');
relayoutDock(dockView,fdc,userList,recentList,platter);
var ics0=parseNum(icsOf(dockView));if(!(ics0>0.05&&ics0<2.0))ics0=0.9473684210526316;
var target=ics0*0.84;
var afApi=responds(userList,'setAutomaticallyAdjustsLayoutMetricsToFit:')?1:0;
say(tag+' T0 afApi='+afApi+' ics0='+ics0+' target='+target);
report(tag+' T0',dockView,platter,userList,recentList,sm,svc);
if(afApi){msgM(userList,'setAutomaticallyAdjustsLayoutMetricsToFit:',0);msgM(recentList,'setAutomaticallyAdjustsLayoutMetricsToFit:',0);}
var kU=kvcNum(userList,'iconContentScale',target);
var kR=kvcNum(recentList,'iconContentScale',target);
say(tag+' T1 set af='+afOf(userList)+'/'+afOf(recentList)+' k='+kU+'/'+kR+' ics='+icsOf(userList)+'/'+icsOf(recentList));
layoutListsOnly(userList,recentList);
report(tag+' T1a',dockView,platter,userList,recentList,sm,svc);
layoutViewsOnly(dockView,fdc,platter);
report(tag+' T1b',dockView,platter,userList,recentList,sm,svc);
updPlatter(dockView);layoutViewsOnly(dockView,fdc,platter);
report(tag+' T1c',dockView,platter,userList,recentList,sm,svc);
if(afApi){msgM(userList,'setAutomaticallyAdjustsLayoutMetricsToFit:',0);msgM(recentList,'setAutomaticallyAdjustsLayoutMetricsToFit:',0);}
var kD=kvcNum(dockView,'iconContentScale',target);
kvcNum(userList,'iconContentScale',target);kvcNum(recentList,'iconContentScale',target);
say(tag+' T2 set kD='+kD+' ics dv/ul/rl='+icsOf(dockView)+'/'+icsOf(userList)+'/'+icsOf(recentList));
layoutListsOnly(userList,recentList);
report(tag+' T2a',dockView,platter,userList,recentList,sm,svc);
layoutViewsOnly(dockView,fdc,platter);
report(tag+' T2b',dockView,platter,userList,recentList,sm,svc);
updPlatter(dockView);layoutViewsOnly(dockView,fdc,platter);
report(tag+' T2c',dockView,platter,userList,recentList,sm,svc);
applied++;
say('oriFix='+oriFix);
}
var app=msgM(cls('UIApplication'),'sharedApplication');
var set=isPtr(app)&&responds(app,'connectedScenes')?msgM(app,'connectedScenes'):0;
var arr=isPtr(set)?msgM(set,'allObjects'):0;
var n=countOf(arr);out.push('scenes='+n);
for(var i=0;i<n&&i<8;i++){var scene=msgM(arr,'objectAtIndex:',i);if(!isPtr(scene))continue;var fdcOuter=try0(scene,'floatingDockController');var fdc=try0(fdcOuter,'floatingDockViewController');if(!isPtr(fdc)&&isPtr(fdcOuter))fdc=fdcOuter;if(!isPtr(fdc)){out.push('S'+i+' no-fdc');continue;}applyDock(fdc,'S'+i);}
if(applied===0){var mgr=try0(msgM(cls('SBIconController'),'sharedInstance'),'iconManager');var fdc0=try0(mgr,'floatingDockViewController');if(isPtr(fdc0))applyDock(fdc0,'MGR');}
out.push('applied='+applied);
for(var li=0;li<out.length;li++)say('O'+(li+1)+' '+out[li]);
say('DONE');
})();
