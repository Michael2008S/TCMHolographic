import {gzip} from 'pako'

// The published mesh and player URLs include a digest of the compressed bytes. Node
// ships different zlib implementations across platforms. Keep the original
// level, zero timestamp and gzip OS byte (19, macOS) with the pinned encoder.
export function gzipAsset(bytes){
 return Buffer.from(gzip(bytes,{level:9,header:{time:0,os:19}}))
}
