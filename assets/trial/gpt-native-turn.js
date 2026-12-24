/* Native GPT-drawn full-body turn cels, exact stage only.
   Allowlisted trial art; no game save/state changes.  Original endpoint stays
   in place until all required images have loaded, decoded and painted.  Native
   pixels are retained; one common logical scale is used for all draws in a row. */
(() => {
  'use strict';
  const M = {"british@baby":{"source":{"nativeSize":[288,288],"bbox":[30,24,259,271],"anchor":[138.0,270],"sha":"474ad4b38bdac41c2794c0a31d36296845625a5c","path":"baby/british.webp","cell":288,"babyClass":true},"scale":0.24824120603015076,"frames":[{"nativeSize":[1254,1254],"bbox":[244,136,1036,1131],"anchor":[601.0,1130],"path":"batch-09/turn-baby-british-front.webp","sha":"3a65997b71e6735c93f3543a6e813806f08d06e1","pose":"front"}]},"british@young":{"source":{"nativeSize":[512,512],"bbox":[87,22,426,482],"anchor":[219.0,481],"sha":"3c9e0cbe2fe4ce60f7c125a4dbd8ff8c8e45d996","path":"pets/british.webp","cell":512,"babyClass":false},"scale":0.42592592592592593,"frames":[{"nativeSize":[1254,1254],"bbox":[215,92,950,1172],"anchor":[551.0,1171],"path":"batch-04/turn-young-british-front.webp","sha":"664932e0c26d105c5e500685a6031a4684d9c55a","pose":"front"},{"nativeSize":[1254,1254],"bbox":[203,81,1002,1177],"anchor":[534.0,1176],"path":"batch-04/turn-young-british-oblique.webp","sha":"a0cbd64a80578afd9035a00a9f25944f7666abbb","pose":"oblique"}]},"djungarian@baby":{"source":{"nativeSize":[288,288],"bbox":[38,24,250,271],"anchor":[155.0,270],"sha":"d1fd273cba72fa37520e2f3fd9b22a3f39074779","path":"baby/djungarian.webp","cell":288,"babyClass":true},"scale":0.23659003831417624,"frames":[{"nativeSize":[1254,1254],"bbox":[200,115,1038,1159],"anchor":[612.0,1158],"path":"batch-06/turn-baby-djungarian-front-grounded-v2.webp","sha":"4a7b7fa15effbb05e1184f896bbc1fcc3160a7ee","pose":"front"}]},"djungarian@young":{"source":{"nativeSize":[512,512],"bbox":[49,38,450,478],"anchor":[251.0,477],"sha":"8d92446030c09aa539e8eff53858204f04468456","path":"pets/djungarian.webp","cell":512,"babyClass":false},"scale":0.4154863078375826,"frames":[{"nativeSize":[1254,1254],"bbox":[136,102,1113,1161],"anchor":[621.0,1160],"path":"batch-02/native1254-djungarian-front.webp","sha":"f8abba7d4510dcf9a1a89b973c327b7c68c4436e","pose":"front"}]},"golden@baby":{"source":{"nativeSize":[288,288],"bbox":[22,24,264,271],"anchor":[143.0,270],"sha":"e2cd77f4ba895373722c0d02bc3e8aed23b657f9","path":"baby/golden.webp","cell":288,"babyClass":true},"scale":0.22577696526508226,"frames":[{"nativeSize":[1254,1254],"bbox":[142,86,1087,1180],"anchor":[611.0,1179],"path":"batch-09/turn-baby-golden-front.webp","sha":"e2dc29b30b7c8a7db6a3d935fb258a0667736c0d","pose":"front"}]},"golden@young":{"source":{"nativeSize":[512,512],"bbox":[30,25,466,478],"anchor":[258.0,477],"sha":"4e849ec60719ba503728ca901cb3d962d609215c","path":"pets/golden.webp","cell":512,"babyClass":false},"scale":0.4084761045987376,"frames":[{"nativeSize":[1254,1254],"bbox":[124,64,996,1173],"anchor":[585.0,1172],"path":"batch-07/turn-young-golden-front.webp","sha":"bafd3908d6b84cfcfa8c3a60f2741c4605e902dc","pose":"front"},{"nativeSize":[1254,1254],"bbox":[136,63,1042,1164],"anchor":[626.0,1163],"path":"batch-07/turn-young-golden-oblique.webp","sha":"512782a8341a10caf9bb44c43c673420966e1711","pose":"oblique"}]},"greyhound@baby":{"source":{"nativeSize":[288,288],"bbox":[39,25,249,271],"anchor":[147.0,270],"sha":"75c29d675e38cbde9e037a74001723ce90379da8","path":"baby/greyhound.webp","cell":288,"babyClass":true},"scale":0.25256673511293637,"frames":[{"nativeSize":[1254,1254],"bbox":[210,148,1022,1122],"anchor":[609.0,1121],"path":"batch-03/native-greyhound-front.webp","sha":"6dc2cbfec137159b5498886534eef0e4c63b017b","pose":"front"}]},"greyhound@young":{"source":{"nativeSize":[512,512],"bbox":[79,12,410,488],"anchor":[275.0,487],"sha":"f9ea11769a399732626ec5c9cf4069175e1f60cc","path":"pets/greyhound.webp","cell":512,"babyClass":false},"scale":0.41140881590319794,"frames":[{"nativeSize":[1254,1254],"bbox":[315,48,934,1205],"anchor":[659.0,1204],"path":"batch-08/turn-young-greyhound-front-v2.webp","sha":"b963af537520727109222c39b5bb7e7cc732bc89","pose":"front"},{"nativeSize":[1254,1254],"bbox":[235,45,1012,1198],"anchor":[647.0,1197],"path":"batch-08/turn-young-greyhound-oblique-v2.webp","sha":"8b135e9c94f1362f587a54f8e658ce20859ea815","pose":"oblique"}]},"hamster@baby":{"source":{"nativeSize":[288,288],"bbox":[35,24,253,271],"anchor":[152.0,270],"sha":"a16a223ffc60450e7b700b4cca5ad9868abbaba1","path":"baby/hamster.webp","cell":288,"babyClass":true},"scale":0.23864734299516907,"frames":[{"nativeSize":[1254,1254],"bbox":[180,115,1059,1150],"anchor":[616.5,1149],"path":"batch-04/turn-baby-hamster-front.webp","sha":"2176a7d8c6166f1bc37e167868733b724027d4b1","pose":"front"}]},"hamster@young":{"source":{"nativeSize":[512,512],"bbox":[86,12,448,482],"anchor":[260.0,481],"sha":"48f72db579afdb1df9366cec747d104223d52ab2","path":"pets/hamster.webp","cell":512,"babyClass":false},"scale":0.42001787310098304,"frames":[{"nativeSize":[1254,1254],"bbox":[209,61,1033,1180],"anchor":[616.0,1179],"path":"batch-10/turn-young-hamster-front.webp","sha":"0cbf610b026bc7d9772dd404d75c9fbb14451eb3","pose":"front"},{"nativeSize":[1254,1254],"bbox":[208,59,1022,1189],"anchor":[629.0,1188],"path":"batch-10/turn-young-hamster-oblique.webp","sha":"a1c384fd4b10338bb8e5f1783f69e0a5ef6fb3fa","pose":"oblique"}]},"korshort@baby":{"source":{"nativeSize":[288,288],"bbox":[30,24,258,271],"anchor":[138.0,270],"sha":"ec3428f1e35402522d42b47e77e9e96e0feee868","path":"baby/korshort.webp","cell":288,"babyClass":true},"scale":0.23910939012584706,"frames":[{"nativeSize":[1254,1254],"bbox":[217,127,1113,1160],"anchor":[595.0,1159],"path":"batch-11/turn-baby-korshort-front-three-stripes-v2.webp","sha":"988344df0bc6a38b992a1b8f66dbf85a177c08fb","pose":"front"}]},"korshort@young":{"source":{"nativeSize":[512,512],"bbox":[67,14,440,478],"anchor":[257.0,477],"sha":"72dacbf5468924c52a8029d6fcd218ef53e36866","path":"pets/korshort.webp","cell":512,"babyClass":false},"scale":0.41539838854073413,"frames":[{"nativeSize":[1254,1254],"bbox":[188,75,992,1192],"anchor":[624.0,1191],"path":"batch-06/turn-young-korshort-front.webp","sha":"9be8b1c1d1dd5e400d71055bfa64485e86ade198","pose":"front"},{"nativeSize":[1254,1254],"bbox":[205,56,1023,1194],"anchor":[670.0,1193],"path":"batch-06/turn-young-korshort-oblique.webp","sha":"acbc7d4339b7031b5e8ade3dd3d0e6ad37bce2b7","pose":"oblique"}]},"lop@baby":{"source":{"nativeSize":[288,288],"bbox":[18,25,270,271],"anchor":[137.0,270],"sha":"6f589245c980877d229fca69831fe612c977ccc6","path":"baby/lop.webp","cell":288,"babyClass":true},"scale":0.23540669856459331,"frames":[{"nativeSize":[1254,1254],"bbox":[142,112,1101,1157],"anchor":[618.0,1156],"path":"batch-10/turn-baby-lop-front-v2.webp","sha":"887edebe290b167905429903b53f8c5d38807be3","pose":"front"}]},"lop@young":{"source":{"nativeSize":[512,512],"bbox":[41,32,479,481],"anchor":[256.0,480],"sha":"1e391a9b040f67d13e034f71d5a3931c0b1349bd","path":"pets/lop.webp","cell":512,"babyClass":false},"scale":0.4048692515779982,"frames":[{"nativeSize":[1254,1254],"bbox":[167,80,1087,1189],"anchor":[624.0,1188],"path":"batch-10/turn-young-lop-front-one-tail-v2.webp","sha":"b0078cb092afadefd37f3004384eb870c6a1becb","pose":"front"}]},"maltese@baby":{"source":{"nativeSize":[288,288],"bbox":[26,24,261,271],"anchor":[151.0,270],"sha":"33853025f4945a6ea8af745828f8c23aef144ca2","path":"baby/maltese.webp","cell":288,"babyClass":true},"scale":0.24503968253968253,"frames":[{"nativeSize":[1254,1254],"bbox":[150,120,1094,1128],"anchor":[612.0,1127],"path":"batch-08/turn-baby-maltese-front-fringe-v2.webp","sha":"66e1b2fc9c4ab47867cf9fd53beb1c4147a1fa84","pose":"front"},{"nativeSize":[1254,1254],"bbox":[167,120,1073,1130],"anchor":[610.0,1129],"path":"batch-12/turn-baby-maltese-oblique.webp","sha":"a3a87084bac1aaf086b2e3f19858a319e22cf703","pose":"oblique"}]},"maltese@young":{"source":{"nativeSize":[512,512],"bbox":[33,24,488,477],"anchor":[241.0,476],"sha":"ea6efc6655fe6743904f205cb53b31c5da9cc10a","path":"pets/maltese.webp","cell":512,"babyClass":false},"scale":0.4077407740774077,"frames":[{"nativeSize":[1254,1254],"bbox":[178,58,1073,1169],"anchor":[601.0,1168],"path":"batch-04/turn-young-maltese-front.webp","sha":"1a50b57b09b776530394d80b0236850abc792323","pose":"front"},{"nativeSize":[1254,1254],"bbox":[111,62,1133,1167],"anchor":[579.0,1166],"path":"batch-04/turn-young-maltese-oblique.webp","sha":"64818c104bd1aadce988b429bb0529cd7e6532c6","pose":"oblique"}]},"minirex@baby":{"source":{"nativeSize":[288,288],"bbox":[56,25,233,271],"anchor":[150.0,270],"sha":"f3a4a16a89dc3ed144fe636f4c213e54dbdd3e1a","path":"baby/minirex.webp","cell":288,"babyClass":true},"scale":0.2428430404738401,"frames":[{"nativeSize":[1254,1254],"bbox":[315,115,918,1128],"anchor":[618.0,1127],"path":"batch-10/turn-baby-minirex-front.webp","sha":"d0c7f7c18cb07229ba1dd194646d2822d34e4e5b","pose":"front"}]},"minirex@young":{"source":{"nativeSize":[512,512],"bbox":[92,10,411,491],"anchor":[254.0,490],"sha":"54572d158df25b5aa6edae3dee23ae3550a0bca9","path":"pets/minirex.webp","cell":512,"babyClass":false},"scale":0.4186248912097476,"frames":[{"nativeSize":[1254,1254],"bbox":[321,54,909,1203],"anchor":[624.0,1202],"path":"batch-06/turn-young-minirex-front.webp","sha":"51760156da5d37dc7da450ff227e5ca3a9f25d64","pose":"front"}]},"pom@baby":{"source":{"nativeSize":[288,288],"bbox":[17,29,269,271],"anchor":[131.0,270],"sha":"9ce7e3c82f53a06fc515e5254420d63a3298aad5","path":"baby/pom.webp","cell":288,"babyClass":true},"scale":0.22981956315289648,"frames":[{"nativeSize":[1254,1254],"bbox":[177,109,1114,1162],"anchor":[598.0,1161],"path":"batch-08/turn-baby-pom-front-grounded-v2.webp","sha":"9da684c98cf1614f3d4627bdcead90412e9fb3c3","pose":"front"},{"nativeSize":[1254,1254],"bbox":[140,117,1076,1150],"anchor":[526.0,1149],"path":"batch-12/turn-baby-pom-oblique.webp","sha":"17938bdc139a44fc33dfa3fb4b11f5862525ef07","pose":"oblique"}]},"pom@young":{"source":{"nativeSize":[512,512],"bbox":[34,31,489,466],"anchor":[272.0,465],"sha":"a9078637602559ca5fe5338cc8a1f9a740e5f787","path":"pets/pom.webp","cell":512,"babyClass":false},"scale":0.4127134724857685,"frames":[{"nativeSize":[1254,1254],"bbox":[130,97,1094,1151],"anchor":[590.0,1150],"path":"batch-05/turn-young-pom-front.webp","sha":"357a236a5cecebf4537ad06f766454d05ec22ced","pose":"front"},{"nativeSize":[1254,1254],"bbox":[109,91,1093,1135],"anchor":[613.0,1134],"path":"batch-05/turn-young-pom-oblique.webp","sha":"b5969b1f0b23a020818a859270d256ea93951c8f","pose":"oblique"}]},"ragdoll@baby":{"source":{"nativeSize":[288,288],"bbox":[26,25,263,272],"anchor":[134.0,271],"sha":"650601c57f2409bc9062db5d2d8ca02b38914191","path":"baby/ragdoll.webp","cell":288,"babyClass":true},"scale":0.2400388726919339,"frames":[{"nativeSize":[1254,1254],"bbox":[181,136,1096,1165],"anchor":[567.0,1164],"path":"batch-09/turn-baby-ragdoll-front.webp","sha":"4b54d4857e3ace68e8f520b55045c4bc9a9b63bd","pose":"front"}]},"ragdoll@young":{"source":{"nativeSize":[512,512],"bbox":[57,16,458,479],"anchor":[180.0,478],"sha":"be614a6e9a4eba212bdb80662fe0219b59d7ae53","path":"pets/ragdoll.webp","cell":512,"babyClass":false},"scale":0.41900452488687784,"frames":[{"nativeSize":[1254,1254],"bbox":[147,72,1055,1177],"anchor":[451.0,1176],"path":"batch-06/turn-young-ragdoll-front.webp","sha":"d59c97021c095b769856525ba6afe8307a77f0fe","pose":"front"},{"nativeSize":[1254,1254],"bbox":[123,67,1045,1190],"anchor":[448.0,1189],"path":"batch-06/turn-young-ragdoll-oblique.webp","sha":"eb5fa3b1ddbf53051e37e7b47ac776997988b314","pose":"oblique"}]},"shihtzu@baby":{"source":{"nativeSize":[288,288],"bbox":[17,34,269,271],"anchor":[149.0,270],"sha":"f800769a603e91920ce492cebd8b5523373d311c","path":"baby/shihtzu.webp","cell":288,"babyClass":true},"scale":0.2355864811133201,"frames":[{"nativeSize":[1254,1254],"bbox":[164,147,1058,1153],"anchor":[604.0,1152],"path":"batch-09/turn-baby-shihtzu-front.webp","sha":"e324f3a8cef67208d5c857dd3d2f1a904692fcca","pose":"front"}]},"shihtzu@young":{"source":{"nativeSize":[512,512],"bbox":[25,32,492,459],"anchor":[236.0,458],"sha":"126cdf5b1b227ab21873fb1d44918da6c066260c","path":"pets/shihtzu.webp","cell":512,"babyClass":false},"scale":0.40397350993377484,"frames":[{"nativeSize":[1254,1254],"bbox":[122,74,1057,1131],"anchor":[595.0,1130],"path":"batch-07/turn-young-shihtzu-front.webp","sha":"ea3d8661351be426ba382b936d91defb8fec3196","pose":"front"},{"nativeSize":[1254,1254],"bbox":[118,79,1128,1143],"anchor":[604.0,1142],"path":"batch-07/turn-young-shihtzu-oblique.webp","sha":"2e2d99d9f741b359589a88fb732ae1441942947b","pose":"oblique"}]},"siamese@baby":{"source":{"nativeSize":[288,288],"bbox":[40,24,248,271],"anchor":[139.0,270],"sha":"7476ed22e1182c6625ddb28763f0129bed9c76bb","path":"baby/siamese.webp","cell":288,"babyClass":true},"scale":0.24311023622047245,"frames":[{"nativeSize":[1254,1254],"bbox":[227,128,1000,1144],"anchor":[601.0,1143],"path":"batch-09/turn-baby-siamese-front.webp","sha":"031215192d09e32eea117a4df257e81310520401","pose":"front"}]},"siamese@young":{"source":{"nativeSize":[512,512],"bbox":[81,13,421,486],"anchor":[198.0,485],"sha":"62b62fb6385793e59e8cb892a0ad4c5e8381e4b6","path":"pets/siamese.webp","cell":512,"babyClass":false},"scale":0.4242152466367713,"frames":[{"nativeSize":[1254,1254],"bbox":[227,69,933,1184],"anchor":[530.0,1183],"path":"batch-07/turn-young-siamese-front.webp","sha":"1633472fab4aa421b100747b5134bbbed731aa72","pose":"front"},{"nativeSize":[1254,1254],"bbox":[215,63,956,1188],"anchor":[512.0,1187],"path":"batch-07/turn-young-siamese-oblique.webp","sha":"57135af665bddcd17dca3ce4616743dd3d071ee9","pose":"oblique"}]},"white_poodle@baby":{"source":{"nativeSize":[256,256],"bbox":[50,43,206,217],"anchor":[122.0,216],"sha":"76e3b52fb09f79641bd916a72aaa3d4a363ac882","path":"art/white_poodle-b.webp","cell":256,"babyClass":true},"scale":0.19506726457399104,"frames":[{"nativeSize":[1254,1254],"bbox":[289,178,965,1070],"anchor":[627.0,1069],"path":"beta-chew/turn-white_poodle-baby-front.webp","sha":"8992040c689e9cca2fe00b4d09dd450f1c0bbd4d","pose":"front"}]},"white_poodle@young":{"source":{"nativeSize":[256,256],"bbox":[54,43,202,218],"anchor":[114.0,217],"sha":"c100d573406030ac8b535c49c2cbdde5f54880a0","path":"art/white_poodle-y.webp","cell":256,"babyClass":true},"scale":0.157942238267148,"frames":[{"nativeSize":[1254,1254],"bbox":[260,70,990,1178],"anchor":[623.0,1177],"path":"batch-12/turn-young-white-poodle-front-v2.webp","sha":"e122080244056e93f9dc81bee6539b0df6747ebc","pose":"front"}]},"yorkie@baby":{"source":{"nativeSize":[288,288],"bbox":[46,24,242,271],"anchor":[149.0,270],"sha":"f955281a321fc739b2c50b89659b6495abf848ae","path":"baby/yorkie.webp","cell":288,"babyClass":true},"scale":0.23062558356676005,"frames":[{"nativeSize":[1254,1254],"bbox":[182,95,1067,1166],"anchor":[624.0,1165],"path":"batch-02/native1254-yorkie-front.webp","sha":"83d1b589f8deca9a5fb54c30158a09e68cdd8c35","pose":"front"}]},"yorkie@young":{"source":{"nativeSize":[512,512],"bbox":[79,46,423,469],"anchor":[238.0,468],"sha":"5e17fdf1d47b1f48d1a5a87d4e0e6b618d0f1108","path":"pets/yorkie.webp","cell":512,"babyClass":false},"scale":0.41389432485322897,"frames":[{"nativeSize":[1254,1254],"bbox":[267,118,985,1140],"anchor":[606.0,1139],"path":"batch-08/turn-young-yorkie-front.webp","sha":"1ff2762a89a05dd9b268b0ef836d2de3ee51e17f","pose":"front"},{"nativeSize":[1254,1254],"bbox":[296,112,992,1122],"anchor":[622.0,1121],"path":"batch-08/turn-young-yorkie-oblique.webp","sha":"1b3b1a8bfb9d0f05cc28b542c81e978c1138711a","pose":"oblique"}]}};
  const NO_FLIP = new Set(['jrt','chihuahua','giraffe','sloth','capybara','panda','red_panda']);
  const base = new URL('gpt-art/', document.currentScript.src);
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const keyOf = (pid, stage) => pid + '@' + (stage === 'baby' ? 'baby' : 'young');
  const log = [];
  function record(ev, key, reason) {
    log.push({ev, key, reason, t: performance.now() | 0});
    if (log.length > 100) log.shift();
  }
  // Hide the two STOCK pet images, never alter their inline visibility. The
  // stock walking animation is free to advance during our short turn; it is
  // revealed immediately afterwards. Feeding/toys/etc cancel before painting.
  const css = document.createElement('style');
  css.textContent = '.rm-dog[data-gpt-native-turn] .pet-body>.pet-spr,.rm-dog[data-gpt-native-turn] .pet-body>.pet-clip{visibility:hidden!important}';
  (document.head || document.documentElement).append(css);
  let ready = null, pending = null, active = null;
  const stop = (reason = 'explicit') => {
    const a = active;
    if (!a) return;
    active = null;
    cancelAnimationFrame(a.raf);
    clearTimeout(a.timer);
    a.observer?.disconnect();
    // Restore original stock ownership atomically in same JS task.
    a.layer.remove();
    if (a.E.dog.dataset.gptNativeTurn === a.key) delete a.E.dog.dataset.gptNativeTurn;
    record('end',a.key,reason);
  };
  function warm(pid, stage) {
    const key = keyOf(pid, stage), row = M[key];
    if (!row || NO_FLIP.has(pid) || reduced()) return Promise.resolve(false);
    if (ready?.key === key) return Promise.resolve(true);
    if (pending?.key === key) return pending.promise;
    const p = {key, promise:null};
    ready = null;
    pending = p;
    p.promise = (async () => {
      let warmLayer;
      try {
        const imgs = await Promise.all(row.frames.map(async f => {
          const im = new Image(); im.alt = ''; im.draggable = false;
          im.decoding = 'async'; im.src = new URL(f.path, base).href;
          await im.decode();
          if (im.naturalWidth !== f.nativeSize[0] || im.naturalHeight !== f.nativeSize[1]) throw Error('unexpected native dimensions');
          return im;
        }));
        if (pending !== p) return false;
        // Decode alone is insufficient on first paint of a fresh image.
        warmLayer = document.createElement('span');
        warmLayer.setAttribute('aria-hidden','true');
        Object.assign(warmLayer.style,{position:'fixed',left:'0',top:'0',width:'80px',height:'80px',opacity:'0.001',pointerEvents:'none',overflow:'hidden',zIndex:'-1'});
        imgs.forEach(im=>{Object.assign(im.style,{position:'absolute',left:'0',top:'0',width:'80px',height:'80px'});warmLayer.append(im);});
        document.body.append(warmLayer);
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
        warmLayer.remove();
        if (pending !== p) return false;
        imgs.forEach(im=>im.remove());
        ready = {key, row, imgs};
        record('ready',key,'decoded-and-painted');
        return true;
      } catch(e) {
        record('not-ready',key,String(e));
        return false;
      } finally {
        warmLayer?.remove();
        if (pending === p) pending = null;
      }
    })();
    return p.promise;
  }
  const unit = (v) => typeof v === 'string' && v.endsWith('%') ? parseFloat(v)/100 : NaN;
  function blocked(E) {
    return !E?.dog?.isConnected || !E?.body?.isConnected ||
      document.hidden || reduced() || E.lifted || E.nap ||
      E.dog.classList.contains('clip') || E.dog.classList.contains('napping') ||
      E.dog.classList.contains('wet') || E.dog.dataset.playingToy ||
      E.dog.dataset.roomMotion || E.body.querySelector('.lp-feed-actor,.lp-gpt-feed-actor,.lp-native-feed') ||
      (E.dog.dataset.expr && !['normal','happy','hungry','thirsty','dirty','sad','lonely'].includes(E.dog.dataset.expr));
  }
  function turn(pid, E, dir, old, stage) {
    stop('superseded');
    const key = keyOf(pid,stage), row = M[key];
    if (!row || NO_FLIP.has(pid) || reduced() ||
        ![-1,1].includes(dir) || ![-1,1].includes(old) || dir === old) return false;
    if (ready?.key !== key) { warm(pid,stage); record('fallback',key,'not-warm'); return false; }
    if (!E?.spr || !E?.flip || E.spr.parentElement !== E.body ||
        E.spr.classList.contains('baby') !== row.source.babyClass ||
        E.spr.style.visibility === 'hidden' || E.dog.dataset.gptNativeTurn || blocked(E)) {
      record('fallback',key,'another-action-or-source-mismatch'); return false;
    }
    // Sprite geometry: inline CSS describes the exact source CELL rectangle
    // relative to the room's pet-body, not the on-screen alpha bbox. Baby
    // geometry already includes Baby.place's stage-specific scale.
    const ss = E.spr.style, sx=unit(ss.left), sy=unit(ss.top), sw=unit(ss.width), sh=unit(ss.height);
    if (![sx,sy,sw,sh].every(Number.isFinite) || sw <= 0 || sh <= 0) {
      record('fallback',key,'invalid-stock-cell-geometry'); return false;
    }
    const [ax,ay] = row.source.anchor;
    const csx=sw/row.source.cell, csy=sh/row.source.cell;
    const px=sx+ax*csx, py=sy+ay*csy;
    const scx=csx*row.scale, scy=csy*row.scale; // fixed for the entire sequence
    if (![px,py,scx,scy].every(Number.isFinite)) return false;
    // Retain final world direction from the beginning; the native actor's
    // own transform selects the old-side oblique / true front / new-side
    // oblique. It never tweens scaleX or crosses zero-width. The front frame
    // has one fixed world orientation, not a mirrored pair of front faces.
    const layer=document.createElement('span');layer.className='lp-gpt-turn-actor';
    layer.setAttribute('aria-hidden','true');
    Object.assign(layer.style,{position:'absolute',inset:'0',pointerEvents:'none',overflow:'visible'});
    const imgs=ready.imgs;
    imgs.forEach(im=>{Object.assign(im.style,{position:'absolute',display:'block',visibility:'hidden',pointerEvents:'none',maxWidth:'none',maxHeight:'none',margin:'0',transformOrigin:'50% 50%',imageRendering:'auto',objectFit:'fill'});layer.append(im);});
    const show=(i,worldDir)=>{
      const f=row.frames[i], im=imgs[i], [w,h]=f.nativeSize;
      const s=worldDir*dir; // final parent sign × local sign = chosen world sign
      const tx=i===0 ? .5 : .5+s*(px-.5);
      const fx=s===1?f.anchor[0]:w-f.anchor[0];
      Object.assign(im.style,{left:((tx-fx*scx)*100)+'%',top:((py-f.anchor[1]*scy)*100)+'%',width:(w*scx*100)+'%',height:(h*scy*100)+'%',transform:'scaleX('+s+')'});
      imgs.forEach((other,j)=>{other.style.visibility=j===i?'visible':'hidden';});
      layer.dataset.pose=f.pose;
    };
    // Preserve fixed physical native scale and paw baseline regardless of DPR.
    // Genuine near-front obliques are mirrored ONLY for non-NO_FLIP species.
    const seq=row.frames.length===2?[[1,old,72],[0,1,80],[1,dir,72]]:[[0,1,124]];
    const k=Math.max(.25,Math.min(8,Number(window.__lpSlow)||1));
    const duration=seq.reduce((n,q)=>n+q[2],0)*k;
    show(seq[0][0],seq[0][1]);
    E.body.append(layer);
    E.flip.classList.remove('turning');
    E.dog.style.setProperty('--face',dir);
    E.dog.dataset.gptNativeTurn=key;
    const a={E,layer,key,raf:0,timer:0,observer:null};
    active=a;
    record('start',key,'native');
    const t0=performance.now(); let last=0;
    function step(now) {
      if(active!==a) return;
      if(blocked(E)) { stop('action');return; }
      const elapsed=now-t0;
      if(elapsed>=duration){stop('completed');return;}
      let until=0,i=0;
      for(;i<seq.length-1;i++){until+=seq[i][2]*k;if(elapsed<until)break;}
      if(last!==i){last=i;show(seq[i][0],seq[i][1]);}
      a.raf=requestAnimationFrame(step);
    }
    // Other action changes synchronously; callback runs before next paint.
    a.observer=new MutationObserver(()=>{
      if(active===a && blocked(E)) stop('action');
    });
    a.observer.observe(E.dog,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-playing-toy','data-room-motion','data-expr']});
    a.raf=requestAnimationFrame(step);
    a.timer=setTimeout(()=>{if(active===a)stop('timeout');},duration+100);
    return true;
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop('hidden');});
  window.addEventListener('pagehide',()=>stop('pagehide'));
  window.LPGPTArtTurn=Object.freeze({warm,turn,stop,has:(pid,stage)=>!!M[keyOf(pid,stage)],
    info:()=>({ready:ready?.key||null,pending:pending?.key||null,active:active?.key||null,rows:Object.keys(M),log:log.slice()})});
})();
