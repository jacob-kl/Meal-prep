package com.jacobkl.shiretable.home;

import java.io.*;

public final class UpdatePolicyTest {
    static final String SHA="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
    static void check(boolean condition){if(!condition)throw new AssertionError();}
    public static void main(String[] args) throws IOException {
        for(int mask=0;mask<32;mask++){
            boolean connected=(mask&1)!=0,wifi=(mask&2)!=0,cell=(mask&4)!=0,free=(mask&8)!=0,vpn=(mask&16)!=0;
            String type=UpdatePolicy.connection(connected,wifi,cell,free,vpn);
            check(UpdatePolicy.allowed(type,false)==(connected&&wifi&&!cell&&free&&!vpn));
            check(UpdatePolicy.allowed(type,true)==connected);
        }
        check(!UpdatePolicy.allowed("unknown",true));
        byte[] data={'a','b','c'};
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        UpdatePolicy.copy(new ByteArrayInputStream(data),out,3,SHA,n->check(n==3));
        check(out.size()==3);
        for(int n:new int[]{0,2,3,4,UpdatePolicy.MAX_BYTES+1}){
            try{
                UpdatePolicy.copy(new ByteArrayInputStream(data),out,n,n==3?"0"+SHA.substring(1):SHA,b->{});
                throw new AssertionError("Invalid download accepted");
            }catch(IOException expected){}
        }
        try{
            UpdatePolicy.copy(new ByteArrayInputStream(data),out,3,SHA,n->{throw new IOException();});
            throw new AssertionError("Failed network transition was ignored");
        }catch(IOException expected){}
        System.out.println("32 network combinations, transfer interruption, digest and size checks passed.");
    }
}
