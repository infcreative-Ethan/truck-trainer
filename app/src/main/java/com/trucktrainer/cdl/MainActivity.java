package com.trucktrainer.cdl;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebSettings;
import android.webkit.JavascriptInterface;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import java.util.Locale;

public class MainActivity extends Activity {
    private WebView game;
    private TextToSpeech tts;
    private volatile boolean ttsReady=false;
    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        immersive();
        game = new WebView(this);
        game.setBackgroundColor(Color.rgb(12, 20, 27));
        WebSettings settings=game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setBuiltInZoomControls(false);
        game.setWebViewClient(new WebViewClient());
        tts=new TextToSpeech(this,status->{
            if(status!=TextToSpeech.SUCCESS||tts==null)return;
            int language=tts.setLanguage(Locale.US);
            if(language!=TextToSpeech.LANG_MISSING_DATA&&language!=TextToSpeech.LANG_NOT_SUPPORTED){
                if(tts.getVoices()!=null){
                    for(Voice voice:tts.getVoices()){
                        if(Locale.US.equals(voice.getLocale())&&!voice.isNetworkConnectionRequired()){
                            tts.setVoice(voice); break;
                        }
                    }
                }
                tts.setSpeechRate(0.88f);
                Voice voice=tts.getVoice();
                ttsReady=voice!=null&&!voice.isNetworkConnectionRequired();
            }
        });
        game.addJavascriptInterface(new SpeechBridge(),"TruckSpeech");
        setContentView(game);
        game.loadUrl("file:///android_asset/index.html");
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if(focus) immersive();
    }
    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
            View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }
    @Override protected void onPause(){super.onPause();if(tts!=null)tts.stop();if(game!=null){game.evaluateJavascript("window.dispatchEvent(new Event('blur'))",null);game.onPause();}}
    @Override protected void onResume(){super.onResume();if(game!=null){game.onResume();game.evaluateJavascript("window.dispatchEvent(new Event('focus'))",null);}}
    @Override protected void onDestroy(){if(tts!=null){tts.stop();tts.shutdown();}super.onDestroy();}
    public class SpeechBridge {
        @JavascriptInterface public void stop(){runOnUiThread(()->{if(tts!=null)tts.stop();});}
        @JavascriptInterface public boolean speak(String phrase){
            if(!ttsReady||phrase==null||phrase.length()>1000||tts==null)return false;
            runOnUiThread(()->{if(ttsReady&&tts!=null)tts.speak(phrase,TextToSpeech.QUEUE_FLUSH,null,"truck-study");});
            return true;
        }
    }
}
