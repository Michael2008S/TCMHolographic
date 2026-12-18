import Foundation
import NaturalLanguage

// The browser explicitly requests one local comparison. No microphone, network or model downloads.
struct Request: Decodable {
    let query: String
    let topics: [String:[String]]
}
struct Result: Encodable {
    let key: String
    let distance: Double
    let margin: Double
}
guard let encoder = NLEmbedding.sentenceEmbedding(for: .simplifiedChinese) else {
    FileHandle.standardError.write(Data("本机不提供中文句向量。\n".utf8))
    exit(2)
}
if CommandLine.arguments.contains("--check") {
    print("中文句向量可用，维数为 \(encoder.dimension)")
    exit(0)
}
let decoder = JSONDecoder()
if CommandLine.arguments.contains("--encode") {
    let strings = try decoder.decode([String].self, from: FileHandle.standardInput.readDataToEndOfFile())
    let vectors = strings.map { encoder.vector(for:$0) ?? [] }
    FileHandle.standardOutput.write(try JSONEncoder().encode(vectors))
    exit(0)
}
let input = try decoder.decode(Request.self,from:FileHandle.standardInput.readDataToEndOfFile())
let ranked = input.topics.compactMap { key, samples -> (String,Double)? in
    let distances = samples.map { sample in
        let base = encoder.distance(between:input.query,and:sample)
        // A matching anatomy term helps disambiguate similarly worded questions.
        let terms = ["骨头","骨架","肌群","脑部","神经","呼吸","气管","骨骼","背部","腹部","胸腹","器官","脏器","配对","制约","布散","收敛"]
        let bonus = terms.contains { sample.contains($0) && input.query.contains($0) }
        return max(0,base - (bonus ? 0.105 : 0))
    }.filter { $0.isFinite }
    guard let best = distances.min() else { return nil }
    return (key,best)
}.sorted { $0.1 < $1.1 }
guard ranked.count >= 2 else { exit(3) }
let output = Result(key:ranked[0].0,distance:ranked[0].1,margin:ranked[1].1-ranked[0].1)
FileHandle.standardOutput.write(try JSONEncoder().encode(output))
