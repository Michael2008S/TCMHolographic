export function supports(version,minimum){
 const [major,minor]=version.split('.').map(Number)
 const [a,b]=minimum.split('.').map(Number)
 return major>a||major===a&&minor>=b
}
// Generate through the sender's own catalog and parser. A shot includes
// the original viewpoint and time. It never embeds test or user prose.
export function catalogRows({availableShots,shotKey,checkedPlan},{describeShare},t=.5){
 return availableShots().map(entry=>{
   const key=shotKey(entry)
   const steps=checkedPlan([key],[{index:0,seconds:10}])
   const {hash}=describeShare({kind:'projection',plan:{index:0,steps,t,extra:[]}})
   return {key,hash,entry}
 })
}
export const examples=[
 'shot/point/LU7/R/500','shot/fork/LU/R/840','shot/organ/lungs/front/500','shot/organ/colon/front/500',
 'shot/relation/G31/auto/500','shot/route/LU/auto/500','shot/route/LI/auto/500','shot/recap/G31/auto/500'
].map(k=>'#scene/1/'+k)

// Immutable local sources for old recipient and extension tests.
export const receivers=[
 ['3.3.0-preview.5','ef75014f22e3a729b4465eeb28155edf83a05ce9',399],
 ['3.6.0-preview.1','180f81c4ef8680f6ebb37c29b5609cdb7bc3478b',1782],
 ['3.7.0-preview.1','b053e23c09e9a7ac34bd11c64aa523c1b55d1751',1782],
 ['3.8.0-preview.1','6cd5bdad8f4138e2c49939757eb9144c0a5c5fd6',1900],
 ['3.8.1-preview.1','37ce669feaa6b785b020d3afc0990eaeb63243c2',1900],
 ['3.9.0-preview.1','fe7be846e604c5e6e1731daa82f3da0913946baa',1928],
 ['4.0.0-preview.1','4047fe83e225a14e6fe0e1d646a9c70bfaf77b9b',2198],
 ['4.0.1-preview.1','57215b670c23e0867b6dfd91a3fe7f17d2e3e24f',2198],
 ['4.1.0-preview.1','c78cea349d890221cf9f383b4f6f55ca8b7eb822',2225],
 ['4.2.0-preview.1','01dfbca474767d26772fc3bdcecf0752aac666f1',3282],
 ['4.2.1-preview.1','3a4294b901e856c157192ff0f8b1228b691a330c',3282],
 ['4.3.0-preview.1','aa3d75df8b9adc0bf3690685edc111f377758cc9',3282],
 ['4.4.0-preview.1','7ac812be33ae0cb341dcf1c3dd606c362af582a3',3282],
 ['4.4.1-preview.1','2406cfdc662150f0e20461073a95a775f479365d',3282],
 ['4.5.0-preview.1','713468cdba9472977bbfda2302b1f04112711e74',3282],
 ['4.6.0-preview.1','cb3a1e093875065a84babee319f96bf7115cbaf2',3282],
 ['4.6.1-preview.1','bc3ffbf31128391195b21b5d1dc48e1b7aa2d016',3282],
 ['4.7.0-preview.1','689a340db7728394008fc2d9287f3337cbdfefe7',3282],
 ['4.8.0-preview.1','735ea20089f57f585a64aa4e08f2fea97b377da0',3282],
 ['4.8.1-preview.1','098a6cc89cd7e2859164ca04b8b58a71211257d5',3282],
 ['4.9.0-preview.1','9037716debe97bdadc045ef39ad22295d7914a5a',3282],
 ['4.10.0-preview.1','5f61edf9a967d58f12f03575d25b177c8db7455f',3282],
 ['4.10.1-preview.1','bc0f3506e832d2278099acf07737ecd8f4afaf15',3282],
 ['4.11.0-preview.1','0b425fbf161e92021993fbaef8b4690188e06624',3282],
 ['4.12.0-preview.1','ba90efe9e46d86985280d9abfe10f36cd85b7c80',3282],
 ['4.12.1-preview.1','73abb149211600b4b52dbfe041a93dbbff4128ba',3282],
 ['4.13.0-preview.1','7a618c50c03f70d7c25eef5f9b678873db624c3e',3282],
 ['4.14.0-preview.1','2f547589eae7eb4ab5889d6bfd20b31484c0678b',3282],
 ['4.14.1-preview.1','20ea68c6b3dddb40c0e3992383d8dd0f58718fbc',3282],
 ['4.15.0-preview.1','97463469ab288a4b685731bb967ce84099275bf1',3282],
 ['4.16.0-preview.1','ff905f6d903d9ad0c6188c0b56091362396a6af4',3282],
 ['4.16.1-preview.1','20c7fefb620b3efe6981df89b4e626906cbb7a7a',3282],
 ['4.17.0-preview.1','054f58515cb3d2aaa65b6580e006f5f204b548ff',3282],
 ['4.18.0-preview.1','a9c9aec20265a93aa7b317a33136b91ac86b2bd5',3282],
 ['4.18.1-preview.1','b4da7eb871185de7822d2da735fdfa700a24eba8',3282],
 ['4.19.0-preview.1','822168c74042fb64e72dfabc0962a57d59e115c5',3282],
 ['4.20.0-preview.1','a300bb137c56141aa0d47c3e58a450ddf4f4bcca',3286],
 ['4.20.1-preview.1','2267970d30bab7af0a1eb4bb4ee8599910e0f0a3',3286],
 ['4.21.0-preview.1','d0d04d571fbfb44f54ef3caea4fb575af260f8ad',3286],
 ['4.22.0-preview.1','4823a72f302fa77a3a4814f58a513570171162dc',3286],
 ['4.22.1-preview.1','07818a8340d64614e62f755566300e3c1b19362b',3286],
 ['4.23.0-preview.1','416ab3bde584e472d59163bb8176d0d0c0d0619d',3286],
 ['4.24.0-preview.1','efe6920f8a7fd3a43e62dd4a7e9e9bebd5555e59',3286],
 ['4.24.1-preview.1','e93b64c7eb859c1ac976a6a4454df9344d03f1d9',3286],
 ['4.25.0-preview.1','9b5d817ccce2d8c6961e4a3828db803d71108a11',3286],
 ['4.26.0-preview.1','49779f15646ec90469162e2eea1ca9d8da13ecd4',3294],
 ['4.26.1-preview.1','b78f13a5d245f9196510c9aab6c2f11d44e24ec6',3294],
 ['4.27.0-preview.1','e441e47997f19dc2b15cb78e64ad2a20e5409355',3294],
 ['4.28.0-preview.1','eb1f24124b81d02f708a74e9f0469448dc7a6001',3294],
 ['4.28.1-preview.1','290c0ed7bb1061a9fdf532c96276509e761e8b70',3294],
 ['4.29.0-preview.1','1bf15bd60b558ee2b49758145d6a4b59d2833a22',3294],
 ['4.30.0-preview.1','f0b9a051e9233a75333e9054756904325c3ea2fa',3294],
 ['4.30.1-preview.1','b80062751f1d39d5c82d0ed4fd0c3b15bfe406a1',3294],
 ['4.31.0-preview.1','435401468fe8f18131ebed2768e3cc6a6722ff17',3294],
 ['4.32.0-preview.1','16e1d294fc5e8a39d2eaf1b34067892e8f781137',3294],
 ['4.32.1-preview.1','c0ad834e9b52e796fc5620ba3de79681bc43c9b6',3294],
 ['4.33.0-preview.1','87b3b6e5f9fcd3be1dd45f10dbf060a00af10a2f',3294],
 ['4.34.0-preview.1','0ad4935511f6f1b0a7978b31257c5555bde69c8d',3294],
 ['4.34.1-preview.1','5e1b2ed286c3c9a867141db20d936b8bd3028321',3294],
 ['4.35.0-preview.1','966d5f8ac2558efa73add48910fe9c72771e0244',3294],
 ['4.36.0-preview.1','3bc3d23f6ab0549b698e3ab92946c80ae89ba547',3294],
 ['4.37.0-preview.2','d57134e6972487a56a21bd38eced9770ef95a61a',3294],
 ['5.6.0-preview.1','36e9ef5014aad34aab77266ac78ea7bf51296ecd',3294],
 ['5.6.0-preview.2','fd0a7cec35fd262d03d56e6e4ace803615e74683',3294],
 ['5.12.0-preview.1','78e7dc674dc647db2ecea2949b92f49be7470496',3294],
 ['5.24.0-preview.1','f6a200d76500a831dc0ba03c96b24fa48df83392',3294],
 ['5.42.0-preview.1','d286ad3d6986f81398857de48eac36a5e0937092',3294],
 ['5.66.0-preview.1','bc331ca0d6e98b75db10af756b6a57def49ef22a',3294],
 ['5.96.0-preview.1','6fb75da801c5d8ddd99d083cb5b22b94d6505466',3294],
 ['5.132.0-preview.1','c3ee1cce2659e8dcd9e494a8552196f493564f8c',3294],
 ['5.258.0-preview.6','663c16ac8faca30aab632e62a080fcae1c52ff38',3294]
]
