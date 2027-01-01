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
function relayoutDock(dockView,fdc,userList,recentList,platter){var fdcView=msgM(fdc,'view');if(responds(dockView,'updateMainPlatterMetrics'))msgM(dockView,'updateMainPlatterMetrics');var lists=[userList,recentList];for(var i=0;i<lists.length;i++){var l=lists[i];if(!isPtr(l))continue;if(responds(l,'setIconsNeedLayout'))msgM(l,'setIconsNeedLayout');if(responds(l,'layoutIconsIfNeeded'))msgM(l,'layoutIconsIfNeeded');if(responds(l,'layoutIconsNow'))msgM(l,'layoutIconsNow');}var views=[dockView,fdcView,platter];for(var j=0;j<views.length;j++){var vw=views[j];if(!isPtr(vw))continue;if(responds(vw,'setNeedsLayout'))msgM(vw,'setNeedsLayout');if(responds(vw,'layoutIfNeeded'))msgM(vw,'layoutIfNeeded');}if(responds(dockView,'updateMainPlatterMetrics'))msgM(dockView,'updateMainPlatterMetrics');if(responds(dockView,'setNeedsLayout'))msgM(dockView,'setNeedsLayout');if(responds(dockView,'layoutIfNeeded'))msgM(dockView,'layoutIfNeeded');}
function report(dockView,platter,userList,recentList,argSm,argSvc){var o=['RD-DIAG v11-ics'];o.push('dv fr='+val(dockView,'frame',70)+' ics='+icsOf(dockView));o.push('pl fr='+val(platter,'frame',70));o.push('ul fr='+val(userList,'frame',70)+' ics='+icsOf(userList)+' sp='+val(userList,'iconSpacing',20));o.push('rl fr='+val(recentList,'frame',70)+' ics='+icsOf(recentList)+' sp='+val(recentList,'iconSpacing',20));o.push('cnt smMax='+val(argSm,'maxSuggestions',20)+' svcRecs='+val(argSvc,'numberOfRecents',20)+' smRec='+val(argSm,'recentsEnabled',10)+' defRec='+val(try0(argSm,'floatingDockDefaults'),'recentsEnabled',10)+' rlN='+countOf(try0(recentList,'subviews')));var lu=try0(userList,'layout'),lr=try0(recentList,'layout');o.push('ulay='+val(lu,'iconImageInfo',110));o.push('rlay='+val(lr,'iconImageInfo',110));var lum=try0(userList,'layoutMetrics');o.push('ulm='+val(lum,'description',220));var us=try0(userList,'subviews'),uf=countOf(us)>0?msgM(us,'objectAtIndex:',0):0;o.push('uic fr='+val(uf,'frame',60)+' ics='+icsOf(uf));var rs=try0(recentList,'subviews'),rf=countOf(rs)>0?msgM(rs,'objectAtIndex:',0):0;o.push('ric fr='+val(rf,'frame',60)+' ics='+icsOf(rf));o.push('api ics='+(responds(dockView,'setIconContentScale:')?1:0)+' setInfo='+(responds(dockView,'setIconImageInfo:')?1:0)+' _info='+(responds(dockView,'_iconImageInfo')?1:0)+' padSet='+(responds(dockView,'setPaddingEdgeInsets:')?1:0)+' pvm='+(responds(dockView,'setPlatterVerticalMargin:')?1:0)+' upd='+(responds(dockView,'updateMainPlatterMetrics')?1:0)+' lm='+(responds(userList,'layoutMetrics')?1:0));for(var q=0;q<o.length;q++)say(o[q]);}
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
var ics0=parseNum(icsOf(dockView));var icsT=ics0>0?ics0*0.84:0.7956;
report(dockView,platter,userList,recentList,sm,svc);
var k1=kvcNum(dockView,'iconContentScale',icsT);var k2=kvcNum(userList,'iconContentScale',icsT);var k3=kvcNum(recentList,'iconContentScale',icsT);
say('ICS set k='+k1+'/'+k2+'/'+k3+' from='+ics0+' to='+icsT);
relayoutDock(dockView,fdc,userList,recentList,platter);
say('ICS after dv='+icsOf(dockView)+' ul='+icsOf(userList)+' rl='+icsOf(recentList));
say('ICS frame pl='+val(platter,'frame',70)+' ul='+val(userList,'frame',70)+' rl='+val(recentList,'frame',70));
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
