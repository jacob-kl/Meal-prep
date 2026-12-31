package com.jacobkl.shiretable.home;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import org.json.*;
import java.util.Map;

/** Local, user-started kitchen timers. Commands and receiver callbacks run on the main looper. */
public final class CookingTimers extends BroadcastReceiver {
    static final int PERMISSION=107;
    private static final String CHANNEL="cooking-timers", TEST="test";
    private static final String FIRE="com.jacobkl.shiretable.home.COOK_TIMER";
    private static final int FLAGS=PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE;

    static SharedPreferences timers(Context c){
        return c.getSharedPreferences("cooking-alarms",Context.MODE_PRIVATE);
    }
    private static NotificationManager notifications(Context c){return c.getSystemService(NotificationManager.class);}
    private static AlarmManager alarms(Context c){return c.getSystemService(AlarmManager.class);}
    private static void ensureChannel(Context c){
        NotificationManager manager=notifications(c);
        if(manager.getNotificationChannel(CHANNEL)!=null)return;
        NotificationChannel channel=new NotificationChannel(CHANNEL,"Cooking timers",NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription("Alerts when a recipe step or test timer ends.");
        channel.setSound(Settings.System.DEFAULT_NOTIFICATION_URI,new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        channel.enableVibration(true);
        manager.createNotificationChannel(channel);
    }
    private static String access(Context c){
        if(Build.VERSION.SDK_INT>=33&&c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                !=PackageManager.PERMISSION_GRANTED)return "notifications";
        if(!notifications(c).areNotificationsEnabled())return "notifications";
        if(notifications(c).getNotificationChannel(CHANNEL).getImportance()==NotificationManager.IMPORTANCE_NONE)
            return "channel";
        if(Build.VERSION.SDK_INT>=31&&!alarms(c).canScheduleExactAlarms())return "alarms";
        return "ready";
    }
    private static void setup(Activity a,String missing){
        Intent settings;
        if("notifications".equals(missing)){
            SharedPreferences prefs=a.getSharedPreferences("cooking-setup",Context.MODE_PRIVATE);
            if(Build.VERSION.SDK_INT>=33&&(!prefs.getBoolean("asked",false)||
                    a.shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))){
                prefs.edit().putBoolean("asked",true).apply();
                a.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},PERMISSION);
                return;
            }
            settings=new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
        }else if("alarms".equals(missing)){
            settings=new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,Uri.parse("package:"+a.getPackageName()));
        }else{
            settings=new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_CHANNEL_ID,CHANNEL);
        }
        a.startActivity(settings.putExtra(Settings.EXTRA_APP_PACKAGE,a.getPackageName()));
    }

    private static Uri address(String token){return Uri.parse("shire-timer://cooking/"+token);}
    static String opened(Intent intent){
        Uri data=intent==null?null:intent.getData();
        String token=data==null?null:data.getLastPathSegment();
        return token!=null&&token.matches("[a-f0-9]{32}")&&address(token).equals(data)?token:null;
    }
    static Intent openIntent(Context c,String token){
        return new Intent(c,TableActivity.class).setData(address(token))
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP);
    }
    private static PendingIntent show(Context c,String token){
        return PendingIntent.getActivity(c,0,openIntent(c,token),FLAGS);
    }
    private static PendingIntent alarm(Context c,String token,long until,int flags){
        Intent i=new Intent(c,CookingTimers.class).setAction(FIRE).setData(address(token))
            .putExtra("until",until).addFlags(Intent.FLAG_RECEIVER_FOREGROUND);
        return PendingIntent.getBroadcast(c,0,i,flags);
    }
    private static void cancel(Context c,String token){
        timers(c).edit().remove(token).apply();
        PendingIntent pending=alarm(c,token,0,PendingIntent.FLAG_NO_CREATE|PendingIntent.FLAG_IMMUTABLE);
        if(pending!=null){alarms(c).cancel(pending);pending.cancel();}
        notifications(c).cancel(token,1);
    }
    private static String text(JSONObject msg,String name,int limit) throws JSONException {
        String s=msg.getString(name).trim().replaceAll("[\\p{Cntrl}]+"," ");
        if(s.isEmpty())throw new JSONException("Missing timer label");
        return s.substring(0,Math.min(s.length(),limit));
    }
    private static void remember(Context c,String token,JSONObject msg) throws JSONException {
        long until=msg.getLong("until"),now=System.currentTimeMillis();
        int step=msg.getInt("step");
        if(!token.matches("[0-9a-f]{32}")||until<=now||until-now>7L*24*3600000||step<1||step>1000)
            throw new JSONException("Invalid timer");
        JSONObject record=new JSONObject().put("until",until).put("step",step)
            .put("recipe",text(msg,"recipe",160)).put("label",text(msg,"label",80));
        timers(c).edit().putString(token,record.toString()).apply();
    }

    // The OS owns the deadlines, even after WebView teardown. Reusing the same PendingIntent
    // replaces a schedule rather than creating a second one after access changes or an upgrade.
    private static JSONObject reconcile(Context c) throws JSONException {
        String gate=access(c);
        JSONArray armed=new JSONArray();
        long now=System.currentTimeMillis(),testUntil=0;
        boolean running=false;
        for(Map.Entry<String,?> item:timers(c).getAll().entrySet()){
            String token=item.getKey();
            long until;
            try{until=new JSONObject((String)item.getValue()).getLong("until");}
            catch(JSONException e){cancel(c,token);continue;}
            if(until<=now){
                // A due broadcast may already be in the main looper.
                if(now-until>300000)cancel(c,token);
                continue;
            }
            running=true;
            if(!"ready".equals(gate))continue;
            try{
                alarms(c).setAlarmClock(new AlarmManager.AlarmClockInfo(until,show(c,token)),alarm(c,token,until,FLAGS));
                armed.put(token);
                if(TEST.equals(token))testUntil=until;
            }catch(SecurityException e){gate="alarms";}
            catch(RuntimeException ignored){/* The UI compares each running token to the armed list. */}
        }
        NotificationChannel channel=notifications(c).getNotificationChannel(CHANNEL);
        return new JSONObject().put("status",200).put("access",gate).put("armed",armed)
            .put("silent",channel.getImportance()<NotificationManager.IMPORTANCE_DEFAULT||channel.getSound()==null)
            .put("testUntil",testUntil).put("floating",FloatingTimer.status(c,running));
    }

    static JSONObject command(Activity a,JSONObject request) throws JSONException {
        ensureChannel(a);
        String token=request.optString("token");
        String action=request.getString("action");
        switch(action){
            case "status": break;
            case "logout":
                for(String key:timers(a).getAll().keySet()) cancel(a,key);
                notifications(a).cancelAll();
                CameraOutput.clear(a);
                break;
            case "enable": setup(a,access(a));break;
            case "floatEnable": FloatingTimer.enable(a);break;
            case "floatDisable": FloatingTimer.disable(a);break;
            case "start":
                remember(a,token,request);
                FloatingTimer.started(a);
                break;
            case "test":
                if(!"ready".equals(access(a)))return reconcile(a);
                cancel(a,TEST);
                FloatingTimer.started(a);
                timers(a).edit().putString(TEST,new JSONObject().put("until",System.currentTimeMillis()+10000).toString()).apply();
                break;
            case "cancel":
                if(!TEST.equals(token)&&!token.matches("[a-f0-9]{32}"))throw new JSONException("Invalid token");
                cancel(a,token);
                break;
            default: throw new JSONException("Unknown timer command");
        }
        JSONObject result=reconcile(a);
        if("test".equals(action)&&result.optLong("testUntil")==0){
            cancel(a,TEST);
            if("ready".equals(result.optString("access")))result.put("access","error");
        }
        if(!"status".equals(action))FloatingTimer.changed(a);
        return result;
    }

    @Override public void onReceive(Context c,Intent intent){
        receive(c,intent,System.currentTimeMillis());
    }

    static void receive(Context c,Intent intent,long now){
        String action=intent.getAction();
        try{
            ensureChannel(c);
            if(Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)||
                AlarmManager.ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED.equals(action)){
                reconcile(c);
                return;
            }
            if(!FIRE.equals(action)||intent.getData()==null)return;
            String token=intent.getData().getLastPathSegment();
            if(token==null||!address(token).equals(intent.getData()))return;
            String value=timers(c).getString(token,null);
            if(value==null)return;
            JSONObject row=new JSONObject(value);
            long until=row.getLong("until");
            if(intent.getLongExtra("until",-1)!=until)return;
            if(until>now+500){reconcile(c);return;}
            timers(c).edit().remove(token).apply();
            boolean test=TEST.equals(token);
            String title=test?"Cooking timer test":"Check now · Step "+row.getInt("step");
            String detail=test?"Your 10-second timer is done.":row.getString("recipe")+" · "+row.getString("label");
            Notification alert=new Notification.Builder(c,CHANNEL)
                .setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setCategory(Notification.CATEGORY_ALARM)
                .setContentTitle(title).setContentText(detail).setStyle(new Notification.BigTextStyle().bigText(detail))
                .setContentIntent(show(c,token)).setAutoCancel(true).setVisibility(Notification.VISIBILITY_PRIVATE)
                .setWhen(until).build();
            notifications(c).notify(token,1,alert);
        }catch(JSONException|RuntimeException ignored){/* Revoked permission must not stop cooking mode. */}
    }
}
