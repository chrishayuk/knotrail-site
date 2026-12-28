import AppKit
import SwiftUI

// Becomes main.swift in a copy of the app: see app-screens.sh. It draws the windows of the
// app into files, and never puts one on the screen.
final class Hidden: NSWindow {
  override func constrainFrameRect(_ r: NSRect, to screen: NSScreen?) -> NSRect { r }
}
enum Shot { nonisolated(unsafe) static var position = 0; nonisolated(unsafe) static var grid = 5; nonisolated(unsafe) static var live: String? }
@MainActor func pause(_ s: Double) async { try? await Task.sleep(nanoseconds: UInt64(s * 1e9)) }
@MainActor func draw(_ w: NSWindow, _ name: String) throws {
  let v = w.contentView!.superview!
  v.layoutSubtreeIfNeeded()
  let rep = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: Int(v.bounds.width) * 2, pixelsHigh: Int(v.bounds.height) * 2,
    bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
    bytesPerRow: 0, bitsPerPixel: 0)!
  rep.size = v.bounds.size
  v.cacheDisplay(in: v.bounds, to: rep)
  try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: CommandLine.arguments[1] + "/" + name + ".png"))
}
@MainActor func window<V: View>(_ v: V, _ size: NSSize?, _ title: String) -> NSWindow {
  let w = Hidden(contentRect: NSRect(x: -6000, y: -6000, width: 980, height: 620),
    styleMask: size == nil ? [.titled] : [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView], backing: .buffered, defer: false)
  w.appearance = NSAppearance(named: .darkAqua)
  w.title = title
  let host = NSHostingController(rootView: v)
  w.contentViewController = host
  if let size { w.toolbarStyle = .unified; w.setFrame(NSRect(origin: NSPoint(x: -6000, y: -6000), size: size), display: true) }
  else { w.setContentSize(host.view.fittingSize) }
  return w
}
@MainActor func tours() async throws {
  for i in 0..<10 {
    Shot.position = i; Shot.grid = i == 2 ? 0 : 5
    let w = window(GridTour(), nil, "Grid operations"); await pause(0.4)
    try draw(w, String(format: "tour-%02d", i + 1))
  }
  for (name, title, symbol, text, picks) in [
    ("shop", "Waiting and changing the past", "hourglass", shopRecording, ["payment", "payment", "payment", "payment", "payment", "buyer", "stock", "stock"]),
    ("reason", "Same answer, different reason", "checkmark.seal", auditRecording, ["total", "bill", "audit", "total"]),
  ] {
    let frames = try LiveRecording.read(text).frames
    for i in frames.indices {
      Shot.position = i; Shot.live = frames[i].operations.first { $0.name == picks[i] }?.id
      let w = window(LiveTour(title: title, symbol: symbol, recording: text), nil, title); await pause(0.4)
      try draw(w, String(format: "\(name)-%02d", i + 1))
    }
  }
}
@MainActor func live() async throws {
  FileManager.default.changeCurrentDirectoryPath(CommandLine.arguments[2])
  let size = NSSize(width: 980, height: 642)
  var s = LiveSession(), w = window(LiveGraph(session: s).frame(minWidth: 980, minHeight: 620), size, "shop")
  func pick(_ n: String) { s.selected = s.status?.operations.first { $0.name == n }?.id }
  func shot(_ n: String) async throws { await pause(1); if let f = s.failure { print(n, f) }; try draw(w, n) }
  await s.demo(URL(string: "shop")!)
  s.next = ["ada": "1", "delivery": "3", "backup": "4"]
  try await shot("live-01")
  await s.observe(); pick("payment"); try await shot("live-02")
  await s.observe(); pick("stock"); try await shot("live-03")
  await s.go(to: 0); await s.correct("delivery", to: "12"); await s.go(to: 1); try await shot("live-04")
  s.next = ["grace": "1"]; await s.observe(); pick("payment"); try await shot("live-05")
  await s.check(); try await shot("live-06")
  s = LiveSession(); w = window(LiveGraph(session: s).frame(minWidth: 980, minHeight: 620), size, "sales")
  await s.start(URL(string: "sales")!, plan: URL(string: "audit.json")!)
  s.next = ["left": "3", "right": "4"]; await s.observe(); try await shot("try-01")
  await s.attempt(URL(string: "audit-swapped.json")!); try await shot("try-02")
  await s.revise(URL(string: "audit-swapped.json")!); try await shot("try-03")
  await s.check(); try await shot("try-04")
}
@MainActor func shoot() async throws {
  let m = Studio()
  m.saved = []
  let w = Hidden(contentRect: NSRect(x: -6000, y: -6000, width: 1320, height: 768),
    styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView], backing: .buffered, defer: false)
  w.appearance = NSAppearance(named: .darkAqua)
  w.toolbarStyle = .unified
  w.contentViewController = NSHostingController(rootView: Workbench(m: m).frame(minWidth: 1050, minHeight: 680))
  w.setFrame(NSRect(x: -6000, y: -6000, width: 1320, height: 800), display: true)
  m.budget = "100"
  m.perform("demo", title: "Power grid")
  await pause(3)
  try draw(w, "move-1")
  m.execute(); await pause(1)
  try draw(w, "move-2")
  // What the button Repoint does, with 5 typed into the box.
  NotificationCenter.default.post(name: .init("repoint"), object: nil); await pause(1)
  try draw(w, "move-3")
  m.perform("edit", ["source": "1", "slot": "1", "target": "5"]); await pause(1)
  try draw(w, "move-4")
  m.execute(); await pause(1)
  try draw(w, "move-5")
  m.perform("changes", ["index": "0"]); await pause(1)
  try draw(w, "move-6")
  m.perform("select", ["index": "0"]); await pause(1)
  m.execute(); await pause(1)
  try draw(w, "move-7")
  print(m.caption, m.results, m.failure ?? "")
}
let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
Task { @MainActor in
  do { try await shoot(); try await tours(); try await live() } catch { print(error) }
  exit(0)
}
app.run()
