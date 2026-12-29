package com.jacobkl.shiretable.home;

import android.Manifest;
import android.app.*;
import android.content.Intent;
import android.provider.Settings;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import org.robolectric.annotation.GraphicsMode;
import android.view.*;
import org.robolectric.shadows.ShadowSettings;
import org.robolectric.shadows.ShadowWindowManagerImpl;
import org.json.JSONObject;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowAlarmManager;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

/** Standalone Android JVM tests. The APK has no JUnit or Robolectric dependency. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk=36,manifest=Config.NONE)
public class CookingTimersTest {
    private final String one="11111111111111111111111111111111";
    private final String two="22222222222222222222222222222222";
    private Activity a;
    private ShadowAlarmManager alarms;
    private NotificationManager notifications;
    @Before public void setUp(){
        a=Robolectric.buildActivity(Activity.class).setup().get();
        alarms=shadowOf(a.getSystemService(AlarmManager.class));
        notifications=a.getSystemService(NotificationManager.class);
        shadowOf(RuntimeEnvironment.getApplication()).grantPermissions(Manifest.permission.POST_NOTIFICATIONS);
        shadowOf(notifications).setNotificationsEnabled(true);
        ShadowAlarmManager.setCanScheduleExactAlarms(true);
    }
    private JSONObject send(String action,String token,int seconds) throws Exception{
        return CookingTimers.command(a,new JSONObject().put("action",action).put("token",token)
            .put("until",System.currentTimeMillis()+seconds*1000L)
            .put("recipe","Lemon chicken").put("step",2).put("label","Check at 5 minutes"));
    }
    @Test public void distinctAlarmsAndCancellation() throws Exception{
        send("start",one,300);
        send("start",two,305);
        assertEquals(2,send("status","",0).getJSONArray("armed").length());
        assertEquals(2,alarms.getScheduledAlarms().size());
        ShadowAlarmManager.ScheduledAlarm first=alarms.peekNextScheduledAlarm();
        assertNotNull(first.getAlarmClockInfo());
        assertTrue(shadowOf(first.operation).isImmutable());
        Intent stale=shadowOf(first.operation).getSavedIntent();
        send("cancel",one,0);
        assertEquals(1,alarms.getScheduledAlarms().size());
        new CookingTimers().onReceive(a,stale);
        assertNull(shadowOf(notifications).getNotification(one,1));
        Intent second=shadowOf(alarms.getNextScheduledAlarm().operation).getSavedIntent();
        long deadline=second.getLongExtra("until",-1);
        assertTrue(deadline>System.currentTimeMillis());
        CookingTimers.receive(a,second,deadline);
        Notification n=shadowOf(notifications).getNotification(two,1);
        assertNotNull(n);
        assertEquals(Notification.CATEGORY_ALARM,n.category);
        assertEquals("Check now · Step 2",n.extras.getString(Notification.EXTRA_TITLE));
        assertTrue(n.extras.getString(Notification.EXTRA_TEXT).contains("Lemon chicken"));
        assertEquals(two,CookingTimers.opened(shadowOf(n.contentIntent).getSavedIntent()));
        send("cancel",two,0);
        new CookingTimers().onReceive(a,second);
        assertNull(shadowOf(notifications).getNotification(two,1));
    }
    @Test public void blockedThenGranted() throws Exception{
        shadowOf(RuntimeEnvironment.getApplication()).denyPermissions(Manifest.permission.POST_NOTIFICATIONS);
        ShadowAlarmManager.setCanScheduleExactAlarms(false);
        assertEquals("notifications",send("start",one,90).getString("access"));
        assertTrue(alarms.getScheduledAlarms().isEmpty());
        shadowOf(RuntimeEnvironment.getApplication()).grantPermissions(Manifest.permission.POST_NOTIFICATIONS);
        assertEquals("alarms",send("status","",0).getString("access"));
        assertTrue(alarms.getScheduledAlarms().isEmpty());
        ShadowAlarmManager.setCanScheduleExactAlarms(true);
        new CookingTimers().onReceive(a,new Intent(AlarmManager.ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED));
        assertEquals(1,alarms.getScheduledAlarms().size());
        assertEquals(one,send("status","",0).getJSONArray("armed").getString(0));
    }
    @Test public void tenSecondTest() throws Exception{
        long before=System.currentTimeMillis();
        long deadline=send("test","",0).getLong("testUntil");
        assertTrue(deadline>=before+10000 && deadline<=System.currentTimeMillis()+10000);
        Intent signal=shadowOf(alarms.getNextScheduledAlarm().operation).getSavedIntent();
        assertEquals(deadline,signal.getLongExtra("until",-1));
        CookingTimers.receive(a,signal,deadline);
        assertNotNull(shadowOf(notifications).getNotification("test",1));
        assertEquals(0,send("status","",0).getLong("testUntil"));
    }
    @After public void tearDown(){FloatingTimer.returned();}

    private FloatingTimer bubble(){
        FloatingTimer found=null;
        for(View v:((ShadowWindowManagerImpl)shadowOf(a.getWindowManager())).getViews()){
            if(v instanceof FloatingTimer){
                assertNull("Only one overlay may exist",found);
                found=(FloatingTimer)v;
            }
        }
        return found;
    }
    private void touch(View v,int action,int x,int y){
        MotionEvent event=MotionEvent.obtain(0,100,action,x,y,0);
        v.dispatchTouchEvent(event);
        event.recycle();
    }
    private Intent tapCountdown(FloatingTimer pill){
        View handle=pill.getChildAt(0);
        touch(handle,MotionEvent.ACTION_DOWN,48,23);
        touch(handle,MotionEvent.ACTION_MOVE,49,24);
        touch(handle,MotionEvent.ACTION_UP,49,24);
        Intent opened=shadowOf(a).getNextStartedActivity();
        assertNotNull("Tap must reopen the app",opened);
        assertEquals(TableActivity.class.getName(),opened.getComponent().getClassName());
        int flags=Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP;
        assertEquals(flags,opened.getFlags()&flags);
        assertNull("A tap must open only one activity",shadowOf(a).getNextStartedActivity());
        return opened;
    }
    @Test public void tapOpensSelectedStepWithoutChangingAlarms() throws Exception{
        ShadowSettings.setCanDrawOverlays(true);
        send("floatEnable","",0);
        send("start",one,120);
        FloatingTimer.left(a);
        assertEquals(View.GONE,bubble().getChildAt(2).getVisibility());
        Intent first=tapCountdown(bubble());
        assertEquals(one,CookingTimers.opened(first));
        assertEquals(shadowOf(alarms.peekNextScheduledAlarm().getAlarmClockInfo()
            .getShowIntent()).getSavedIntent().getData(),first.getData());
        FloatingTimer.returned();
        assertNull(bubble());
        send("start",two,240);
        java.util.Map<String,?> records=CookingTimers.timers(a).getAll();
        FloatingTimer.left(a);
        assertEquals(View.VISIBLE,bubble().getChildAt(2).getVisibility());
        bubble().getChildAt(2).performClick();
        assertEquals(two,CookingTimers.opened(tapCountdown(bubble())));
        FloatingTimer.returned();
        assertNull(bubble());
        assertEquals(records,CookingTimers.timers(a).getAll());
        assertEquals(2,alarms.getScheduledAlarms().size());
        FloatingTimer.left(a);
        assertNotNull("Opening is not dismissal",bubble());
    }
    @Test public void tapOnTestTimerOpensAppWithoutRequestingARecipe() throws Exception{
        ShadowSettings.setCanDrawOverlays(true);
        send("floatEnable","",0);
        long deadline=send("test","",0).getLong("testUntil");
        FloatingTimer.left(a);
        assertNull(CookingTimers.opened(tapCountdown(bubble())));
        FloatingTimer.returned();
        assertEquals(deadline,send("status","",0).getLong("testUntil"));
    }
    @Test public void overlayNeedsSeparateOptIn() throws Exception{
        ShadowSettings.setCanDrawOverlays(false);
        assertEquals("off",send("start",one,300).getString("floating"));
        FloatingTimer.left(a);
        assertNull(bubble());
        FloatingTimer.returned();
        assertNull(shadowOf(a).getNextStartedActivity());
        assertEquals("permission",send("floatEnable","",0).getString("floating"));
        assertEquals(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,shadowOf(a).getNextStartedActivity().getAction());
        FloatingTimer.left(a);
        assertNull(bubble());
        assertEquals(1,alarms.getScheduledAlarms().size());
        FloatingTimer.returned();
        ShadowSettings.setCanDrawOverlays(true);
        assertEquals("on",send("status","",0).getString("floating"));
        assertNull(bubble());
        FloatingTimer.left(a);
        assertNotNull(bubble());
        ShadowSettings.setCanDrawOverlays(false);
        bubble().run();
        assertNull(bubble());
        assertEquals(1,alarms.getScheduledAlarms().size());
    }
    @Test public void dragCycleHideAndRestoreDoNotAlterDeadlines() throws Exception{
        ShadowSettings.setCanDrawOverlays(true);
        send("floatEnable","",0);
        FloatingTimer.left(a);
        assertNull(bubble());
        FloatingTimer.returned();
        send("start",two,600);
        send("start",one,300);
        Intent alarm=shadowOf(alarms.peekNextScheduledAlarm().operation).getSavedIntent();
        long deadline=alarm.getLongExtra("until",-1);
        FloatingTimer.left(a);
        FloatingTimer pill=bubble();
        assertNotNull(FloatingTimer.status(a,true),pill);
        WindowManager.LayoutParams params=(WindowManager.LayoutParams)pill.getLayoutParams();
        assertEquals(WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,params.type);
        assertTrue((params.flags&WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE)!=0);
        View handle=pill.getChildAt(0);
        assertTrue(pill.getChildAt(2).getContentDescription().toString().contains("Timer 1 of 2"));
        pill.tick(deadline-300000);
        assertTrue(handle.getContentDescription().toString().contains("05:00"));
        int originalX=params.x;
        touch(handle,MotionEvent.ACTION_DOWN,100,100);
        touch(handle,MotionEvent.ACTION_MOVE,-5000,6000);
        touch(handle,MotionEvent.ACTION_UP,-5000,6000);
        int movedX=params.x,movedY=params.y;
        assertTrue(movedX>=0&&movedX<originalX);
        assertTrue(movedY>0);
        assertTrue(pill.getChildAt(2).getContentDescription().toString().contains("Timer 1 of 2"));
        assertNull("Dragging must not launch an activity",shadowOf(a).getNextStartedActivity());
        pill.getChildAt(2).performClick();
        assertTrue(pill.getChildAt(2).getContentDescription().toString().contains("Timer 2 of 2"));
        assertNull("Cycling must not launch an activity",shadowOf(a).getNextStartedActivity());
        pill.getChildAt(4).performClick();
        assertNull(bubble());
        assertNull("Closing must not launch an activity",shadowOf(a).getNextStartedActivity());
        FloatingTimer.returned();
        assertEquals("hidden",send("status","",0).getString("floating"));
        FloatingTimer.left(a);
        assertNull(bubble());
        FloatingTimer.returned();
        send("floatEnable","",0);
        FloatingTimer.left(a);
        assertNotNull(bubble());
        WindowManager.LayoutParams restored=(WindowManager.LayoutParams)bubble().getLayoutParams();
        assertEquals(movedX,restored.x);
        assertEquals(movedY,restored.y);
        FloatingTimer.returned();
        assertNull(bubble());
        send("floatDisable","",0);
        FloatingTimer.left(a);
        assertNull(bubble());
        assertEquals(2,alarms.getScheduledAlarms().size());
        assertEquals(deadline,shadowOf(alarms.peekNextScheduledAlarm().operation).getSavedIntent().getLongExtra("until",-2));
        CookingTimers.receive(a,alarm,deadline);
        assertNotNull(shadowOf(notifications).getNotification(one,1));
    }
    @Test public void nextTimerResetsDismissalAndCancelRemovesOnlyThatClock() throws Exception{
        ShadowSettings.setCanDrawOverlays(true);
        send("floatEnable","",0);
        send("test","",0);
        FloatingTimer.left(a);
        assertTrue(bubble().getChildAt(0).getContentDescription().toString().contains("Test timer"));
        bubble().getChildAt(4).performClick();
        FloatingTimer.returned();
        assertTrue(send("status","",0).getLong("testUntil")>0);
        send("start",two,120);
        FloatingTimer.left(a);
        assertNotNull(bubble());
        send("cancel","test",0);
        assertTrue(bubble().getChildAt(0).getContentDescription().toString().contains("Step 2"));
        send("cancel",two,0);
        assertNull(bubble());
        assertTrue(alarms.getScheduledAlarms().isEmpty());
    }
    @Test public void floatingClockAdvancesAndDisappearsWithoutConsumingAlarms() throws Exception{
        ShadowSettings.setCanDrawOverlays(true);
        send("floatEnable","",0);
        send("start",one,240);
        send("start",two,480);
        long first=shadowOf(alarms.peekNextScheduledAlarm().operation).getSavedIntent().getLongExtra("until",-1);
        FloatingTimer.left(a);
        FloatingTimer clock=bubble();
        assertNotNull(clock);
        clock.tick(first-1000);
        assertTrue(clock.getChildAt(0).getContentDescription().toString().contains("00:01"));
        clock.tick(first);
        assertNotNull(bubble());
        assertEquals(View.GONE,clock.getChildAt(2).getVisibility());
        assertEquals(two,CookingTimers.opened(tapCountdown(clock)));
        clock.tick(first+300000);
        assertNull(bubble());
        assertEquals(2,alarms.getScheduledAlarms().size());
    }
    // Catch text that exists for accessibility but scrolls outside the visible pill.
    @Test @GraphicsMode(GraphicsMode.Mode.NATIVE)
    @Config(sdk=36,manifest=Config.NONE,qualifiers="w393dp-h855dp-xxhdpi")
    public void countdownAndCloseAreVisibleAtPhoneDensity() throws Exception{
        ShadowSettings.setCanDrawOverlays(true);
        send("floatEnable","",0);
        send("start",one,332);
        send("start",two,4833);
        FloatingTimer.left(a);
        FloatingTimer pill=bubble();
        assertNotNull(pill);
        int w=pill.getLayoutParams().width,h=pill.getLayoutParams().height;
        for(int index=0;index<2;index++){
            if(index>0)pill.getChildAt(2).performClick();
            pill.measure(View.MeasureSpec.makeMeasureSpec(w,View.MeasureSpec.EXACTLY),
                View.MeasureSpec.makeMeasureSpec(h,View.MeasureSpec.EXACTLY));
            pill.layout(0,0,w,h);
            pill.getViewTreeObserver().dispatchOnPreDraw();
            Bitmap image=Bitmap.createBitmap(w,h,Bitmap.Config.ARGB_8888);
            pill.draw(new Canvas(image));
            int digits=0,close=0;
            for(int y=h/3;y<5*h/6;y++)for(int x=w/6;x<9*w/10;x++){
                if(Color.blue(image.getPixel(x,y))<220)continue;
                if(x<2*w/3)digits++;
                if(x>3*w/4)close++;
            }
            assertTrue("Clock text is clipped",digits>300);
            assertTrue("Close control is clipped",close>80);
            image.recycle();
        }
    }
}
