/* The page in the engine of Safari (macOS only, no installation):
     swiftc -O safari.swift -o /tmp/safari && /tmp/safari ../index.html /tmp/sf_ 1280 800
   Opens the page in a window outside the screen with an empty store of its own, uses it, and saves a picture after every step.
   More steps can be given as further arguments: JavaScript that returns a text; "wrong…" counts as a mistake. */
import Cocoa
import WebKit
class D: NSObject, WKNavigationDelegate { var done: (() -> Void)?; func webView(_ w: WKWebView, didFinish n: WKNavigation!) { done?() } }
let a = CommandLine.arguments
if a.count < 5 { print("safari page.html /folder/prefix width height [javascript …]"); exit(2) }
let app = NSApplication.shared; app.setActivationPolicy(.prohibited)
let W = Double(a[3])!, H = Double(a[4])!, cfg = WKWebViewConfiguration(); cfg.websiteDataStore = .nonPersistent()
let v = WKWebView(frame: NSRect(x: 0, y: 0, width: W, height: H), configuration: cfg), d = D(); v.navigationDelegate = d
let win = NSWindow(contentRect: NSRect(x: -4000, y: -4000, width: W, height: H), styleMask: [.borderless], backing: .buffered, defer: false); win.contentView = v
let u = URL(fileURLWithPath: a[1]).absoluteURL.standardizedFileURL; var c = URLComponents(url: u, resolvingAgainstBaseURL: false)!; c.query = "still&nointro"
let steps = [
  "window.ERR=[];addEventListener('error',e=>ERR.push(e.message));for(let i=0;i<800&&!window.ready;i++)await new Promise(r=>setTimeout(r,25));if(!window.ready)return 'wrong: not ready';UI.setLang('en');UI.cta(false);return 'ready after '+Math.round(window.ready)+' ms'",
  /* a birth put into the form */
  "UI.left('me');const set=(i,x)=>{const e=document.getElementById(i);e.focus();e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));};set('bf-name','Asha');set('bf-d','14');set('bf-m','8');set('bf-y','1990');set('bf-h','6');set('bf-mi','30');document.querySelector('#bf-ap [data-v=AM]').click();set('bf-p-i','Jaisalmer');await new Promise(r=>setTimeout(r,500));document.getElementById('bf-p-i').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));document.querySelector('.bf .now.go').click();App.run(5,.05);const t=new Date(C.t).toISOString();return (t==='1990-08-14T01:00:00.000Z'&&People.name(C.x)==='Asha'?'birth ':'wrong birth ')+t+' '+T(C.x.at.n)",
  "UI.mode('g');UI.view('c');App.run(5,.05);let o=0;for(const p of PL){UI.pickBody('t',p);App.run(.5,.05);if(S.sel&&S.sel.p===p&&document.querySelectorAll('#p-info .dr').length)o++;}return (o===9?'':'wrong ')+'drishti of '+o+' of 9 grahas'",
  "document.querySelector('#p-info [data-a=near]').click();App.run(4,.05);return S.close?'close look':'wrong: no close look'",
  "UI.clear();UI.view('s');App.run(6,.05);return 'sky'",
  "return ERR.length?'wrong: '+ERR.join(' | '):'no error in the page'"]
var ex = steps + Array(a[5...]), i = 0, wrong = 0
func next() { if ex.isEmpty { print(wrong == 0 ? "right" : "wrong \(wrong)"); exit(wrong == 0 ? 0 : 1) }; let e = ex.removeFirst(), k = i; i += 1
  v.callAsyncJavaScript(e, arguments: [:], in: nil, in: .page) { r in
    switch r { case .success(let x): let s = "\(x ?? "nil")"; if s.hasPrefix("wrong") { wrong += 1 }; print(k, s); case .failure(let q): wrong += 1; print(k, "wrong:", q.localizedDescription, (q as NSError).userInfo["WKJavaScriptExceptionMessage"] ?? "") }
    /* outside the screen moving parts stand still: show them at their end */
    v.evaluateJavaScript("document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});0") { _, _ in
    let s = WKSnapshotConfiguration(); s.afterScreenUpdates = true
    v.takeSnapshot(with: s) { im, _ in if let t = im?.tiffRepresentation, let b = NSBitmapImageRep(data: t), let p = b.representation(using: .png, properties: [:]) { try? p.write(to: URL(fileURLWithPath: a[2] + "\(k).png")) }; next() } } } }
d.done = { next() }; v.loadFileURL(c.url!, allowingReadAccessTo: u.deletingLastPathComponent())
DispatchQueue.main.asyncAfter(deadline: .now() + 60) { print("wrong: timeout"); exit(1) }
app.run()
