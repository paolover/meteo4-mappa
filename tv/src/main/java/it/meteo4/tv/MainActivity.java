package it.meteo4.tv;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.GeolocationPermissions;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

/** App per Android TV: la Meteo4 Mappa a tutto schermo, comandata dal telecomando. */
public class MainActivity extends Activity {
    private static final String URL = "https://paolover.github.io/meteo4-mappa/";
    private WebView web;
    private long lastBack = 0;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);   // la mappa resta accesa come uno schermo meteo
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(14, 74, 84));
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " Meteo4TV");               // il sito accende la modalità telecomando

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return false; }   // tutto dentro l'app
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                cb.invoke(origin, false, false);                                 // la TV non ha la posizione: si parte dall'Italia
            }
        });
        if (state != null) web.restoreState(state); else web.loadUrl(URL);
        web.requestFocus(View.FOCUS_DOWN);
        hideBars();
    }

    private void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override
    public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has) hideBars(); }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onPause() { web.onPause(); super.onPause(); }

    @Override
    public boolean onKeyDown(int code, KeyEvent e) {
        if (code == KeyEvent.KEYCODE_BACK) {
            // prima chiude finestre e schede nella pagina; se non c'è niente da chiudere, due volte Indietro per uscire
            web.evaluateJavascript("(window.tvBack && window.tvBack()) ? 'y' : 'n'", r -> {
                if (r != null && r.contains("y")) return;
                long now = System.currentTimeMillis();
                if (now - lastBack < 2500) finish();
                else { lastBack = now; Toast.makeText(this, "Premi ancora Indietro per uscire", Toast.LENGTH_SHORT).show(); }
            });
            return true;
        }
        if (code == KeyEvent.KEYCODE_MENU || code == KeyEvent.KEYCODE_PROG_RED) {
            web.evaluateJavascript("window.tvMenu && window.tvMenu()", null);
            return true;
        }
        if (code == KeyEvent.KEYCODE_CHANNEL_UP || code == KeyEvent.KEYCODE_MEDIA_FAST_FORWARD || code == KeyEvent.KEYCODE_PAGE_UP) {
            web.evaluateJavascript("window.tvZoom && window.tvZoom(1)", null); return true;
        }
        if (code == KeyEvent.KEYCODE_CHANNEL_DOWN || code == KeyEvent.KEYCODE_MEDIA_REWIND || code == KeyEvent.KEYCODE_PAGE_DOWN) {
            web.evaluateJavascript("window.tvZoom && window.tvZoom(-1)", null); return true;
        }
        return super.onKeyDown(code, e);
    }
}
