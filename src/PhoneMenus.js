// This panel is mounted only in the installed phone app.
function PhoneMenus({config,state}) {
  const phone = globalThis.ShireMobile;
  const file = useRef(null);
  useEffect(()=>{
    const check = () => {
      if (!document.hidden && config.code && config.person) phone.check(config);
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
