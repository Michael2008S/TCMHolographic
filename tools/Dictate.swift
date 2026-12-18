import Foundation
import Speech
import AVFoundation

// Only signed 16-bit mono 16 kHz samples on stdin. No files, device access or downloads.
if #available(macOS 26, *) {
    guard let locale = await DictationTranscriber.installedLocales.first(where: {
        $0.identifier.replacingOccurrences(of: "-", with: "_") == "zh_CN"
    }) else { exit(2) }
    let module = DictationTranscriber(locale: locale, preset: .shortDictation)
    guard let format = await SpeechAnalyzer.bestAvailableAudioFormat(compatibleWith: [module]),
          format.channelCount == 1, format.sampleRate == 16000, format.commonFormat == .pcmFormatInt16
    else { exit(3) }
    if CommandLine.arguments.contains("--check") {
        print("zh_CN")
        exit(0)
    }
    let data = FileHandle.standardInput.readDataToEndOfFile()
    guard data.count >= 3200, data.count <= 640000, data.count.isMultiple(of: 2) else { exit(4) }
    let audio = Data(count: 9600) + data + Data(count: 32000)
    let results = module.results
    let analyzer = SpeechAnalyzer(modules: [module])
    let stream = AsyncStream<AnalyzerInput>.makeStream()
    for start in stride(from: 0, to: audio.count, by: 3200) {
        let end = min(start + 3200, audio.count)
        guard let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount((end - start) / 2)),
              let samples = buffer.int16ChannelData else { exit(4) }
        buffer.frameLength = buffer.frameCapacity
        audio.copyBytes(to: UnsafeMutableRawBufferPointer(start: samples[0], count: end - start), from: start..<end)
        stream.continuation.yield(AnalyzerInput(buffer: buffer))
    }
    stream.continuation.finish()
    do {
        let context = AnalysisContext()
        context.contextualStrings[.general] = Array(CommandLine.arguments.dropFirst())
        try await analyzer.setContext(context)
        let result = Task.detached {
            var text = ""
            for try await segment in results {
                text += String(segment.text.characters)
            }
            return text
        }
        _ = try await analyzer.analyzeSequence(stream.stream)
        try await analyzer.finalizeAndFinishThroughEndOfInput()
        print(try await result.value)
    } catch { exit(5) }
} else { exit(2) }
