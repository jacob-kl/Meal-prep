package com.jacobkl.shiretable.home;

import android.content.*;
import android.content.pm.PackageInstaller;
import android.widget.Toast;

/** Explicit, non-exported destination of the package installer's status callback. */
public final class UpdateResult extends BroadcastReceiver {
    @Override public void onReceive(Context context,Intent result) {
        int status=result.getIntExtra(PackageInstaller.EXTRA_STATUS,PackageInstaller.STATUS_FAILURE);
        if(status==PackageInstaller.STATUS_SUCCESS)return;
        if(status==PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent confirm=result.getParcelableExtra(Intent.EXTRA_INTENT);
            if(confirm!=null)try{
                context.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                return;
            }catch(ActivityNotFoundException|SecurityException ignored){}
        }
        Toast.makeText(context,status==PackageInstaller.STATUS_FAILURE_ABORTED?
            "Update cancelled. You can install it later.":status==PackageInstaller.STATUS_FAILURE_BLOCKED?
            "Installation blocked. Open The Shire Table → Settings → App updates for help.":
            "Android couldn’t install the update. Try again in Settings.",
            Toast.LENGTH_LONG).show();
    }
}
