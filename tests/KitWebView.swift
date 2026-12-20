import AppKit
import WebKit

// Test instructions come from tests/webkit.mjs. Load local kit files in a
// non-persistent store, without using an existing Safari profile.
struct Step: Decodable {
  let file: String?
  let label: String
  let action: String?
  let condition: String
}

struct Failure: Error, CustomStringConvertible {
  let description: String
  init(_ message: String) { description = message }
}

@MainActor final class KitWebView: NSObject, WKNavigationDelegate {
  let view: WKWebView
  let window: NSWindow
  let root: URL
  var loaded: WKNavigation?
  var navigationError: Error?

  init(root: URL) {
    self.root = root
    let config = WKWebViewConfiguration()
    config.websiteDataStore = .nonPersistent()
    let js = """
      window.kitErrors=[]
      window.addEventListener('error',e=>window.kitErrors.push(e.message||'load error'))
      window.addEventListener('unhandledrejection',e=>window.kitErrors.push(String(e.reason)))
      """
    config.userContentController.addUserScript(
      WKUserScript(
        source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    let frame = NSRect(x: 0, y: 0, width: 390, height: 664)
    view = WKWebView(frame: frame, configuration: config)
    window = NSWindow(contentRect: frame, styleMask: .borderless, backing: .buffered, defer: false)
    super.init()
    view.navigationDelegate = self
    // Keep a render surface for WebGL without receiving clicks or focus.
    window.isReleasedWhenClosed = false
    window.ignoresMouseEvents = true
    window.alphaValue = 0.01
    window.contentView = view
    // Fully occluded WebKit views enter document.hidden. Leave the test view
    // non-key and click-through, but visible to the compositor for real RAF.
    window.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle, .transient]
    window.level = .floating
    window.orderFrontRegardless()
  }

  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { loaded = navigation }
  func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
    navigationError = error
  }
  func webView(
    _ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
    withError error: Error
  ) { navigationError = error }
  func webView(
    _ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
    decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
  ) {
    // The atlas creates its sandboxed card from an inline document. Allow
    // that exact child navigation only, with no file or network fetch.
    if action.request.url?.absoluteString == "about:srcdoc",
      action.targetFrame?.isMainFrame == false, action.sourceFrame.isMainFrame,
      let parent = action.sourceFrame.request.url, parent.isFileURL,
      parent.resolvingSymlinksInPath().path == root.appendingPathComponent("acceptance/atlas.html").resolvingSymlinksInPath().path
    {
      decisionHandler(.allow)
      return
    }
    guard let url = action.request.url, url.isFileURL,
      url.resolvingSymlinksInPath().path.hasPrefix(root.path + "/")
    else {
      navigationError = Failure("Navigation outside the local kit")
      decisionHandler(.cancel)
      return
    }
    decisionHandler(.allow)
  }

  func load(_ file: String) async throws {
    loaded = nil
    let url = root.appendingPathComponent(file)
    guard let requested = view.loadFileURL(url, allowingReadAccessTo: root) else {
      throw Failure("Cannot load " + file)
    }
    for _ in 0..<450 {
      if let error = navigationError { throw error }
      if loaded === requested { return }
      try await Task.sleep(nanoseconds: 200_000_000)
    }
    throw Failure("Load timed out " + file)
  }

  func script(_ source: String) async throws -> String {
    let js = """
      (() => {
        const $=q=>q.startsWith('#observation ') ?
          document.querySelector('#observation')?.shadowRoot?.querySelector(q.slice('#observation '.length)) :
          document.querySelector(q)
        const select=(item,value)=>{
          item.value=value
          for(const event of ['input','change'])item.dispatchEvent(new Event(event,{bubbles:true}))
        }
        \(source)
      })()
      """
    return try await view.evaluateJavaScript(js) as? String ?? ""
  }

  func check(_ step: Step) async throws {
    if let file = step.file { try await load(file) }
    if let action = step.action { _ = try await script(action + "\nreturn 'done'") }
    for _ in 0..<(step.file == nil ? 100 : 500) {
      try await Task.sleep(nanoseconds: 180_000_000)
      if let error = navigationError { throw error }
      let status = try await script(
        """
        if(window.kitErrors.length)return JSON.stringify(window.kitErrors)
        return (\(step.condition)) ? 'pass' : 'pending'
        """)
      if status == "pass" {
        print("PASS", step.label)
        return
      }
      if status != "pending" { throw Failure(step.label + " " + status) }
    }
    // Only fixed test UI, never the text of a question, user notes or credentials.
    let info = try await script("""
      return JSON.stringify({
        viewport:[innerWidth,innerHeight,document.documentElement.scrollWidth],
        hidden:document.hidden,articles:document.querySelectorAll('article').length,
        title:$('#projectTitle')?.textContent,paused:$('#projectPause')?.textContent,
        markers:[...document.querySelectorAll('.linkedBodyLabel')].map(item=>item.offsetWidth),
        canvas:$('#atlas')?.width
      })
      """)
    throw Failure("Timed out " + step.label + " " + info)
  }

  func run(_ steps: [Step]) async throws {
    defer { window.orderOut(nil) }
    for step in steps { try await check(step) }
  }
}

@main struct Runner {
  @MainActor static func main() {
    guard CommandLine.arguments.count == 2 else { exit(2) }
    let app = NSApplication.shared
    app.setActivationPolicy(.prohibited)
    let root = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
      .resolvingSymlinksInPath()
    let kit = KitWebView(root: root)
    Task { @MainActor in
      do {
        let steps = try JSONDecoder().decode(
          [Step].self, from: FileHandle.standardInput.readDataToEndOfFile())
        try await kit.run(steps)
        exit(0)
      } catch {
        print("FAILED", error)
        exit(1)
      }
    }
    app.run()
  }
}
