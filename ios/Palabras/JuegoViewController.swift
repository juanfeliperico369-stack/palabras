import UIKit
import WebKit

/// El juego (index.html) en una WKWebView a pantalla completa, con un esquema propio para que la partida quede guardada.
final class JuegoViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private static let inicio = URL(string: "palabras://juego/index.html")!
    private var web: WKWebView!
    private var tienda: Tienda?

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func loadView() {
        let conf = WKWebViewConfiguration()
        conf.setURLSchemeHandler(EsquemaJuego(), forURLScheme: "palabras")
        conf.allowsInlineMediaPlayback = true
        conf.mediaTypesRequiringUserActionForPlayback = []
        let uc = WKUserContentController()
        uc.add(PuenteDebil(self), name: "guardar")
        if Bundle.main.bundleIdentifier?.hasSuffix(".completo") != true {
            tienda = Tienda { [weak self] js in self?.web?.evaluateJavaScript(js, completionHandler: nil) }
            uc.add(PuenteDebil(self), name: "palabras")
        }
        uc.addUserScript(WKUserScript(source: Self.puenteJS, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        conf.userContentController = uc
        web = WKWebView(frame: .zero, configuration: conf)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsLinkPreview = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.scrollView.isScrollEnabled = false
        web.isOpaque = false
        web.backgroundColor = UIColor(named: "Fondo")
        web.scrollView.backgroundColor = UIColor(named: "Fondo")
        view = web
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        web.load(URLRequest(url: Self.inicio))
    }

    /// Guardar en un archivo y compartir abren el menú del iPhone. La voz la pone el propio navegador interno.
    private static let puenteJS = """
    window.AndroidBridge = {
      guardar: (n, t, x) => webkit.messageHandlers.guardar.postMessage({ n, x }),
      compartir: (x) => webkit.messageHandlers.guardar.postMessage({ x })
    };
    """

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let d = m.body as? [String: Any] else { return }
        if m.name == "palabras" {
            tienda?.recibir(d)
            return
        }
        let texto = d["x"] as? String ?? ""
        guard let nombre = d["n"] as? String else { return compartir(texto) }
        let u = FileManager.default.temporaryDirectory.appendingPathComponent(nombre.replacingOccurrences(of: "/", with: "_"))
        if (try? Data(texto.utf8).write(to: u, options: .atomic)) != nil { compartir(u) }
    }

    private func compartir(_ cosa: Any) {
        let a = UIActivityViewController(activityItems: [cosa], applicationActivities: nil)
        a.popoverPresentationController?.sourceView = view
        a.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.maxY - 80, width: 1, height: 1)
        present(a, animated: true)
    }

    // El juego se queda dentro; los enlaces van a Safari
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let u = a.request.url
        if u?.scheme == "palabras" || u?.scheme == "about" { return decisionHandler(.allow) }
        if let u, u.scheme == "https" { UIApplication.shared.open(u) }
        decisionHandler(.cancel)
    }

    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url, u.scheme == "https" { UIApplication.shared.open(u) }
        return nil
    }

    /// Si iOS cierra el proceso web por memoria, el juego vuelve a abrirse en el último guardado.
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) {
        w.load(URLRequest(url: Self.inicio))
    }
}

/// Evita que WKUserContentController retenga al controlador.
final class PuenteDebil: NSObject, WKScriptMessageHandler {
    private weak var destino: WKScriptMessageHandler?
    init(_ d: WKScriptMessageHandler) { destino = d }
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        destino?.userContentController(c, didReceive: m)
    }
}

/// Entrega index.html desde el paquete de la app; cualquier otra ruta no existe.
final class EsquemaJuego: NSObject, WKURLSchemeHandler {
    func webView(_ w: WKWebView, start t: WKURLSchemeTask) {
        guard let url = t.request.url, url.lastPathComponent == "index.html",
              let f = Bundle.main.url(forResource: "index", withExtension: "html"), let datos = try? Data(contentsOf: f) else {
            return t.didFailWithError(URLError(.fileDoesNotExist))
        }
        t.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": "text/html; charset=utf-8", "Content-Length": String(datos.count)])!)
        t.didReceive(datos)
        t.didFinish()
    }

    func webView(_ w: WKWebView, stop t: WKURLSchemeTask) {}
}
