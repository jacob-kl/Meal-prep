package com.jacobkl.shiretable.home;

import java.io.*;
import java.security.MessageDigest;

/** Only a plain, unmetered Wi-Fi connection qualifies for an automatic APK transfer. */
final class UpdatePolicy {
    static final int MAX_BYTES=25*1024*1024;

    static String connection(boolean online,boolean wifi,boolean cellular,boolean unmetered,boolean vpn) {
        if(!online)return "offline";
        if(cellular)return "mobile";
        if(wifi&&!vpn)return unmetered?"wifi":"metered";
        return "other";
    }

    static boolean allowed(String connection,boolean once) {
        return "wifi".equals(connection)||once&&
            ("mobile".equals(connection)||"metered".equals(connection)||"other".equals(connection));
    }

    interface Progress {void transferred(int bytes) throws IOException;}

    // Bound both size and digest. Used for the download and again when staging the install.
    static void copy(InputStream in,OutputStream out,int size,String sha,Progress progress) throws IOException {
        if(size<=0||size>MAX_BYTES||!sha.matches("[a-f0-9]{64}"))throw new IOException();
        MessageDigest hash;
        try{hash=MessageDigest.getInstance("SHA-256");}
        catch(java.security.NoSuchAlgorithmException e){throw new IOException(e);}
        byte[] buf=new byte[32768];
        int done=0,n;
        while((n=in.read(buf))!=-1) {
            if(Thread.currentThread().isInterrupted()||done+n>size)throw new IOException();
            done+=n;
            progress.transferred(done);
            hash.update(buf,0,n);
            out.write(buf,0,n);
        }
        if(done!=size)throw new IOException();
        byte[] digest=hash.digest();
        for(int i=0;i<digest.length;i++)
            if((digest[i]&255)!=Integer.parseInt(sha.substring(2*i,2*i+2),16))throw new IOException();
    }
}
