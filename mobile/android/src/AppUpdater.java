package com.jacobkl.shiretable.home;

import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.net.*;
import android.os.Build;
import android.provider.Settings;
import java.io.*;
import java.net.URL;
import java.util.Arrays;
import javax.net.ssl.HttpsURLConnection;
import org.json.*;

/** APK bytes stay in private Android storage. The WebView can never supply a URL or file path. */
final class AppUpdater {
    private final Activity activity;
    private final ConnectivityManager networks;
    private final SharedPreferences prefs;
    private final File staged,partial;
    private final PackageInfo installed;

    AppUpdater(Activity activity) {
        this.activity=activity;
        networks=activity.getSystemService(ConnectivityManager.class);
        prefs=activity.getSharedPreferences("app-updates",Context.MODE_PRIVATE);
        staged=new File(activity.getFilesDir(),"next-release.apk");
        partial=new File(activity.getFilesDir(),"incoming.apk");
        partial.delete();
        try{
            installed=activity.getPackageManager().getPackageInfo(activity.getPackageName(),PackageManager.GET_SIGNING_CERTIFICATES);
        }catch(PackageManager.NameNotFoundException e){throw new IllegalStateException(e);}
    }

    private String connection(Network net) {
        NetworkCapabilities c=net==null?null:networks.getNetworkCapabilities(net);
        if(c==null)return "offline";
        return UpdatePolicy.connection(c.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)&&
            c.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED),
            c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI),c.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR),
            c.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED),c.hasTransport(NetworkCapabilities.TRANSPORT_VPN));
    }
    String connection(){return connection(networks.getActiveNetwork());}

    private boolean valid(JSONObject m) {
        if(m==null)return false;
        int code=m.optInt("versionCode"),size=m.optInt("bytes");
        return activity.getPackageName().equals(m.optString("packageName"))&&
            code>installed.getLongVersionCode()&&code<=999999999&&("1.0."+code).equals(m.optString("versionName"))&&
            size>0&&size<=UpdatePolicy.MAX_BYTES&&m.optString("sha256").matches("[a-f0-9]{64}");
    }
    private void clear(){
        staged.delete();
        prefs.edit().remove("release").apply();
    }
    private JSONObject cached(){
        try{
            JSONObject m=new JSONObject(prefs.getString("release",""));
            if(valid(m)&&staged.isFile()&&staged.length()==m.optInt("bytes"))return m;
        }catch(JSONException ignored){}
        if(staged.exists()||prefs.contains("release"))clear();
        return null;
    }
    private boolean verified(File apk,JSONObject m){
        PackageInfo next=activity.getPackageManager().getPackageArchiveInfo(apk.getAbsolutePath(),
            PackageManager.GET_SIGNING_CERTIFICATES);
        if(next==null||!valid(m)||!installed.packageName.equals(next.packageName)||
            next.getLongVersionCode()!=m.optInt("versionCode")||!m.optString("versionName").equals(next.versionName)||
            next.signingInfo==null||installed.signingInfo==null)return false;
        Signature[] before=installed.signingInfo.getApkContentsSigners();
        Signature[] after=next.signingInfo.getApkContentsSigners();
        return before!=null&&before.length==1&&Arrays.equals(before,after);
    }
    private static JSONObject result(String state) throws JSONException {
        return new JSONObject().put("status",200).put("result",state);
    }

    private void openSettings(boolean security) {
        // Android owns both decisions. Only open the requested system screen.
        Intent screen=security?new Intent(Settings.ACTION_SECURITY_SETTINGS):
            new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+activity.getPackageName()));
        activity.runOnUiThread(()->{
            try{activity.startActivity(screen);}
            catch(ActivityNotFoundException|SecurityException e){
                android.widget.Toast.makeText(activity,security?
                    "Search Settings for Auto Blocker.":"Search Settings for Install unknown apps, then choose The Shire Table.",
                    android.widget.Toast.LENGTH_LONG).show();
            }
        });
    }

    synchronized JSONObject handle(JSONObject msg,UpdatePolicy.Progress progress) throws Exception {
        switch(msg.getString("kind")){
            case "appInfo":
                return result("info").put("versionName",installed.versionName).put("versionCode",installed.getLongVersionCode())
                    .put("network",connection()).put("cached",cached())
                    .put("samsung","samsung".equalsIgnoreCase(Build.MANUFACTURER))
                    .put("installAllowed",activity.getPackageManager().canRequestPackageInstalls());
            case "appSettings":
                String screen=msg.getString("screen");
                if(!"source".equals(screen)&&!"security".equals(screen))throw new IOException();
                openSettings("security".equals(screen));
                return result("settings");
            case "appDownload": return download(msg,progress);
            case "appInstall": return install(msg.getString("sha256"));
            default: throw new IOException();
        }
    }

    private JSONObject download(JSONObject msg,UpdatePolicy.Progress progress) throws Exception {
        JSONObject m=msg.getJSONObject("release");
        String auth=msg.getString("auth"),cook=msg.getString("cook");
        if(!valid(m)||!auth.matches("Bearer [!-~]{1,512}")||!cook.matches("Jake|Laine|m[1-9][0-9]?"))throw new IOException();
        // This choice lives only on this request. Bind the socket to the selected network so
        // loss of Wi-Fi cannot transparently migrate the transfer to a cellular connection.
        boolean once=Boolean.TRUE.equals(msg.opt("once"));
        Network net=networks.getActiveNetwork();
        String type=connection(net);
        if(net==null||!UpdatePolicy.allowed(type,once&&type.equals(msg.optString("network"))))return result("wait").put("network",type);
        int size=m.getInt("bytes");
        String sha=m.getString("sha256");
        HttpsURLConnection c=(HttpsURLConnection)net.openConnection(new URL(HouseholdClient.BASE+"/app/"+sha));
        try {
            c.setConnectTimeout(10000);
            c.setReadTimeout(25000);
            c.setUseCaches(false);
            c.setInstanceFollowRedirects(false);
            c.setRequestProperty("Authorization",auth);
            c.setRequestProperty("X-Shire-Cook",cook);
            c.setRequestProperty("Accept-Encoding","identity");
            if(c.getResponseCode()!=200||!"application/vnd.android.package-archive".equals(c.getContentType())||
                (c.getContentLengthLong()>=0&&c.getContentLengthLong()!=size))throw new IOException();
            try(InputStream in=c.getInputStream();FileOutputStream out=new FileOutputStream(partial)){
                UpdatePolicy.copy(in,out,size,sha,n->{
                    if(!net.equals(networks.getActiveNetwork())||!type.equals(connection(net)))throw new IOException();
                    progress.transferred(n);
                });
                out.getFD().sync();
            }
            if(!verified(partial,m))return result("invalid");
            if(!partial.renameTo(staged))throw new IOException();
            // Store only the release metadata, never the request or any mobile-data approval.
            JSONObject saved=new JSONObject().put("packageName",installed.packageName).put("versionCode",m.getInt("versionCode"))
                .put("versionName",m.getString("versionName")).put("bytes",size).put("sha256",sha);
            prefs.edit().putString("release",saved.toString()).apply();
            return result("ready");
        }catch(IOException e){
            String now=connection();
            if(!net.equals(networks.getActiveNetwork())||!now.equals(type))return result("wait").put("network",now);
            throw e;
        }finally{c.disconnect();partial.delete();}
    }

    private JSONObject install(String sha) throws Exception {
        JSONObject m=cached();
        if(m==null||!sha.equals(m.optString("sha256")))return result("invalid");
        if(!verified(staged,m)){clear();return result("invalid");}
        PackageManager pm=activity.getPackageManager();
        if(!pm.canRequestPackageInstalls()){
            openSettings(false);
            return result("permission");
        }
        PackageInstaller pi=pm.getPackageInstaller();
        PackageInstaller.SessionParams params=new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(installed.packageName);
        params.setSize(staged.length());
        if(Build.VERSION.SDK_INT>=31)params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_REQUIRED);
        int id=pi.createSession(params);
        boolean committed=false;
        try(PackageInstaller.Session session=pi.openSession(id)){
            try(InputStream in=new FileInputStream(staged);OutputStream out=session.openWrite("base.apk",0,staged.length())){
                UpdatePolicy.copy(in,out,m.getInt("bytes"),sha,n->{});
                session.fsync(out);
            }catch(IOException e){clear();return result("invalid");}
            // Android fills in status and confirmation intent. Explicit receiver only.
            Intent callback=new Intent(activity,UpdateResult.class);
            int flags=PendingIntent.FLAG_UPDATE_CURRENT;
            if(Build.VERSION.SDK_INT>=31)flags|=PendingIntent.FLAG_MUTABLE;
            PendingIntent status=PendingIntent.getBroadcast(activity,id,callback,flags);
            session.commit(status.getIntentSender());
            committed=true;
            return result("submitted");
        }finally{if(!committed)pi.abandonSession(id);}
    }
}
