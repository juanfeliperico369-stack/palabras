import Foundation
import StoreKit

/// Compras de la App Store (StoreKit 2), con el mismo contrato que Tienda.java en Android.
/// Los productos se crean en App Store Connect como "com.onezero.palabras." + sku.
final class Tienda {
    private let prefijo = "com.onezero.palabras."
    private let js: (String) -> Void
    private var escucha: Task<Void, Never>?

    init(js: @escaping (String) -> Void) {
        self.js = js
        escucha = Task { [weak self] in
            for await r in Transaction.updates {
                if case .verified(let t) = r { await self?.entregar(t) }
            }
        }
    }

    deinit { escucha?.cancel() }

    func recibir(_ d: [String: Any]) {
        switch d["que"] as? String {
        case "comprar":
            if let sku = d["sku"] as? String { Task { await comprar(sku) } }
        case "restaurar":
            Task {
                try? await AppStore.sync()
                await restaurar()
            }
        case "precios":
            // El juego lo pide al arrancar: es el momento de poner al día lo comprado
            if let skus = d["skus"] as? [String] {
                Task {
                    await precios(skus)
                    await restaurar()
                }
            }
        case "anuncio":
            // Sin el SDK de anuncios en iOS todavía: el juego sigue de una vez
            Task { @MainActor in self.llamar("finAnuncio", "") }
        default: break
        }
    }

    @MainActor private func precios(_ skus: [String]) async {
        guard let ps = try? await Product.products(for: skus.map { prefijo + $0 }), !ps.isEmpty else { return }
        mandar("alPrecios", Dictionary(ps.map { (corto($0.id), $0.displayPrice) }, uniquingKeysWith: { a, _ in a }))
    }

    @MainActor private func comprar(_ sku: String) async {
        do {
            guard let p = try await Product.products(for: [prefijo + sku]).first else { return llamar("msgTienda", "sin") }
            switch try await p.purchase() {
            case .success(.verified(let t)): await entregar(t)
            case .success(.unverified): llamar("msgTienda", "error")
            case .pending: llamar("msgTienda", "espera")
            default: break
            }
        } catch {
            llamar("msgTienda", "error")
        }
    }

    @MainActor private func entregar(_ t: Transaction) async {
        await t.finish()
        if t.revocationDate == nil { avisar([corto(t.productID)], nueva: true) } else { await restaurar() }
    }

    @MainActor private func restaurar() async {
        var skus: [String] = []
        for await r in Transaction.currentEntitlements {
            if case .verified(let t) = r, t.revocationDate == nil { skus.append(corto(t.productID)) }
        }
        avisar(skus, nueva: false)
    }

    private func corto(_ id: String) -> String { id.hasPrefix(prefijo) ? String(id.dropFirst(prefijo.count)) : id }

    @MainActor private func avisar(_ skus: [String], nueva: Bool) {
        mandar("alComprar", ["skus": skus, "nueva": nueva ? 1 : 0, "quita": nueva ? 0 : 1])
    }

    @MainActor private func mandar(_ f: String, _ o: Any) {
        if let d = try? JSONSerialization.data(withJSONObject: o), let s = String(data: d, encoding: .utf8) { llamar(f, s) }
    }

    @MainActor private func llamar(_ f: String, _ dato: String) {
        guard let d = try? JSONSerialization.data(withJSONObject: [dato]), let s = String(data: d, encoding: .utf8) else { return }
        js("window.\(f) && window.\(f).apply(null, \(s))")
    }
}
