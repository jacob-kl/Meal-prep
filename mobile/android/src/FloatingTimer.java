package com.jacobkl.shiretable.home;

import android.app.Activity;
import android.content.*;
import android.content.res.Configuration;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.hardware.display.DisplayManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.*;
import android.widget.*;
import org.json.*;
import java.util.*;

import static android.view.WindowManager.LayoutParams.*;

/**
 * One optional, non-focusable countdown window. All calls run on the main looper.
 * This is a read-only view of the deadlines. It never owns or cancels alarms.
 */
final class FloatingTimer extends LinearLayout implements Runnable {
    private static FloatingTimer visible;
    private static boolean away;

    private static SharedPreferences prefs(Context c){
        return c.getSharedPreferences("floating-timer",Context.MODE_PRIVATE);
    }
    static String status(Context c,boolean running){
        SharedPreferences p=prefs(c);
        if(!p.getBoolean("enabled",false))return "off";
        if(p.getBoolean("failed",false))return "error";
        if(!Settings.canDrawOverlays(c))return "permission";
        if(running&&p.getBoolean("hidden",false))return "hidden";
        return "on";
    }
    static void enable(Activity a){
        SharedPreferences p=prefs(a);
        p.edit().putBoolean("enabled",true).remove("hidden").remove("failed").apply();
        if(Settings.canDrawOverlays(a))return;
        try{
            a.startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:"+a.getPackageName())));
        }catch(RuntimeException missing){
            try{a.startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION));}
            catch(RuntimeException unavailable){p.edit().putBoolean("failed",true).apply();}
        }
    }
    static void disable(Context c){
        prefs(c).edit().putBoolean("enabled",false).remove("hidden").remove("failed").apply();
        detach();
    }
    static void started(Context c){
        // A fresh timer starts a new display session even if the previous one was hidden.
        prefs(c).edit().remove("hidden").apply();
    }
    static void returned(){away=false;detach();}
    static void left(Activity a){away=true;changed(a);}
    static void changed(Activity a){
        if(!away)return;
        detach();
        try{
            if(!"on".equals(status(a,true)))return;
            List<Row> rows=new ArrayList<>();
            for(Map.Entry<String,?> entry:CookingTimers.timers(a).getAll().entrySet()){
                try{
                    JSONObject row=new JSONObject((String)entry.getValue());
                    long until=row.getLong("until");
                    if(until<=System.currentTimeMillis())continue;
                    String title="test".equals(entry.getKey())?"Test timer":"Step "+row.getInt("step");
                    rows.add(new Row(entry.getKey(),until,title));
                }catch(JSONException ignored){/* Ignore incomplete records. */}
            }
            if(rows.isEmpty())return;
            rows.sort(Comparator.comparingLong(row->row.until));
            // Do not keep a reference to the Activity, its WebView, or its window token.
            Context c=a.getApplicationContext();
            if(Build.VERSION.SDK_INT>=30){
                Display display=a.getWindowManager().getDefaultDisplay();
                if(display==null)display=c.getSystemService(DisplayManager.class).getDisplay(Display.DEFAULT_DISPLAY);
                c=c.createDisplayContext(display).createWindowContext(TYPE_APPLICATION_OVERLAY,null);
            }
            visible=new FloatingTimer(c,rows);
            visible.place();
            visible.windows.addView(visible,visible.params);
            visible.run();
        }catch(RuntimeException failure){
            detach();
            prefs(a).edit().putBoolean("failed",true).apply();
        }
    }
    private static void detach(){
        FloatingTimer old=visible;
        visible=null;
        if(old==null)return;
        old.removeCallbacks(old);
        try{old.windows.removeViewImmediate(old);}catch(RuntimeException ignored){}
    }

    private static final class Row {
        final long until;
        final String token,title;
        Row(String token,long until,String title){this.token=token;this.until=until;this.title=title;}
    }
    private final List<Row> rows;
    private Row selected;
    private final WindowManager windows;
    private final WindowManager.LayoutParams params;
    private final TextView label,clock,next;
    private final View nextDivider;
    private final LinearLayout handle;
    private int left,top,right,bottom;
    private int originX,originY;
    private float downX,downY;
    private boolean dragging;

    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private TextView text(int size,int color){
        TextView t=new TextView(getContext());
        t.setTextColor(color);
        t.setTextSize(TypedValue.COMPLEX_UNIT_DIP,size);
        t.setMaxLines(1);
        t.setEllipsize(android.text.TextUtils.TruncateAt.END);
        t.setIncludeFontPadding(false);
        t.setGravity(Gravity.CENTER);
        return t;
    }
    private View divider(){
        View line=new View(getContext());
        line.setBackgroundColor(0x55e1c589);
        addView(line,new LayoutParams(dp(1),dp(27)));
        return line;
    }
    private int windowWidth(){return dp(rows.size()>1?217:168);}
    private void openTimer(){
        if(visible!=this)return;
        Context c=getContext();
        // Open the same step as the alarm notification. onStart removes this
        // window once Android actually brings the activity to the foreground.
        try{
            c.startActivity(CookingTimers.openIntent(c,selected.token).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        }catch(ActivityNotFoundException|SecurityException blocked){
            Toast.makeText(c,"Open The Shire Table to return to your timer.",Toast.LENGTH_SHORT).show();
        }
    }
    private FloatingTimer(Context c,List<Row> rows){
        super(c);
        this.rows=rows;
        selected=rows.get(0);
        windows=c.getSystemService(WindowManager.class);
        params=new WindowManager.LayoutParams(windowWidth(),dp(58),TYPE_APPLICATION_OVERLAY,
            FLAG_NOT_FOCUSABLE|FLAG_NOT_TOUCH_MODAL,PixelFormat.TRANSLUCENT);
        params.setTitle("The Shire Table cooking timer");
        params.gravity=Gravity.LEFT|Gravity.TOP;
        if(Build.VERSION.SDK_INT>=30)params.setFitInsetsTypes(0);
        GradientDrawable pill=new GradientDrawable();
        pill.setColor(0xff203d2c);
        pill.setCornerRadius(dp(29));
        pill.setStroke(dp(1),0xffbf9958);
        setBackground(pill);
        setGravity(Gravity.CENTER_VERTICAL);
        setOrientation(HORIZONTAL);

        handle=new LinearLayout(c);
        handle.setGravity(Gravity.CENTER_VERTICAL);
        handle.setPadding(dp(14),0,dp(5),0);
        View grip=new View(c){
            final Paint ink=new Paint(Paint.ANTI_ALIAS_FLAG);
            @Override protected void onDraw(Canvas canvas){
                ink.setColor(0xffe1c589);
                for(int x=0;x<2;x++)for(int y=0;y<3;y++)
                    canvas.drawCircle(dp(2+x*6),getHeight()/2f+dp((y-1)*6),dp(1),ink);
            }
        };
        handle.addView(grip,new LayoutParams(dp(10),-1));
        LinearLayout content=new LinearLayout(c);
        content.setOrientation(VERTICAL);
        content.setGravity(Gravity.CENTER);
        label=text(12,0xffeed5a2);
        clock=text(22,0xfffffcf3);
        clock.setTypeface(Typeface.create("sans-serif-medium",Typeface.NORMAL));
        clock.setFontFeatureSettings("tnum");
        content.addView(label,new LayoutParams(-1,-2));
        content.addView(clock,new LayoutParams(-1,-2));
        handle.addView(content,new LayoutParams(0,-1,1));
        handle.setOnTouchListener(this::drag);
        handle.setOnClickListener(v->openTimer());
        addView(handle,new LayoutParams(0,-1,1));
        divider();
        next=text(14,0xffeed5a2);
        next.setOnClickListener(v->{
            if(rows.size()>1){
                selected=rows.get((rows.indexOf(selected)+1)%rows.size());
                run();
            }
        });
        addView(next,new LayoutParams(dp(48),-1));
        nextDivider=divider();
        TextView close=text(27,0xfffffcf3);
        close.setText("×");
        close.setPadding(0,0,dp(5),0);
        close.setContentDescription("Hide floating timer. Timers keep running.");
        close.setOnClickListener(v->{prefs(c).edit().putBoolean("hidden",true).apply();detach();});
        addView(close,new LayoutParams(dp(48),-1));
    }

    @Override public void run(){tick(System.currentTimeMillis());}
    void tick(long now){
        removeCallbacks(this);
        if(visible!=this)return;
        rows.removeIf(row->row.until<=now);
        if(rows.isEmpty()||!Settings.canDrawOverlays(getContext())){detach();return;}
        if(!rows.contains(selected))selected=rows.get(0);
        int visibility=rows.size()>1?VISIBLE:GONE;
        next.setVisibility(visibility);
        nextDivider.setVisibility(visibility);
        if(params.width!=windowWidth()){
            params.width=windowWidth();
            place();
            move();
            if(visible!=this)return;
        }
        String title=selected.title;
        if(rows.size()>1){
            int index=rows.indexOf(selected)+1;
            next.setText(index+"/"+rows.size()+" ›");
            next.setContentDescription("Timer "+index+" of "+rows.size()+". Show next timer.");
        }
        long seconds=(selected.until-now+999)/1000;
        String time=seconds<3600?String.format(Locale.US,"%02d:%02d",seconds/60,seconds%60):
            String.format(Locale.US,"%d:%02d:%02d",seconds/3600,seconds/60%60,seconds%60);
        label.setText(title);
        clock.setTextSize(TypedValue.COMPLEX_UNIT_DIP,seconds>=3600?17:22);
        clock.setText(time);
        handle.setContentDescription(title+", "+time+" remaining. Tap to open The Shire Table. Drag to move.");
        long delay=selected.until-now-(seconds-1)*1000;
        postDelayed(this,Math.max(16,Math.min(delay,rows.get(0).until-now)));
    }

    private static int limit(int n,int min,int max){return Math.max(min,Math.min(max,n));}
    private void place(){
        Point size=new Point();
        int x=0,y=0;
        if(Build.VERSION.SDK_INT>=30){
            WindowMetrics metrics=windows.getCurrentWindowMetrics();
            Insets safe=metrics.getWindowInsets().getInsetsIgnoringVisibility(
                WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
            x=safe.left;y=safe.top;
            size.set(metrics.getBounds().width()-safe.right,metrics.getBounds().height()-safe.bottom);
        }else windows.getDefaultDisplay().getSize(size);
        left=x+dp(6);top=y+dp(6);
        right=Math.max(left,size.x-params.width-dp(6));
        bottom=Math.max(top,size.y-params.height-dp(6));
        SharedPreferences p=prefs(getContext());
        params.x=left+Math.round((right-left)*p.getFloat("x",1f));
        params.y=top+Math.round((bottom-top)*p.getFloat("y",0.14f));
    }
    private void move(){
        if(visible!=this)return;
        try{windows.updateViewLayout(this,params);}
        catch(RuntimeException failure){
            prefs(getContext()).edit().putBoolean("failed",true).apply();
            detach();
        }
    }
    @Override protected void onConfigurationChanged(Configuration config){
        super.onConfigurationChanged(config);
        if(visible==this){place();move();}
    }
    private boolean drag(View v,MotionEvent e){
        switch(e.getActionMasked()){
            case MotionEvent.ACTION_DOWN:
                originX=params.x;originY=params.y;downX=e.getRawX();downY=e.getRawY();dragging=false;
                return true;
            case MotionEvent.ACTION_MOVE:
                int dx=Math.round(e.getRawX()-downX),dy=Math.round(e.getRawY()-downY);
                if(!dragging&&Math.hypot(dx,dy)<ViewConfiguration.get(getContext()).getScaledTouchSlop())return true;
                dragging=true;
                params.x=limit(originX+dx,left,right);
                params.y=limit(originY+dy,top,bottom);
                move();
                return true;
            case MotionEvent.ACTION_UP:
                if(!dragging)v.performClick();
                else prefs(getContext()).edit().putFloat("x",(float)(params.x-left)/Math.max(1,right-left))
                    .putFloat("y",(float)(params.y-top)/Math.max(1,bottom-top)).apply();
                return true;
            default:return true;
        }
    }
}
