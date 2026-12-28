package com.onezero.palabras;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.content.pm.PackageInfoCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Locale;

/** Muestra el juego (un solo HTML dentro de la app) y le presta lo de Android: voz, micrófono, archivos y tienda. */
public class MainActivity extends ComponentActivity {
    private static final String ORIGEN = "appassets.androidplatform.net";
    private static final String INICIO = "https://" + ORIGEN + "/assets/index.html";

    private WebView web;
    private FrameLayout raiz;
    private Insets bordes;
    private boolean conTeclado;
    private byte[] porGuardar;
    private ValueCallback<Uri[]> alElegir;
    private ActivityResultLauncher<Intent> crearArchivo;
    private ActivityResultLauncher<Intent> elegirArchivo;
    private ActivityResultLauncher<Intent> oir;
    private Tienda tienda;
    private TextToSpeech voz;
    private volatile boolean vozLista;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        SharedPreferences prefs = prefs();
        raiz = new FrameLayout(this);
        raiz.setBackgroundColor(prefs.getInt("fondo", 0xFF14201B));
        web = new WebView(this);
        // Es un juego, no una página: sin rebote ni barras de desplazamiento
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setBackgroundColor(Color.TRANSPARENT);
        raiz.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(raiz);
        barrasClaras(prefs.getBoolean("claro", false));
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        // El juego ocupa toda la pantalla y recibe la medida de las barras; solo el teclado achica la vista
        ViewCompat.setOnApplyWindowInsetsListener(raiz, (v, insets) -> {
            Insets barras = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            Insets teclado = insets.getInsets(WindowInsetsCompat.Type.ime());
            conTeclado = teclado.bottom > barras.bottom;
            v.setPadding(0, 0, 0, conTeclado ? teclado.bottom : 0);
            bordes = barras;
            avisarBordes();
            return WindowInsetsCompat.CONSUMED;
        });

