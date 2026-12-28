package com.jacobkl.shiretable.home;

import android.Manifest;
import android.app.*;
import android.content.Intent;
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
}
