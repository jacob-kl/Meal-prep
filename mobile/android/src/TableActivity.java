package com.jacobkl.shiretable.home;

import android.app.Activity;
import android.content.*;
import android.graphics.Color;
import android.net.*;
import android.os.*;
import android.provider.MediaStore;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import org.json.JSONObject;

public final class TableActivity extends Activity {
    private static final String ORIGIN="https://appassets.androidplatform.net";
    private static final String HOME=ORIGIN+"/index.html";
    private static final int PHOTO=1, CHOOSE=2, SAVE=3, MENU=4;
    private final ExecutorService work=Executors.newFixedThreadPool(4);
    private AppUpdater updater;
    private ConnectivityManager networks;
    private final ConnectivityManager.NetworkCallback monitor=new ConnectivityManager.NetworkCallback(){
        private String last;
        @Override public void onCapabilitiesChanged(Network n,NetworkCapabilities c){changed();}
        @Override public void onLost(Network n){changed();}
        private void changed(){
            runOnUiThread(()->{
                if(isDestroyed())return;
                String next=updater.connection();
                if(!next.equals(last)&&port!=null)port.postMessage(new WebMessage("{\"kind\":\"appNetwork\"}"));
                last=next;
            });
        }
    };
    private WebView page;
    private WebMessagePort port;
    private ValueCallback<Uri[]> selection;
    private Uri shot;
    private String export;
    private String openedTimer;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        if(state==null)openedTimer=CookingTimers.opened(getIntent());
        CameraOutput.clear(this);
        FrameLayout frame=new FrameLayout(this);
        frame.setBackgroundColor(Color.rgb(32,61,44));
        frame.setOnApplyWindowInsetsListener((v,insets)->{
            if(Build.VERSION.SDK_INT>=30){
                android.graphics.Insets p=insets.getInsets(WindowInsets.Type.systemBars()|
                    WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(p.left,p.top,p.right,p.bottom);
                return WindowInsets.CONSUMED;
            }
            return insets;
        });
        if(Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
        page=new WebView(this);
        frame.addView(page,new FrameLayout.LayoutParams(-1,-1));
        setContentView(frame);
        WebSettings settings=page.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        CookieManager.getInstance().setAcceptCookie(false);
        page.setWebViewClient(new LocalContent());
        page.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> result, FileChooserParams params) {
                if(!HOME.equals(v.getUrl())||selection!=null)return false;
                selection=result;
                try {
                    if(params.isCaptureEnabled()) {
                        shot=CameraOutput.create(TableActivity.this);
                        Intent camera=new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                        camera.putExtra(MediaStore.EXTRA_OUTPUT,shot);
                        camera.setClipData(ClipData.newRawUri("Receipt",shot));
                        camera.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivityForResult(camera,PHOTO);
                    } else {
                        boolean json=java.util.Arrays.asList(params.getAcceptTypes()).contains("application/json");
                        Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
                        startActivityForResult(pick.setType(json?"application/json":"image/*"),json?MENU:CHOOSE);
                    }
                } catch(IOException|RuntimeException e) {
                    finishSelection(null);
                    notice("Couldn’t open the camera or file picker. Try choosing a photo.");
                }
                return true;
            }
        });
        if(Build.VERSION.SDK_INT>=33)getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
            android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,this::back);
        updater=new AppUpdater(this);
        networks=getSystemService(ConnectivityManager.class);
        networks.registerDefaultNetworkCallback(monitor);
        page.loadUrl(HOME);
    }

    private final class LocalContent extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req) {
            return !HOME.equals(req.getUrl().toString());
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req) {
            Uri uri=req.getUrl();
            String path=uri.getPath();
            if("https".equals(uri.getScheme())&&"appassets.androidplatform.net".equals(uri.getAuthority())&&
                    "GET".equals(req.getMethod())&&path!=null&&
                    path.matches("/(index\\.html|boot\\.js|assets/(app\\.bundle\\.js|styles\\.css|shire-(day|night)\\.svg))")) {
                String type=path.endsWith(".js")?"application/javascript":path.endsWith(".css")?"text/css":
                    path.endsWith(".json")?"application/json":path.endsWith(".svg")?"image/svg+xml":"text/html";
                try{return new WebResourceResponse(type,"UTF-8",getAssets().open(path.substring(1)));}
                catch(IOException ignored){}
            }
            return new WebResourceResponse("text/plain","UTF-8",404,"Not found",null,new ByteArrayInputStream(new byte[0]));
        }
        @Override public void onPageFinished(WebView v,String url) {
            if(!HOME.equals(url)||!HOME.equals(v.getUrl())||port!=null)return;
            WebMessagePort[] pair=v.createWebMessageChannel();
            port=pair[0];
            port.setWebMessageCallback(new WebMessagePort.WebMessageCallback(){
                @Override public void onMessage(WebMessagePort source,WebMessage message) {
                    if(source!=port||message.getData()==null)return;
                    String data=message.getData();
                    // Timer starts and cancellations must stay in the order the user tapped them.
                    if(data.length()<4096&&handleTimer(source,data))return;
                    work.execute(()->receive(source,data));
                }
            });
            v.postWebMessage(new WebMessage("shire-android",new WebMessagePort[]{pair[1]}),Uri.parse(ORIGIN));
        }
        @Override public void onPageStarted(WebView v,String url,android.graphics.Bitmap icon) {
            if(port!=null){port.close();port=null;}
        }
    }

    private boolean handleTimer(WebMessagePort channel,String data){
        try{
            JSONObject req=new JSONObject(data);
            if(!"cookTimer".equals(req.optString("kind")))return false;
            JSONObject reply;
            try{reply=CookingTimers.command(this,req);}
            catch(Exception ignored){reply=new JSONObject().put("status",0);}
            if("logout".equals(req.optString("action")))openedTimer=null;
            if(openedTimer!=null&&"status".equals(req.optString("action"))){
                reply.put("focus",openedTimer);
                openedTimer=null;
            }
            channel.postMessage(new WebMessage(reply.put("id",req.getInt("id")).toString()));
            return true;
        }catch(org.json.JSONException ignored){return false;}
    }
    private void refreshTimers(){
        if(port!=null)port.postMessage(new WebMessage("{\"kind\":\"timerRefresh\"}"));
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        String token=CookingTimers.opened(intent);
        if(token!=null){openedTimer=token;refreshTimers();}
    }
    @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] results){
        super.onRequestPermissionsResult(request,permissions,results);
        if(request==CookingTimers.PERMISSION)refreshTimers();
    }

    private void receive(WebMessagePort channel,String data) {
        try {
            if(data.length()>2100000)return;
            JSONObject msg=new JSONObject(data);
            int id=msg.getInt("id");
            JSONObject reply=new JSONObject().put("status",0);
            if("sync".equals(msg.optString("kind"))) {
                try{reply=HouseholdClient.exchange(msg);}catch(Exception ignored){}
            } else if(msg.optString("kind").matches("appInfo|appDownload|appInstall|appSettings")){
                long[] last={0};
                try{
                    reply=updater.handle(msg,n->{
                        long now=SystemClock.elapsedRealtime();
                        if(now-last[0]<250)return;
                        last[0]=now;
                        String event="{\"id\":"+id+",\"progress\":"+n+"}";
                        runOnUiThread(()->{if(channel==port)channel.postMessage(new WebMessage(event));});
                    });
                }catch(Exception ignored){}
            } else if("discardPhoto".equals(msg.optString("kind"))) {
                runOnUiThread(()->{if(channel==port && shot==null)CameraOutput.clear(this);});
                reply.put("status",200);
            } else if("export".equals(msg.optString("kind"))) {
                String body=msg.getString("body");
                if("meal_feedback".equals(new JSONObject(body).optString("export_type"))) {
                    runOnUiThread(()->{if(channel==port)saveFeedback(body);});
                    reply.put("status",200);
                }
            }
            String output=reply.put("id",id).toString();
            runOnUiThread(()->{if(channel==port)channel.postMessage(new WebMessage(output));});
        } catch(org.json.JSONException ignored){}
    }

    private void notice(String text){runOnUiThread(()->Toast.makeText(this,text,Toast.LENGTH_LONG).show());}
    private void saveFeedback(String body){
        if(export!=null)return;
        export=body;
        Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json").putExtra(Intent.EXTRA_TITLE,"Shire-feedback.json");
        try{startActivityForResult(intent,SAVE);}catch(ActivityNotFoundException e){export=null;notice("No file picker available.");}
    }
    private void finishSelection(Uri uri){
        ValueCallback<Uri[]> result=selection;
        selection=null;
        if(result!=null)result.onReceiveValue(uri==null?null:new Uri[]{uri});
    }
    @Override protected void onActivityResult(int request,int status,Intent intent){
        super.onActivityResult(request,status,intent);
        Uri uri=status==RESULT_OK&&intent!=null?intent.getData():null;
        if(uri!=null&&(!"content".equals(uri.getScheme())||CameraOutput.AUTH.equals(uri.getAuthority())))uri=null;
        if(request==SAVE) {
            final Uri destination=uri;
            final String body=export;
            export=null;
            if(destination!=null&&body!=null)work.execute(()->{
                try(OutputStream out=getContentResolver().openOutputStream(destination,"wt")){
                    out.write(body.getBytes(StandardCharsets.UTF_8));
                    notice("Feedback saved.");
                }catch(Exception e){notice("Couldn’t save the export.");}
            });
        } else if(request==PHOTO) {
            if(shot!=null)revokeUriPermission(shot,Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            if(status!=RESULT_OK)CameraOutput.clear(this);
            finishSelection(status==RESULT_OK?shot:null);
            shot=null;
        } else if(request==CHOOSE||request==MENU)finishSelection(uri);
    }

    private void back(){
        page.evaluateJavascript("(()=>{const copy=document.querySelector('dialog.copy-days[open]');"+
            "if(copy){copy.close();return true}const b=document.querySelector('dialog[open] .settings-close,dialog[open] .cook-top button');"+
            "if(b){b.click();return true}if(scrollY>100){scrollTo(0,0);return true}return false})()",
            result->{if(!"true".equals(result))moveTaskToBack(true);});
    }
    @Override public void onBackPressed(){back();}
    @Override protected void onStart(){
        super.onStart();
        FloatingTimer.returned();
    }
    @Override protected void onStop(){
        super.onStop();
        if(!isChangingConfigurations())FloatingTimer.left(this);
    }
    @Override protected void onResume(){
        super.onResume();
        page.onResume();
        refreshTimers();
        if(port!=null)port.postMessage(new WebMessage("{\"kind\":\"appNetwork\"}"));
    }
    @Override protected void onPause(){page.onPause();super.onPause();}
    @Override protected void onDestroy(){
        networks.unregisterNetworkCallback(monitor);
        finishSelection(null);
        if(port!=null){port.close();port=null;}
        work.shutdownNow();
        ((ViewGroup)page.getParent()).removeView(page);
        page.destroy();
        CameraOutput.clear(this);
        super.onDestroy();
    }
}
