// This panel is mounted only in the installed phone app.
function PhoneMenus({config,state}) {
  const phone = globalThis.ShireMobile;
  const file = useRef(null);
  useEffect(()=>{
    const check = () => {
      if(document.hidden)return;
      phone.checkApp(config);
      if(config.code&&config.person)phone.check(config);
    };
    check();
    window.addEventListener('online',check);
    document.addEventListener('visibilitychange',check);
    return ()=>{
      document.removeEventListener('visibilitychange',check);
      window.removeEventListener('online',check);
    };
  },[config,phone]);
  async function importFile(e) {
    const selection=e.target.files?.[0];
    e.target.value='';
    if(selection)await phone.importMenu(selection);
  }
  return <details className="choice-card phone-menus" name="table-option">
    <summary>Menus on this phone <span>{state.pending?'A new menu is ready · ':''}{state.week}</span></summary>
    <p role="status" className="muted">{state.message}</p>
    {!config.code&&<p className="muted">Choose your name and enter your personal code in Meal feedback to share groceries and check for menus.</p>}
    <div className="button-row">
      {state.pending
        ? <button className="shire-button selected" onClick={()=>location.reload()}>Open updated menu</button>
        : <><button disabled={state.busy||!config.code} className="shire-button" onClick={()=>phone.check(config,true)}>Check for updates</button>
          <button disabled={state.busy} className="shire-button" onClick={()=>file.current.click()}>Import menu file</button></>}
    </div>
    <input ref={file} hidden type="file" accept="application/json" onChange={importFile}/>
    <p className="muted">The menu works offline. Only open menu files you trust. Importing a menu keeps your shopping checks and ratings.</p>
  </details>;
}

function AppUpdates({config,app={}}) {
  const {release,phase,versionName,busy,network}=app;
  const current=versionName?'Installed '+versionName:'The Shire Table';
  const size=release?(release.bytes/1000000).toFixed(1)+' MB':'';
  const next=release&&release.versionName+' · '+size;
  const once=phase==='waiting'&&['mobile','metered','other'].includes(network);
  const act=action=>globalThis.ShireMobile.checkApp(config,action);
  return <details className="choice-card app-updates" name="table-option">
    <summary>App updates <span>{release?(phase==='ready'?'Ready to install · ':'Available · ')+next:current}</span></summary>
    {release&&<p className="muted">{current}</p>}
    <p className="muted" role="status">{app.message||'Checking for app updates…'}</p>
    {phase==='downloading'&&release&&<progress aria-label="Update download" value={app.progress} max={release.bytes}/>}
    {phase==='ready'&&<div className="install-help">
      {app.installAllowed===false&&<>
        <p>Android needs your permission to install updates. Choose The Shire Table and turn on <b>Allow from this source</b>. Return here and tap Install update.</p>
        <button type="button" className="shire-button" disabled={busy} onClick={()=>act('source')}>Open install permission</button>
      </>}
      {app.samsung&&<div className="table-outlook">
        <b>Samsung blocked the update?</b>
        <p>Auto Blocker can stop this update even with install permission. Go to Settings → Security and privacy → Auto Blocker.</p>
        <p>If you choose to pause it for this verified update, return here, tap Install update, then turn Auto Blocker back on immediately.</p>
        <button type="button" className="shire-button" disabled={busy} onClick={()=>act('security')}>Open security settings</button>
      </div>}
    </div>}
    <div className="button-row">
      {once&&<button className="shire-button selected" disabled={busy} onClick={()=>act('once')}>
        {network==='mobile'?'Use mobile data this time':network==='metered'?'Use metered Wi-Fi this time':'Download once · may use mobile data'}
      </button>}
      {phase==='ready'&&<button className="shire-button selected" disabled={busy} onClick={()=>act('install')}>Install update</button>}
      {once&&<button className="shire-button" disabled={busy} onClick={e=>e.currentTarget.closest('dialog').close()}>Wait for Wi-Fi</button>}
      {!once&&phase!=='downloading'&&config.code&&config.person&&
        <button className="shire-button" disabled={busy} onClick={()=>act('check')}>Check for app updates</button>}
    </div>
    <p className="muted">{once?'This choice applies to one download. Android will ask before installing.':
      'App updates download automatically on unmetered Wi-Fi. You choose when to install.'}</p>
  </details>;
}
