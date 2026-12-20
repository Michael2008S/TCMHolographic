import Foundation
import Speech
import AVFoundation

// The helper receives only bounded mono 16 kHz Int16 samples on stdin.
if #available(macOS 26, *) {
    // Check installed packs only. Never download a locale or substitute an
    // online recognizer. Keep the original --check and streaming defaults.
    let supported = ["zh_CN", "zh_TW", "en_US"]
    let locales = await DictationTranscriber.installedLocales
    func installed(_ id: String) -> Locale? {
        locales.first { $0.identifier.replacingOccurrences(of: "-", with: "_") == id }
    }
    if CommandLine.arguments.contains("--check") && CommandLine.arguments.contains("--list") {
        for id in supported {
            guard let locale = installed(id) else { continue }
            let check = DictationTranscriber(locale: locale, preset: .shortDictation)
            if let f = await SpeechAnalyzer.bestAvailableAudioFormat(compatibleWith: [check]),
               f.channelCount == 1, f.sampleRate == 16000, f.commonFormat == .pcmFormatInt16 {
                print(id)
            }
        }
        exit(0)
    }
    let selected = CommandLine.arguments.first(where: { $0.hasPrefix("--locale=") })
    let id = selected.map { String($0.dropFirst("--locale=".count)) } ?? "zh_CN"
    guard supported.contains(id), let locale = installed(id) else { exit(2) }
    let live = CommandLine.arguments.contains("--stream")
    let module = DictationTranscriber(locale: locale, preset: live ? .progressiveShortDictation : .shortDictation)
    guard let format = await SpeechAnalyzer.bestAvailableAudioFormat(compatibleWith: [module]),
          format.channelCount == 1, format.sampleRate == 16000, format.commonFormat == .pcmFormatInt16
    else { exit(3) }
    if CommandLine.arguments.contains("--check") {
        print(id)
        exit(0)
    }
    let results = module.results
    let analyzer = SpeechAnalyzer(modules: [module])
    let stream = AsyncStream<AnalyzerInput>.makeStream()
    do {
        let context = AnalysisContext()
        context.contextualStrings[.general] = Array(CommandLine.arguments.dropFirst().filter { !$0.hasPrefix("--") })
        try await analyzer.setContext(context)
        let result = Task.detached {
            // Volatile hypotheses replace a time range. Never concatenate each revision.
            var segments: [(Double, String)] = []
            var text = ""
            for try await segment in results {
                let start = segment.range.start.seconds
                segments.removeAll { $0.0 > start }
                segments.append((segment.range.end.seconds, String(segment.text.characters)))
                text = segments.map { $0.1 }.joined()
                if live {
                    let data = try JSONEncoder().encode(["partial": text])
                    FileHandle.standardOutput.write(data + Data([10]))
                }
            }
            return text
        }
        let input = Task.detached {
            var count = 0
            var pending = Data(count: 9600)
            while true {
                let data = FileHandle.standardInput.availableData
                count += data.count
                if count > 640000 { exit(4) }
                pending.append(data)
                if data.isEmpty {
                    if count < 3200 || !count.isMultiple(of: 2) { exit(4) }
                    pending.append(Data(count: 32000))
                }
                while pending.count >= 3200 || (data.isEmpty && !pending.isEmpty) {
                    let size = min(3200, pending.count)
                    guard let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(size / 2)),
                          let samples = buffer.int16ChannelData else { exit(4) }
                    buffer.frameLength = buffer.frameCapacity
                    pending.copyBytes(to: UnsafeMutableRawBufferPointer(start: samples[0], count: size), count: size)
                    stream.continuation.yield(AnalyzerInput(buffer: buffer))
                    pending.removeFirst(size)
                }
                if data.isEmpty { break }
            }
            stream.continuation.finish()
        }
        _ = try await analyzer.analyzeSequence(stream.stream)
        await input.value
        try await analyzer.finalizeAndFinishThroughEndOfInput()
        let text = try await result.value
        if live {
            let data = try JSONEncoder().encode(["final": text])
            FileHandle.standardOutput.write(data + Data([10]))
        } else { print(text) }
    } catch { exit(5) }
} else { exit(2) }
