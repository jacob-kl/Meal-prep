package com.jacobkl.shiretable.home;

import android.util.Base64;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

/** The phone can only talk to our household service. No browser cookies or arbitrary URLs. */
final class HouseholdClient {
    static final String BASE = "https://shire-meal-feedback.jacob-kl.workers.dev";
    static final int MAX_MENU = 12*1024*1024;

    static boolean permitted(String method, String path) {
        boolean read = method.equals("GET"), write = method.equals("POST");
        if (path.matches("/(access|profile|pin|logout)")) return write;
        if (path.matches("/(session|weeks(?:/[0-9]{4}-W[0-9]{2})?)")) return read;
        if (path.matches("/(household|feedback|servings|preferences|family)")) return read || write;
        if (path.equals("/app/latest")) return read;
        if (path.matches("/menu/[a-f0-9]{64}")) return read;
        if (path.matches("/receipts/[0-9]{4}-W[0-9]{2}")) return read;
        return path.matches("/receipts/[0-9]{4}-W[0-9]{2}/[0-9a-f]{32}") &&
            (read || write || method.equals("DELETE"));
    }

    private static byte[] read(InputStream input, int max) throws IOException {
        try (InputStream in = input; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] chunk = new byte[16384];
            int count;
            while ((count = in.read(chunk)) != -1) {
                if (out.size() + count > max) throw new IOException("Response too large");
                out.write(chunk,0,count);
            }
            return out.toByteArray();
        }
    }

    static JSONObject exchange(JSONObject msg) throws Exception {
        String path=msg.getString("path"), method=msg.getString("method");
        String auth=msg.getString("auth"), cook=msg.optString("cook");
        if (!permitted(method,path) || (!path.equals("/access") && !auth.matches("Bearer [!-~]{1,512}")) ||
                !cook.matches("Jake|Laine|m[1-9][0-9]?|")) throw new IOException("Invalid household request");
        HttpsURLConnection c=(HttpsURLConnection)new URL(BASE+path).openConnection();
        try {
            c.setRequestMethod(method);
            c.setConnectTimeout(10000);
            c.setReadTimeout(25000);
            c.setUseCaches(false);
            c.setInstanceFollowRedirects(false);
            if (!path.equals("/access")) c.setRequestProperty("Authorization",auth);
            if (!cook.isEmpty()) c.setRequestProperty("X-Shire-Cook",cook);
            if (method.equals("POST")) {
                String body=msg.getString("body");
                boolean photo=path.startsWith("/receipts/");
                byte[] b=photo?Base64.decode(body,Base64.NO_WRAP):body.getBytes(StandardCharsets.UTF_8);
                if (b.length > (photo?1200000:65536)) throw new IOException("Item too large");
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", photo?"image/jpeg":"application/json");
                c.setFixedLengthStreamingMode(b.length);
                try(OutputStream out=c.getOutputStream()){out.write(b);}
            }
            int status=c.getResponseCode();
            boolean ok=status==200;
            boolean jpeg=ok && "image/jpeg".equals(c.getContentType()) && path.startsWith("/receipts/");
            String body="";
            if(ok) {
                byte[] bytes=read(c.getInputStream(),jpeg?1200000:path.equals("/app/latest")?4096:MAX_MENU);
                body=jpeg?Base64.encodeToString(bytes,Base64.NO_WRAP):new String(bytes,StandardCharsets.UTF_8);
            }
            return new JSONObject().put("status",status).put("body",body)
                .put("type",jpeg?"image/jpeg":"application/json");
        } finally {c.disconnect();}
    }
}
