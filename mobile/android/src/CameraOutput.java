package com.jacobkl.shiretable.home;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

/** Only a fresh receipt JPEG can be opened with the camera's temporary URI grant. */
public final class CameraOutput extends ContentProvider {
    static final String AUTH="com.jacobkl.shiretable.home.photo";
    static File folder(Context context){return new File(context.getCacheDir(),"receipt-camera");}
    static Uri create(Context context) throws IOException {
        File dir=folder(context);
        if(!dir.isDirectory()&&!dir.mkdir())throw new IOException();
        File output=File.createTempFile("shot-", ".jpg",dir);
        return new Uri.Builder().scheme("content").authority(AUTH).appendPath(output.getName()).build();
    }
    static void clear(Context context) {
        File[] files=folder(context).listFiles();
        if(files!=null)for(File file:files)file.delete();
    }
    private File file(Uri uri) {
        if(!AUTH.equals(uri.getAuthority()) || uri.getPath()==null ||
            !uri.getPath().matches("/shot-[0-9]+\\.jpg"))throw new IllegalArgumentException();
        return new File(folder(getContext()),uri.getLastPathSegment());
    }
    @Override public boolean onCreate(){return true;}
    @Override public String getType(Uri u){return "image/jpeg";}
    @Override public ParcelFileDescriptor openFile(Uri uri,String mode) throws FileNotFoundException {
        File f=file(uri);
        if(!f.isFile())throw new FileNotFoundException();
        return ParcelFileDescriptor.open(f,mode.equals("r")?ParcelFileDescriptor.MODE_READ_ONLY:
            ParcelFileDescriptor.MODE_READ_WRITE|ParcelFileDescriptor.MODE_TRUNCATE);
    }
    @Override public Cursor query(Uri u,String[] cols,String where,String[] args,String sort) {
        File f=file(u);
        if(cols==null)cols=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor cursor=new MatrixCursor(cols);
        MatrixCursor.RowBuilder row=cursor.newRow();
        for(String col:cols) {
            if(OpenableColumns.DISPLAY_NAME.equals(col))row.add(f.getName());
            else if(OpenableColumns.SIZE.equals(col))row.add(f.length());
            else row.add(null);
        }
        return cursor;
    }
    @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues v,String w,String[] args){throw new UnsupportedOperationException();}
    @Override public int delete(Uri u,String w,String[] args){throw new UnsupportedOperationException();}
}