        crearArchivo = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), this::alCrearArchivo);
        elegirArchivo = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), this::alElegirArchivo);
        oir = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), r -> {
            ArrayList<String> l = r.getData() == null ? null : r.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            js("alOir", l == null || l.isEmpty() ? "" : l.get(0));
        });
        voz = new TextToSpeech(this, e -> vozLista = e == TextToSpeech.SUCCESS);

        WebSettings ajustes = web.getSettings();
        ajustes.setJavaScriptEnabled(true);
        ajustes.setDomStorageEnabled(true);
        ajustes.setMediaPlaybackRequiresUserGesture(false);
        ajustes.setAllowFileAccess(false);
        ajustes.setAllowContentAccess(true);
        ajustes.setTextZoom(100);

        WebViewAssetLoader cargador = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView vista, WebResourceRequest pedido) {
                return cargador.shouldInterceptRequest(pedido.getUrl());
            }

            @Override
            public void onPageCommitVisible(WebView vista, String url) {
                avisarBordes();
            }

            @Override
            public void onPageFinished(WebView vista, String url) {
                avisarBordes();
            }

            // Si el sistema cierra el motor web por falta de memoria, el juego se vuelve a abrir en el último guardado
            @Override
            public boolean onRenderProcessGone(WebView vista, RenderProcessGoneDetail detalle) {
                raiz.removeAllViews();
                recreate();
                return true;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView vista, WebResourceRequest pedido) {
                Uri destino = pedido.getUrl();
                if (ORIGEN.equals(destino.getHost())) return false;
                abrirFuera(destino);
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView vista, ValueCallback<Uri[]> callback, FileChooserParams parametros) {
                if (alElegir != null) alElegir.onReceiveValue(null);
                alElegir = callback;
                try {
                    elegirArchivo.launch(parametros.createIntent());
                } catch (ActivityNotFoundException e) {
                    alElegir = null;
                    return false;
                }
                return true;
            }
        });

        tienda = new Tienda(this, web);
        web.addJavascriptInterface(BuildConfig.COMPLETO ? new Puente() : new PuenteTienda(), "AndroidBridge");
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                web.evaluateJavascript("(window.atrasAndroid && window.atrasAndroid()) ? 1 : 0", r -> {
                    if (!"1".equals(r)) moveTaskToBack(true);
                });
            }
        });

        // Tras instalar una versión nueva se limpia la caché del WebView (la partida no se toca)
        try {
            long codigo = PackageInfoCompat.getLongVersionCode(getPackageManager().getPackageInfo(getPackageName(), 0));
            if (prefs.getLong("version", -1L) != codigo) {
                web.clearCache(true);
                prefs.edit().putLong("version", codigo).apply();
            }
        } catch (Exception ignored) {
        }
        if (Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true);
        web.loadUrl(INICIO);
    }

    private SharedPreferences prefs() {
        return getSharedPreferences("palabras", MODE_PRIVATE);
    }

    private void js(String f, String dato) {
        web.post(() -> web.evaluateJavascript("window." + f + " && window." + f + "(" + JSONObject.quote(dato) + ")", null));
    }

    private void avisarBordes() {
        if (web == null || bordes == null) return;
        float d = getResources().getDisplayMetrics().density;
        web.evaluateJavascript(String.format(Locale.US, "window.bordes && bordes(%.1f,%.1f,%.1f,%.1f)",
                bordes.top / d, bordes.right / d, conTeclado ? 0f : bordes.bottom / d, bordes.left / d), null);
    }

    /** Fondo claro: la hora y la batería se ven oscuras; fondo oscuro: se ven claras. */
    private void barrasClaras(boolean claras) {
        new WindowInsetsControllerCompat(getWindow(), raiz).setAppearanceLightStatusBars(claras);
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.alPausar && window.alPausar()", null);
        if (voz != null) voz.stop();
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        tienda.destruir();
        if (voz != null) voz.shutdown();
        web.destroy();
        super.onDestroy();
    }

    private void abrirFuera(Uri destino) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, destino));
        } catch (ActivityNotFoundException ignored) {
        }
    }

    private void alCrearArchivo(ActivityResult r) {
        byte[] datos = porGuardar;
        porGuardar = null;
        Uri destino = r.getData() != null ? r.getData().getData() : null;
        if (r.getResultCode() != Activity.RESULT_OK || destino == null || datos == null) return;
        try (OutputStream salida = getContentResolver().openOutputStream(destino)) {
            if (salida != null) salida.write(datos);
        } catch (Exception ignored) {
        }
    }

    private void alElegirArchivo(ActivityResult r) {
        if (alElegir == null) return;
        alElegir.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r.getResultCode(), r.getData()));
        alElegir = null;
    }

    /** Lo que el juego llama por window.AndroidBridge. */
    private class Puente {
        /** 1: hay voz para esa lengua · 0: no hay · -1: el motor de voz todavía está abriendo. */
        @JavascriptInterface
        public int hayVoz(String lengua) {
            if (!vozLista) return -1;
            return voz.isLanguageAvailable(Locale.forLanguageTag(lengua)) >= TextToSpeech.LANG_AVAILABLE ? 1 : 0;
        }

        @JavascriptInterface
        public void hablar(String texto, String lengua, float velocidad) {
            if (!vozLista || texto == null || texto.length() > 2000) return;
            if (voz.setLanguage(Locale.forLanguageTag(lengua)) < TextToSpeech.LANG_AVAILABLE) return;
            voz.setSpeechRate(Math.max(0.3f, Math.min(2f, velocidad)));
            voz.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "p");
        }

        /** El reconocimiento lo hace la app de voz del teléfono: Palabras no pide permiso de micrófono ni recibe el audio. */
        @JavascriptInterface
        public void escuchar(String lengua) {
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                    .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lengua)
                    .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            runOnUiThread(() -> {
                try {
                    oir.launch(i);
                } catch (ActivityNotFoundException e) {
                    js("alOir", "");
                }
            });
        }

        @JavascriptInterface
        public void guardar(String nombre, String tipo, String texto) {
            byte[] datos = texto == null ? new byte[0] : texto.getBytes(StandardCharsets.UTF_8);
            runOnUiThread(() -> {
                porGuardar = datos;
                try {
                    crearArchivo.launch(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                            .setType(tipo == null || tipo.isEmpty() ? "application/octet-stream" : tipo).putExtra(Intent.EXTRA_TITLE, nombre));
                } catch (ActivityNotFoundException e) {
                    porGuardar = null;
                }
            });
        }

        /** Colores de la ciudad actual, para las barras del sistema y el próximo arranque. */
        @JavascriptInterface
        public void barra(int claro, String fondo, String arriba) {
            int color;
            try {
                color = Color.parseColor(fondo);
            } catch (IllegalArgumentException | NullPointerException e) {
                return;
            }
            prefs().edit().putInt("fondo", color).putBoolean("claro", claro == 1).apply();
            runOnUiThread(() -> {
                raiz.setBackgroundColor(color);
                barrasClaras(claro == 1);
            });
        }

        @JavascriptInterface
        public void compartir(String texto) {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texto);
            runOnUiThread(() -> startActivity(Intent.createChooser(i, null)));
        }
    }

    /** Lo de la versión gratuita: compras y un anuncio por nivel. */
    private final class PuenteTienda extends Puente {
        @JavascriptInterface
        public void comprar(String sku) {
            tienda.comprar(sku);
        }

        @JavascriptInterface
        public void precios(String lista) {
            tienda.precios(lista);
        }

        @JavascriptInterface
        public void restaurar() {
            tienda.restaurar();
        }

        @JavascriptInterface
        public void anuncio() {
            tienda.anuncio();
        }

        @JavascriptInterface
        public void privacidadAnuncios() {
            tienda.privacidad();
        }
    }
}
