package jp.uriage.nippo;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.os.Build;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class MainActivity extends Activity {
  private static final int REQ_SAVE = 1;
  private static final int REQ_OPEN = 2;
  private ValueCallback<Uri[]> fileCb;
  private WebView web;
  private byte[] pending;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().setStatusBarColor(Color.parseColor("#13804A"));
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (url.startsWith("http")) { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); return true; }
        return false;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (fileCb != null) fileCb.onReceiveValue(null);
        fileCb = cb;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        try { startActivityForResult(i, REQ_OPEN); } catch (Exception e) { fileCb.onReceiveValue(null); fileCb = null; return false; }
        return true;
      }
    });
    web.addJavascriptInterface(new Bridge(), "Android");
    setContentView(web);
    web.loadUrl("file:///android_asset/index.html");
  }

  private File dataFile() { return new File(getFilesDir(), "data.json"); }

  public class Bridge {
    @JavascriptInterface public String load() {
      try {
        File f = dataFile();
        if (!f.exists()) return "";
        byte[] buf = new byte[(int) f.length()];
        FileInputStream in = new FileInputStream(f);
        int off = 0, n;
        while (off < buf.length && (n = in.read(buf, off, buf.length - off)) > 0) off += n;
        in.close();
        return new String(buf, "UTF-8");
      } catch (Exception e) { return ""; }
    }
    @JavascriptInterface public boolean save(String json) {
      try {
        File tmp = new File(getFilesDir(), "data.json.tmp");
        FileOutputStream out = new FileOutputStream(tmp);
        out.write(json.getBytes("UTF-8"));
        out.getFD().sync();
        out.close();
        return tmp.renameTo(dataFile());
      } catch (Exception e) { return false; }
    }
    @JavascriptInterface public void copy(final String text) {
      runOnUiThread(new Runnable() { public void run() {
        ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        cm.setPrimaryClip(ClipData.newPlainText("売上日報", text));
      }});
    }
    @JavascriptInterface public void setBar(final String hex) {
      runOnUiThread(new Runnable() { public void run() {
        try {
          int c = Color.parseColor(hex);
          getWindow().setStatusBarColor(c);
          if (Build.VERSION.SDK_INT >= 23) {
            double lum = (0.299 * Color.red(c) + 0.587 * Color.green(c) + 0.114 * Color.blue(c)) / 255.0;
            View d = getWindow().getDecorView();
            int f = d.getSystemUiVisibility();
            f = lum > 0.6 ? (f | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR) : (f & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
            d.setSystemUiVisibility(f);
          }
        } catch (Exception e) { }
      }});
    }
    @JavascriptInterface public void saveFile(String b64, final String name, final String mime) {
      pending = Base64.decode(b64, Base64.DEFAULT);
      runOnUiThread(new Runnable() { public void run() {
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(mime);
        i.putExtra(Intent.EXTRA_TITLE, name);
        startActivityForResult(i, REQ_SAVE);
      }});
    }
  }

  @Override protected void onActivityResult(int req, int res, Intent data) {
    if (req == REQ_OPEN) {
      if (fileCb != null) {
        Uri u = (res == RESULT_OK && data != null) ? data.getData() : null;
        fileCb.onReceiveValue(u != null ? new Uri[]{u} : null);
        fileCb = null;
      }
      return;
    }
    if (req != REQ_SAVE) return;
    boolean ok = false;
    if (res == RESULT_OK && data != null && data.getData() != null && pending != null) {
      try {
        // "wt": when an existing file is overwritten, cut off what is left of the old, longer content.
        OutputStream out;
        try { out = getContentResolver().openOutputStream(data.getData(), "wt"); }
        catch (Exception e) { out = getContentResolver().openOutputStream(data.getData()); }
        out.write(pending);
        out.close();
        ok = true;
      } catch (Exception e) { ok = false; }
    }
    pending = null;
    web.evaluateJavascript("window.__fileSaved&&window.__fileSaved(" + ok + ")", null);
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("window.__back?window.__back():false", new ValueCallback<String>() {
      public void onReceiveValue(String r) { if (!"true".equals(r)) finish(); }
    });
  }
}
