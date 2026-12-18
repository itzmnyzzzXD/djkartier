(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE = "keystage-v1";
  const NOTE_NAMES = ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
  const WHITE_PITCHES = [0,2,4,5,7,9,11];
  const COMPUTER_KEYS = ["a","w","s","e","d","f","t","g","y","h","u","j","k","o","l","p",";","'","[","]","z","x","c","v"];
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  const safeRead = () => { try { return JSON.parse(localStorage.getItem(STORAGE) || "{}"); } catch { return {}; } };
  const saved = safeRead();
  const settings = Object.assign({background:"midnight",accent:"#9b8cff",labels:true,computerHints:true,metronome:false,reduceMotion:false,customBackground:"",reverb:22,delay:0,volume:75,filter:8200,attack:8,release:420,octave:4}, saved.settings || {});

  const palette = ["#a897ff","#7bc9e8","#efaa80","#a3d7b5","#e6c77d","#dc91bd","#9bacec","#9ed7d5"];
  const instrumentData = [];
  function addInstrument(id,name,category,description,icon,wave,extra={}) {
    const i = instrumentData.length;
    instrumentData.push(Object.assign({
      id,name,category,description,icon,wave,colour:palette[i%palette.length],
      attack:0.012,release:0.35,filter:8000,detune:0,partials:[1],volume:0.2,
      decay:0.15,sustain:0.7
    },extra));
  }
  // The engine generates every voice locally. These are playable synth patches, not gated sample packs.
  addInstrument("velvet-grand","Velvet Grand","Keys","Warm, intimate grand piano-inspired voice.","♧","triangle",{attack:.006,release:.55,filter:5600,partials:[1,.36,.12],volume:.27,decay:.22,sustain:.38});
  addInstrument("bright-grand","Bright Grand","Keys","Clear, bright piano with a crisp top end.","♧","sine",{attack:.004,release:.42,filter:10500,partials:[1,.45,.2,.07],volume:.26,decay:.19,sustain:.3});
  addInstrument("felt-piano","Felt Piano","Keys","Soft felted tone for quiet melodies.","♧","triangle",{attack:.025,release:.7,filter:3500,partials:[1,.2,.04],volume:.28,decay:.35,sustain:.22});
  addInstrument("stage-piano","Stage Piano","Keys","Focused stage piano with a little bite.","♧","sawtooth",{attack:.006,release:.36,filter:4600,partials:[1,.16],volume:.15,decay:.16,sustain:.38});
  addInstrument("electric-one","Electric Piano 1","Keys","Round electric keys with a gentle bell edge.","⌁","sine",{attack:.004,release:.48,filter:6800,partials:[1,.62,.18],volume:.25,decay:.2,sustain:.32});
  addInstrument("electric-two","Electric Piano 2","Keys","Glassier electric piano with soft tremolo.","⌁","sine",{attack:.008,release:.62,filter:7800,partials:[1,.35,.52,.1],volume:.21,decay:.3,sustain:.3,detune:3});
  addInstrument("fm-tines","FM Tines","Keys","A bright tine-like tone with a bell transient.","✧","sine",{attack:.002,release:.85,filter:9800,partials:[1,.75,.27,.12],volume:.22,decay:.22,sustain:.1});
  addInstrument("toy-piano","Toy Piano","Keys","Playful, woody toy piano character.","✳","triangle",{attack:.001,release:.28,filter:6500,partials:[1,.7,.26],volume:.2,decay:.08,sustain:.12});
  addInstrument("honky-tonk","Honky-Tonk","Keys","Slightly detuned upright-style piano.","♧","triangle",{attack:.007,release:.42,filter:5000,partials:[1,.32],volume:.25,decay:.16,sustain:.25,detune:8});
  addInstrument("celesta","Celesta","Keys","Delicate, sparkling struck-key sound.","✧","sine",{attack:.002,release:1.2,filter:11000,partials:[1,.4,.22,.1],volume:.2,decay:.18,sustain:.04});
  addInstrument("music-box","Music Box","Keys","Tiny chiming notes with a long shimmer.","✧","sine",{attack:.001,release:1.5,filter:12000,partials:[1,.8,.36,.18],volume:.2,decay:.12,sustain:.02});
  addInstrument("glass-pad","Glass Pad","Synth","Airy glass layers for slow-moving chords.","◌","sine",{attack:.55,release:1.7,filter:6200,partials:[1,.5,.3],volume:.2,decay:.7,sustain:.75,detune:8});
  addInstrument("aurora-pad","Aurora Pad","Synth","Wide, floating pad with a soft shimmer.","◌","triangle",{attack:.8,release:2.2,filter:4600,partials:[1,.25,.15],volume:.22,decay:.65,sustain:.82,detune:12});
  addInstrument("analog-poly","Analog Poly","Synth","Warm vintage poly synth with gentle movement.","▤","sawtooth",{attack:.035,release:.65,filter:3200,partials:[1,.3],volume:.12,decay:.28,sustain:.55,detune:7});
  addInstrument("neon-lead","Neon Lead","Synth","Focused lead with a bright saw edge.","⌁","sawtooth",{attack:.008,release:.22,filter:4200,partials:[1,.28],volume:.14,decay:.09,sustain:.78});
  addInstrument("pulse-lead","Pulse Lead","Synth","Narrow pulse-wave lead for sharp melodies.","⌁","square",{attack:.006,release:.18,filter:5200,partials:[1,.14],volume:.12,decay:.12,sustain:.62});
  addInstrument("dream-lead","Dream Lead","Synth","Smooth lead with a soft, rounded attack.","⌁","triangle",{attack:.11,release:.48,filter:3600,partials:[1,.3,.08],volume:.2,decay:.2,sustain:.7,detune:4});
  addInstrument("retro-square","Retro Square","Synth","Simple square-wave retro game tone.","▦","square",{attack:.002,release:.12,filter:8500,partials:[1],volume:.085,decay:.08,sustain:.8});
  addInstrument("vapor-saw","Vapor Saw","Synth","Wide saw layers with a glossy finish.","◈","sawtooth",{attack:.04,release:.8,filter:3500,partials:[1,.45],volume:.11,decay:.3,sustain:.62,detune:18});
  addInstrument("soft-pluck","Soft Pluck","Synth","Rounded pluck with a quick decay.","⌁","triangle",{attack:.002,release:.32,filter:4200,partials:[1,.22,.06],volume:.23,decay:.16,sustain:.08});
  addInstrument("fm-bell","FM Bell","Synth","Clean digital bell tones with a long tail.","✧","sine",{attack:.001,release:1.25,filter:11500,partials:[1,.7,.34,.12],volume:.17,decay:.22,sustain:.01});
  addInstrument("crystal-keys","Crystal Keys","Synth","Shimmering keys that sit between piano and bell.","✧","sine",{attack:.003,release:.9,filter:10500,partials:[1,.3,.55,.08],volume:.18,decay:.23,sustain:.12});
  addInstrument("pluck-arp","Pluck Arp","Synth","Tight pluck with a quick, rhythmic response.","⌁","square",{attack:.001,release:.16,filter:6500,partials:[1,.18],volume:.09,decay:.08,sustain:.05});
  addInstrument("warm-analog","Warm Analog","Synth","Soft analog tone with a rounded low end.","◌","triangle",{attack:.04,release:.55,filter:2100,partials:[1,.24],volume:.18,decay:.28,sustain:.66,detune:3});
  addInstrument("chiptune","Chiptune","Synth","Bright 8-bit pulse, simple and direct.","▦","square",{attack:.001,release:.1,filter:10000,partials:[1],volume:.075,decay:.04,sustain:.92});
  addInstrument("cosmic-choir","Cosmic Choir","Synth","Stacked vowel-like tones for atmospheric chords.","◌","sine",{attack:.25,release:1.6,filter:2700,partials:[1,.38,.18],volume:.18,decay:.42,sustain:.8,detune:5});
  addInstrument("solo-violin","Solo Violin","Strings","Expressive bowed-string approximation.","♬","sawtooth",{attack:.18,release:.65,filter:2900,partials:[1,.32,.12],volume:.1,decay:.4,sustain:.82,detune:2});
  addInstrument("warm-strings","Warm Strings","Strings","Soft ensemble strings for sustained harmony.","♬","sawtooth",{attack:.42,release:1.4,filter:2300,partials:[1,.26,.12],volume:.09,decay:.55,sustain:.8,detune:10});
  addInstrument("cello-ensemble","Cello Ensemble","Strings","Low, mellow bowed tone with body.","♬","triangle",{attack:.16,release:.8,filter:1700,partials:[1,.5,.13],volume:.22,decay:.38,sustain:.75});
  addInstrument("pizzicato","Pizzicato","Strings","Short plucked string sound.","♬","triangle",{attack:.001,release:.22,filter:3900,partials:[1,.55,.15],volume:.2,decay:.1,sustain:.03});
  addInstrument("string-pad","String Pad","Strings","A slow, wide string bed.","◌","sawtooth",{attack:.7,release:2.2,filter:2500,partials:[1,.2],volume:.075,decay:.65,sustain:.85,detune:16});
  addInstrument("cinematic-legato","Cinematic Legato","Strings","Smooth sustained tone with a cinematic bloom.","♬","triangle",{attack:.32,release:1.4,filter:1900,partials:[1,.46,.1],volume:.19,decay:.5,sustain:.78,detune:3});
  addInstrument("oud","Oud","World","Warm plucked lute-inspired synth voice.","♩","triangle",{attack:.003,release:.38,filter:3200,partials:[1,.55,.25],volume:.22,decay:.14,sustain:.06});
  addInstrument("ney-flute","Ney Flute","World","Breathy, mellow flute-like tone.","♬","sine",{attack:.09,release:.5,filter:3300,partials:[1,.12,.04],volume:.27,decay:.16,sustain:.75});
  addInstrument("santoor","Santoor","World","Bright hammered-string-inspired chime.","✧","triangle",{attack:.001,release:.95,filter:9000,partials:[1,.7,.22],volume:.19,decay:.14,sustain:.04});
  addInstrument("koto","Koto","World","Bright plucked tone with a soft metallic edge.","♩","triangle",{attack:.002,release:.65,filter:6200,partials:[1,.5,.18],volume:.2,decay:.2,sustain:.03});
  addInstrument("marimba","Marimba","World","Rounded wooden mallet notes.","▥","sine",{attack:.001,release:.48,filter:4700,partials:[1,.45,.1],volume:.24,decay:.12,sustain:.03});
  addInstrument("kalimba","Kalimba","World","Soft thumb-piano tines with a gentle ring.","✧","sine",{attack:.001,release:.8,filter:8000,partials:[1,.62,.26],volume:.19,decay:.15,sustain:.02});
  addInstrument("handpan","Handpan","World","Round metallic tone with a mellow bloom.","◉","sine",{attack:.005,release:1.15,filter:5200,partials:[1,.4,.25,.1],volume:.22,decay:.22,sustain:.05});
  addInstrument("dombra","Dombra","World","Bright two-string folk-pluck approximation.","♩","triangle",{attack:.002,release:.29,filter:5000,partials:[1,.45,.15],volume:.19,decay:.1,sustain:.08});
  addInstrument("sub-bass","Sub Bass","Bass","Clean sub foundation with a steady fundamental.","◒","sine",{attack:.008,release:.3,filter:500,partials:[1],volume:.35,decay:.12,sustain:.9});
  addInstrument("moog-bass","Analog Bass","Bass","Warm resonant bass with a classic synth shape.","◒","sawtooth",{attack:.005,release:.22,filter:850,partials:[1,.25],volume:.12,decay:.12,sustain:.65});
  addInstrument("round-bass","Round Bass","Bass","Soft bass for mellow grooves.","◒","triangle",{attack:.012,release:.28,filter:900,partials:[1,.16],volume:.24,decay:.18,sustain:.6});
  addInstrument("reese-bass","Reese Bass","Bass","Detuned, wide bass texture.","◒","sawtooth",{attack:.008,release:.35,filter:1200,partials:[1,.32],volume:.085,decay:.15,sustain:.68,detune:22});
  addInstrument("finger-bass","Finger Bass","Bass","Rounded electric-bass-inspired pluck.","◒","triangle",{attack:.003,release:.22,filter:1100,partials:[1,.36,.1],volume:.21,decay:.11,sustain:.12});
  addInstrument("deep-808","Deep 808","Bass","Long low sine with a quick pitch drop.","◒","sine",{attack:.001,release:.75,filter:260,partials:[1],volume:.39,decay:.3,sustain:.62});
  addInstrument("soft-trumpet","Soft Trumpet","Brass","Warm brass-like synth with a gentle attack.","♬","sawtooth",{attack:.045,release:.42,filter:2200,partials:[1,.36,.14],volume:.09,decay:.22,sustain:.74});
  addInstrument("french-horn","French Horn","Brass","Rounded horn color for held notes.","♬","sawtooth",{attack:.13,release:.8,filter:1600,partials:[1,.23,.12],volume:.1,decay:.42,sustain:.8});
  addInstrument("saxophone","Soft Sax","Brass","Reedy monophonic-style synth voice.","♬","square",{attack:.055,release:.4,filter:1800,partials:[1,.12],volume:.075,decay:.16,sustain:.7});
  addInstrument("concert-flute","Concert Flute","Winds","Clear, breathy high-register tone.","♬","sine",{attack:.055,release:.55,filter:4200,partials:[1,.08],volume:.27,decay:.25,sustain:.7});
  addInstrument("clarinet","Clarinet","Winds","A mellow reed-like tone with a woody center.","♬","square",{attack:.055,release:.45,filter:1800,partials:[1,.16,.04],volume:.075,decay:.23,sustain:.7});
  addInstrument("church-organ","Cathedral Organ","Keys","Sustained organ with layered harmonics.","▥","sine",{attack:.012,release:.48,filter:6500,partials:[1,.5,.25],volume:.18,decay:.05,sustain:.98});
  addInstrument("brass-section","Brass Section","Brass","A compact, bright brass stack.","♬","sawtooth",{attack:.035,release:.38,filter:2600,partials:[1,.22],volume:.075,decay:.12,sustain:.72,detune:6});
  addInstrument("vibraphone","Vibraphone","Keys","A clear struck-bar tone with a soft tail.","✧","sine",{attack:.001,release:1.0,filter:7600,partials:[1,.5,.16],volume:.2,decay:.18,sustain:.02});
  addInstrument("tape-keys","Tape Keys","Keys","Soft, slightly worn keys with a dusty edge.","⌁","triangle",{attack:.012,release:.58,filter:2900,partials:[1,.3,.1],volume:.24,decay:.28,sustain:.25,detune:4});

  const songs = [];
  const seq = (pitches, stride=1, duration=.78, start=0) => pitches.map((m,i)=>({midi:m,beat:start+i*stride,duration:duration}));
  function addSong(id,title,category,mood,bpm,events,art,symbol="♪",durationLabel="0:24") {
    songs.push({id,title,category,mood,bpm,events,art,symbol,durationLabel});
  }
  addSong("ural-mountains","Ural Mountains","Original","Cinematic · minor",108,[
    {midi:61,beat:0,duration:.65},{midi:68,beat:0,duration:.7},{midi:73,beat:.75,duration:.45},{midi:71,beat:1.5,duration:.7},{midi:68,beat:2.25,duration:.75},{midi:66,beat:3.1,duration:.45},{midi:68,beat:3.75,duration:.85},
    {midi:61,beat:5,duration:.6},{midi:65,beat:5.75,duration:.55},{midi:68,beat:6.5,duration:.55},{midi:73,beat:7.25,duration:1.2},{midi:71,beat:8.75,duration:.65},{midi:68,beat:9.5,duration:.55},{midi:66,beat:10.25,duration:.9},
    {midi:61,beat:12,duration:.6},{midi:68,beat:12.75,duration:.6},{midi:71,beat:13.5,duration:.55},{midi:73,beat:14.25,duration:1.2},{midi:78,beat:15.75,duration:.7},{midi:73,beat:16.5,duration:.7},{midi:71,beat:17.25,duration:.75},{midi:68,beat:18.1,duration:1.3},
    {midi:66,beat:20,duration:.65},{midi:68,beat:20.75,duration:.65},{midi:73,beat:21.5,duration:.8},{midi:71,beat:22.5,duration:.65},{midi:68,beat:23.25,duration:.9},{midi:61,beat:24.5,duration:1.6}
  ],"linear-gradient(145deg,#788da0,#33475e 48%,#161d2a)","⌁","0:54");
  addSong("northern-lights","Northern Lights","Original","Ambient · open",92,[
    ...seq([60,67,72,76,74,72,67,64],.8,.65),...seq([62,69,74,77,76,74,69,65],.8,.65,8)
  ],"linear-gradient(145deg,#65a9a6,#303b72 58%,#111a2d)","✧","0:42");
  addSong("glass-horizon","Glass Horizon","Original","Dreamy · slow",100,seq([64,67,71,76,74,71,67,64,62,66,69,74,72,69,66,62],.75,.58),"linear-gradient(145deg,#b9b7d9,#5a648c 58%,#252b44)","◌","0:38");
  addSong("after-the-rain","After The Rain","Original","Warm · mellow",86,seq([60,64,67,71,69,67,64,62,60,64,69,72,71,69,64,60],.9,.74),"linear-gradient(145deg,#7d9c97,#345c61 58%,#152b36)","☼","0:46");
  addSong("midnight-signal","Midnight Signal","Original","Electronic · pulse",118,seq([60,63,67,70,72,70,67,63,58,63,67,70,75,72,70,67],.5,.36),"linear-gradient(145deg,#b46b9d,#514175 55%,#171b32)","⌁","0:31");
  addSong("paper-moons","Paper Moons","Original","Lo-fi · gentle",78,seq([65,69,72,76,74,72,69,67,65,69,74,77,76,74,69,65],1,.8),"linear-gradient(145deg,#d9a27e,#77618a 55%,#2d3045)","☾","0:51");
  addSong("blue-hour","Blue Hour","Original","Minimal · reflective",96,seq([59,62,66,69,71,69,66,62,57,62,66,69,73,71,69,66],.8,.62),"linear-gradient(145deg,#7695ce,#3b4c83 55%,#141b30)","◒","0:40");
  addSong("soft-static","Soft Static","Original","Atmospheric · hazy",104,seq([60,65,67,72,74,72,67,65,62,67,69,74,76,74,69,67],.65,.48),"linear-gradient(145deg,#b3a1b9,#5c506f 55%,#242333)","〰","0:35");
  addSong("first-snow","First Snow","Original","Winter · piano",72,seq([72,71,67,64,67,71,72,76,74,72,69,67,64,67,71,72],1,.86),"linear-gradient(145deg,#cbd8e6,#697a98 56%,#263347)","❄","0:58");
  addSong("low-orbit","Low Orbit","Original","Space · synth",110,seq([48,55,60,63,67,63,60,55,50,57,62,65,69,65,62,57],.55,.38),"linear-gradient(145deg,#7971bc,#34305d 58%,#111526)","◉","0:33");
  addSong("driftwood","Driftwood","Original","Organic · calm",88,seq([62,65,69,74,72,69,65,62,60,64,67,72,71,67,64,60],.8,.7),"linear-gradient(145deg,#b58c6b,#706056 58%,#28282b)","♩","0:43");
  addSong("quiet-city","Quiet City","Original","Late night · soft",82,seq([60,67,69,72,71,69,67,64,62,69,71,74,72,71,69,66],.9,.72),"linear-gradient(145deg,#aa8e9e,#64566d 58%,#242432)","⌂","0:48");
  addSong("ode-to-joy","Ode to Joy","Classic","Ludwig van Beethoven · public domain",112,seq([64,64,65,67,67,65,64,62,60,60,62,64,64,62,62],.85,.7),"linear-gradient(145deg,#d4b879,#7f6941 58%,#312a22)","♬","0:32");
  addSong("twinkle","Twinkle, Twinkle","Classic","Traditional · public domain",96,seq([60,60,67,67,69,69,67,65,65,64,64,62,62,60],1,.8),"linear-gradient(145deg,#c3c7ed,#636c9e 58%,#242b45)","✦","0:34");
  addSong("greensleeves","Greensleeves","Classic","Traditional · public domain",92,seq([69,72,74,76,77,76,74,71,67,69,71,72,69,69,65,67,69,71,67,64],.85,.76),"linear-gradient(145deg,#a6b38a,#586f50 58%,#1e332b)","♧","0:47");
  addSong("mary-lamb","Mary Had a Little Lamb","Practice","Traditional · public domain",100,seq([64,62,60,62,64,64,64,62,62,62,64,67,67],.7,.55),"linear-gradient(145deg,#e1b7a2,#98726a 58%,#3a3035)","♫","0:29");
  addSong("canon-theme","Canon in D · Theme","Classic","Johann Pachelbel · public domain",82,seq([74,73,74,69,66,67,69,66,67,64,66,62,64,61,62,66,69,74],.8,.7),"linear-gradient(145deg,#d4c4a0,#7b6c5e 58%,#312d2b)","♜","0:43");
  addSong("scarborough","Scarborough Fair","Classic","Traditional · public domain",90,seq([69,72,74,76,72,74,71,69,67,69,72,74,72,69,67,66],.9,.78),"linear-gradient(145deg,#b8bd94,#64734b 58%,#25352d)","♧","0:44");
  addSong("warmup-c","Practice","Practice","C major · 5 notes",100,seq([60,62,64,65,67,65,64,62,60],.55,.4),"linear-gradient(145deg,#a99ed7,#5e578d 58%,#25253a)","C","0:19");
  addSong("minor-step","Minor Steps","Practice","A minor · five-finger pattern",100,seq([57,59,60,62,64,62,60,59,57],.55,.4),"linear-gradient(145deg,#9c9bbf,#5e607b 58%,#24283b)","A","0:19");


  addSong("mountain-echo","Mountain Echo","Original","Wide · cinematic",98,seq([60,67,71,74,72,71,67,64,62,69,72,76,74,72,69,65],.72,.62),"linear-gradient(145deg,#8d9fbb,#4c5e7a 58%,#1b2637)","⌁","0:39");
  addSong("cloud-atlas","Cloud Atlas","Original","Floating · gentle",84,seq([65,69,72,77,76,72,69,67,64,67,71,76,74,71,67,64],.95,.82),"linear-gradient(145deg,#b9c5d7,#687b9c 58%,#29364b)","☁","0:49");
  addSong("slow-burn","Slow Burn","Original","Warm · late night",90,seq([57,64,69,72,71,69,64,62,59,66,71,74,72,71,66,62],.75,.7),"linear-gradient(145deg,#ce997a,#88585a 58%,#302735)","◒","0:41");
  addSong("signal-bloom","Signal Bloom","Original","Bright · electronic",122,seq([67,71,74,79,77,74,71,69,65,69,72,77,76,72,69,67],.48,.34),"linear-gradient(145deg,#7cbfc4,#496887 58%,#1a253b)","✳","0:29");
  addSong("frostline","Frostline","Original","Winter · spacious",76,seq([72,76,79,84,83,79,76,72,69,72,76,81,79,76,72,69],1,.88),"linear-gradient(145deg,#c4d7e4,#6884a0 58%,#26364b)","❄","0:54");
  addSong("frere-jacques","Frère Jacques","Classic","Traditional · public domain",104,seq([62,64,66,62,62,64,66,62,66,67,69,66,67,69,69,71,69,67,66,62,69,71,69,67,66,62],.72,.58),"linear-gradient(145deg,#d5bf92,#8a7655 58%,#35302a)","♬","0:37");
  addSong("london-bridge","London Bridge","Classic","Traditional · public domain",100,seq([67,69,67,65,64,65,67,64,65,67,67,69,67,65,64,65,67],.7,.55),"linear-gradient(145deg,#d9a98d,#946b64 58%,#392f38)","♜","0:31");
  addSong("row-row","Row, Row, Row Your Boat","Classic","Traditional · public domain",108,seq([60,60,60,62,64,64,62,64,65,67,72,72,72,67,67,67,64,64,64,60,60,60],.62,.48),"linear-gradient(145deg,#8ab7ba,#487c82 58%,#1e3942)","♧","0:33");
  addSong("amazing-grace","Amazing Grace","Classic","Traditional hymn · public domain",76,seq([67,72,76,72,76,74,72,69,67,67,72,76,72,69,67],1,.9),"linear-gradient(145deg,#c2b59e,#7c766b 58%,#33353a)","✧","0:48");
\n  let audio = null, master = null, reverbSend = null, delaySend = null, activeVoices = new Map(), voiceCounter = 0;
  let recording = false, recordingStartedAt = 0, recordingEvents = [], takeTimer = null, takeDuration = 0, takes = saved.takes || [];
  let currentInstrumentId = saved.instrument || "velvet-grand";
  let selectedCategory = "All", songFilter = "All", selectedDrum = "kick", activeSongTimers = [], songIsPlaying = false, seqTimer = null, seqStep = 0;
  let octave = settings.octave || 4, keyElements = new Map(), currentSong = null;
  let practiceTarget = null, practiceScore = 0, practiceStreak = 0;
  let favorites = saved.favorites || [], savedPresets = saved.presets || [], projects = saved.projects || [];
  let showComputer = settings.computerHints;
  let pattern = {kick:[0,8],snare:[4,12],hat:[0,2,4,6,8,10,12,14],clap:[]};
  let audioActive = false;

  function persist() {
    try { localStorage.setItem(STORAGE,JSON.stringify({settings,takes,favorites,presets:savedPresets,projects,instrument:currentInstrumentId})); }
    catch(e) { showToast("Storage is full. Export a take to keep a copy."); }
  }
  function showToast(message,kind="") {
    const toast=document.createElement("div");toast.className="toast "+kind;toast.textContent=message;$("#toastRegion").append(toast);
    setTimeout(()=>toast.remove(),3100);
  }
  function currentInstrument() { return instrumentData.find(i=>i.id===currentInstrumentId)||instrumentData[0]; }
  function makeImpulse(ctx) {
    const length=Math.floor(ctx.sampleRate*2.2), impulse=ctx.createBuffer(2,length,ctx.sampleRate);
    for(let c=0;c<2;c++){const data=impulse.getChannelData(c);for(let i=0;i<length;i++){const decay=Math.pow(1-i/length,2.6);data[i]=(Math.random()*2-1)*decay*.55;}}
    return impulse;
  }
  async function ensureAudio() {
    if(!audio){
      const Ctx=window.AudioContext||window.webkitAudioContext;
      if(!Ctx){showToast("This browser does not support Web Audio.");return false;}
      audio=new Ctx();master=audio.createGain();master.gain.value=settings.volume/100;master.connect(audio.destination);
      const convolver=audio.createConvolver();convolver.buffer=makeImpulse(audio);
      reverbSend=audio.createGain();reverbSend.gain.value=settings.reverb/210;
      convolver.connect(reverbSend);reverbSend.connect(master);
      const delay=audio.createDelay(1.2),feedback=audio.createGain(),delayReturn=audio.createGain();
      delay.delayTime.value=.28;feedback.gain.value=.22;delayReturn.gain.value=.35;
      delay.connect(feedback);feedback.connect(delay);delay.connect(delayReturn);delayReturn.connect(master);
      delaySend=audio.createGain();delaySend.gain.value=settings.delay/145;delaySend.connect(delay);
      audioActive=true;$("#audioStatus").textContent="Audio ready";
      return true;
    }
    if(audio.state==="suspended") await audio.resume();
    audioActive=true;return true;
  }
  function updateEffects() {
    if(!audio)return;
    master.gain.setTargetAtTime(settings.volume/100,audio.currentTime,.025);
    reverbSend.gain.setTargetAtTime(settings.reverb/210,audio.currentTime,.04);
    delaySend.gain.setTargetAtTime(settings.delay/145,audio.currentTime,.04);
  }
  function midiFrequency(midi){return 440*Math.pow(2,(midi-69)/12);}
  function playNote(midi,sourceId,velocity=0.82,record=true) {
    if(!audio){ensureAudio().then(ok=>{if(ok)playNote(midi,sourceId,velocity,record);});return;}
    if(audio.state==="suspended")audio.resume();
    if(activeVoices.has(sourceId))stopNote(sourceId,false);
    const preset=currentInstrument(),now=audio.currentTime,filter=audio.createBiquadFilter(),gain=audio.createGain();
    filter.type="lowpass";filter.frequency.setValueAtTime(Math.min(settings.filter,preset.filter||settings.filter),now);filter.Q.value=preset.id==="analog-poly"?1.7:.65;
    gain.gain.setValueAtTime(.0001,now);
    const release=Math.max(.04,settings.release/1000 || preset.release),attack=Math.max(.002,settings.attack/1000 || preset.attack);
    const peak=Math.max(.008,(preset.volume||.2)*velocity);
    gain.gain.exponentialRampToValueAtTime(peak,now+attack);
    gain.gain.setTargetAtTime(peak*(preset.sustain||.5),now+attack+(preset.decay||.15),Math.max(.02,(preset.decay||.15)/3));
    filter.connect(gain);gain.connect(master);gain.connect(reverbSend);gain.connect(delaySend);
    const oscillators=[];
    const layers=preset.partials||[1];
    layers.forEach((level,index)=>{
      const osc=audio.createOscillator();osc.type=preset.wave||"triangle";
      osc.frequency.setValueAtTime(midiFrequency(midi)*(index===0?1:(1+index*.001)),now);
      osc.detune.value=(preset.detune||0)*(index%2?1:-1);
      const layerGain=audio.createGain();layerGain.gain.value=level/(layers.reduce((a,b)=>a+b,0)||1);
      osc.connect(layerGain);layerGain.connect(filter);osc.start(now);oscillators.push(osc);
    });
    const voice={midi,sourceId,gain,filter,oscillators,release,recordedIndex:-1};
    activeVoices.set(sourceId,voice);setKeyVisual(midi,true);
    if(record && recording){recordingEvents.push({midi,start:audio.currentTime-recordingStartedAt,duration:.25,velocity});voice.recordedIndex=recordingEvents.length-1;}
    if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: no-preference)").matches){$(".audio-bars").classList.add("playing");}
    $("#heldNotes").textContent=activeVoices.size+" NOTES HELD";
  }
  function stopNote(sourceId,record=true) {
    const voice=activeVoices.get(sourceId);if(!voice||!audio)return;
    const now=audio.currentTime,end=now+voice.release;
    voice.gain.gain.cancelScheduledValues(now);
    const current=Math.max(.0001,voice.gain.gain.value);
    voice.gain.gain.setValueAtTime(current,now);voice.gain.gain.exponentialRampToValueAtTime(.0001,end);
    voice.oscillators.forEach(o=>{try{o.stop(end+.04);}catch{}});
    if(record&&recording&&voice.recordedIndex>=0&&recordingEvents[voice.recordedIndex])recordingEvents[voice.recordedIndex].duration=Math.max(.08,now-recordingStartedAt-recordingEvents[voice.recordedIndex].start);
    activeVoices.delete(sourceId);setKeyVisual(voice.midi,false);
    $("#heldNotes").textContent=activeVoices.size+" NOTES HELD";
    if(activeVoices.size===0)$(".audio-bars").classList.remove("playing");
  }
  function setKeyVisual(midi,down) {
    const key=keyElements.get(midi);if(!key)return;
    if(down)key.classList.add("active");
    else if(![...activeVoices.values()].some(v=>v.midi===midi))key.classList.remove("active");
  }
  function renderPiano() {
    const piano=$("#piano");piano.innerHTML="";keyElements=new Map();
    const base=12*(octave+1),whiteCount=14,whiteWidth=100/whiteCount;
    const labels=["C","D","E","F","G","A","B"];
    let whiteIndex=0;
    for(let offset=0;offset<24;offset++){
      const pitch=offset%12, midi=base+offset;
      if(WHITE_PITCHES.includes(pitch)){
        const el=document.createElement("div");el.className="white-key";el.style.left=(whiteIndex*whiteWidth)+"%";el.style.width=(whiteWidth+.06)+"%";
        const name=NOTE_NAMES[pitch]+(Math.floor(midi/12)-1);
        el.dataset.midi=midi;el.innerHTML='<span class="key-note-label">'+name+'</span><span class="computer-hint">'+(COMPUTER_KEYS[offset]||"") .toUpperCase()+'</span>';
        bindPianoKey(el,midi,"piano-"+midi);piano.append(el);keyElements.set(midi,el);whiteIndex++;
      }
    }
    whiteIndex=0;
    for(let offset=0;offset<24;offset++){
      const pitch=offset%12,midi=base+offset;
      if(WHITE_PITCHES.includes(pitch)){whiteIndex++;continue;}
      const el=document.createElement("div");el.className="black-key";const precedingWhites=Math.floor(offset/12)*7+WHITE_PITCHES.filter(p=>p<pitch).length;
      el.style.left=((precedingWhites+.71)*whiteWidth-(whiteWidth*.29))+"%";el.style.width=(whiteWidth*.58)+"%";
      const name=NOTE_NAMES[pitch]+(Math.floor(midi/12)-1);
      el.dataset.midi=midi;el.innerHTML='<span class="key-note-label">'+name+'</span><span class="computer-hint">'+(COMPUTER_KEYS[offset]||"").toUpperCase()+'</span>';
      bindPianoKey(el,midi,"piano-"+midi);piano.append(el);keyElements.set(midi,el);
    }
    $("#octaveReadout").textContent="C"+octave+" — C"+(octave+2);
    piano.classList.toggle("hide-labels",!settings.labels);
    piano.classList.toggle("hide-computer",!showComputer);
  }
  function bindPianoKey(el,midi,baseId) {
    const down=(e)=>{e.preventDefault();el.setPointerCapture?.(e.pointerId);playNote(midi,baseId+"-"+e.pointerId);checkPractice(midi);};
    const up=(e)=>{e.preventDefault();stopNote(baseId+"-"+e.pointerId);};
    el.addEventListener("pointerdown",down);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("lostpointercapture",up);
    el.addEventListener("contextmenu",e=>e.preventDefault());
  }

  function renderInstrumentList() {
    const query=$("#instrumentSearch").value.trim().toLowerCase();
    const filtered=instrumentData.filter(i=>(selectedCategory==="All"||i.category===selectedCategory)&&(!query||(i.name+" "+i.description+" "+i.category).toLowerCase().includes(query)));
    $("#instrumentList").innerHTML=filtered.map(i=>'<button class="instrument-card '+(i.id===currentInstrumentId?"selected":"")+'" data-instrument="'+i.id+'" role="option" aria-selected="'+(i.id===currentInstrumentId)+'"><span class="instrument-symbol" style="--swatch:'+i.colour+'">'+i.icon+'</span><span class="instrument-meta"><b>'+i.name+'</b><small>'+i.category.toUpperCase()+' · '+i.description+'</small></span><span class="instrument-star" data-fav="'+i.id+'" title="Favorite">'+(favorites.includes(i.id)?"★":"☆")+'</span></button>').join("");
    $("#instrumentCount").textContent=instrumentData.length;
    $("#visibleInstrumentCount").textContent=filtered.length+" sounds";
  }
  function selectInstrument(id) {
    if(!instrumentData.some(i=>i.id===id))return;
    currentInstrumentId=id;const i=currentInstrument();
    $("#currentInstrument").textContent=i.name;$("#currentDescription").textContent=i.description;
    $("#currentCategory").textContent=i.category.toUpperCase();$("#soundArt").style.setProperty("--art-color",i.colour);
    $("#soundArt").style.background="radial-gradient(circle at 50% 30%, "+i.colour+"88, transparent 58%),linear-gradient(140deg,#292344,#101521 74%)";
    $("#favoriteCurrent").classList.toggle("is-favorite",favorites.includes(id));$("#favoriteCurrent").textContent=favorites.includes(id)?"★":"☆";
    renderInstrumentList();persist();
  }
  function escapeHtml(value) {return String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");}
  function renderFavorites() {
    const entries=favorites.map(id=>instrumentData.find(i=>i.id===id)).filter(Boolean);
    const favHtml=entries.slice(0,6).map(i=>'<button class="instrument-fav" data-quick-instrument="'+i.id+'"><span class="fav-dot" style="--fav-color:'+i.colour+'"></span>'+i.name+'</button>').join("");
    const presetHtml=savedPresets.slice(0,4).map(p=>'<button class="instrument-fav" data-quick-preset="'+p.id+'"><span class="fav-dot preset-dot"></span>'+escapeHtml(p.name)+'</button>').join("");
    $("#favoriteList").innerHTML=(favHtml||'<div class="empty-favorites">Star sounds to pin them here.</div>')+(presetHtml?'<div class="favorite-section-label">SAVED PRESETS</div>'+presetHtml:"");
  }
  function loadSavedPreset(id) {
    const preset=savedPresets.find(p=>p.id===id);if(!preset)return;
    selectInstrument(preset.base);Object.assign(settings,preset.settings||{});applySettings();showToast("Loaded preset: "+preset.name,"success");
  }
  function toggleFavorite(id) {
    favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];
    renderFavorites();renderInstrumentList();$("#favoriteCurrent").classList.toggle("is-favorite",favorites.includes(currentInstrumentId));$("#favoriteCurrent").textContent=favorites.includes(currentInstrumentId)?"★":"☆";persist();
  }

  function renderSongs() {
    const q=($("#songSearch")?.value||"").trim().toLowerCase();
    const list=songs.filter(s=>(songFilter==="All"||s.category===songFilter)&&(!q||(s.title+" "+s.mood+" "+s.category).toLowerCase().includes(q)));
    const card=s=>'<button class="song-card" data-song="'+s.id+'"><div class="song-art" style="--song-bg:'+s.art+'"><span class="song-art-symbol">'+s.symbol+'</span></div><b>'+s.title+' <span class="song-length">'+s.durationLabel+'</span></b><small>'+s.category+' · '+s.mood+'</small></button>';
    $("#songGrid").innerHTML=list.map(card).join("");
    $("#songCount").textContent=list.length+" TRACKS";
    $("#featuredSongs").innerHTML=songs.slice(0,4).map(card).join("");
  }
  function stopSong() {
    activeSongTimers.forEach(clearTimeout);activeSongTimers=[];songIsPlaying=false;currentSong=null;
    [...activeVoices.keys()].filter(id=>String(id).startsWith("song-")).forEach(id=>stopNote(id,false));
    $("#audioStatus").textContent="Audio ready";
    if(activeVoices.size===0)$(".audio-bars").classList.remove("playing");
  }
  function startSong(song) {
    stopSong();ensureAudio();currentSong=song;songIsPlaying=true;const secondsPerBeat=60/song.bpm;
    const maxBeat=Math.max(...song.events.map(e=>e.beat+e.duration),4);
    song.events.forEach((e,index)=>{
      const on=setTimeout(()=>{const id="song-"+song.id+"-"+index;playNote(e.midi,id,.7,false);const off=setTimeout(()=>stopNote(id,false),Math.max(90,e.duration*secondsPerBeat*1000));activeSongTimers.push(off);},e.beat*secondsPerBeat*1000);
      activeSongTimers.push(on);
    });
    const end=setTimeout(()=>{stopSong();showToast("Finished: "+song.title,"success");},(maxBeat+.6)*secondsPerBeat*1000);
    activeSongTimers.push(end);
    showToast("Playing "+song.title);
    $("#audioStatus").textContent="Playing a song";$(".audio-bars").classList.add("playing");
  }

  function drumSound(type) {
    ensureAudio().then(ok=>{if(!ok)return;const now=audio.currentTime;
      if(type==="kick"){const osc=audio.createOscillator(),gain=audio.createGain();osc.type="sine";osc.frequency.setValueAtTime(145,now);osc.frequency.exponentialRampToValueAtTime(44,now+.12);gain.gain.setValueAtTime(.8,now);gain.gain.exponentialRampToValueAtTime(.001,now+.25);osc.connect(gain);gain.connect(master);osc.start(now);osc.stop(now+.27);}
      else {const length=audio.sampleRate*.22,buffer=audio.createBuffer(1,length,audio.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<length;i++)data[i]=Math.random()*2-1;const src=audio.createBufferSource();src.buffer=buffer;const filter=audio.createBiquadFilter(),gain=audio.createGain();filter.type="highpass";filter.frequency.value=type==="hat"?6500:900;gain.gain.setValueAtTime(type==="hat"?.23:.42,now);gain.gain.exponentialRampToValueAtTime(.001,now+(type==="hat"?.045:.17));src.connect(filter);filter.connect(gain);gain.connect(master);src.start(now);src.stop(now+.23);}
    });
  }
  function renderStepGrid() {
    $("#stepGrid").innerHTML=Array.from({length:16},(_,i)=>'<button class="step-cell '+(pattern[selectedDrum].includes(i)?"active":"")+'" data-step="'+i+'" aria-label="Step '+(i+1)+'"></button>').join("");
  }
  function toggleStep(step) {
    const arr=pattern[selectedDrum];pattern[selectedDrum]=arr.includes(step)?arr.filter(v=>v!==step):[...arr,step].sort((a,b)=>a-b);renderStepGrid();
  }
  function toggleSequencer() {
    if(seqTimer){clearInterval(seqTimer);seqTimer=null;$("#sequencePlay").textContent="▶ Play beat";$("#stepStatus").textContent="16 STEPS · 4 BARS";$$(".step-cell").forEach(c=>c.classList.remove("playing"));return;}
    ensureAudio();seqStep=0;const beat=60000/clamp(Number($("#tempo").value)||110,50,180),stepMs=beat/4;
    const tick=()=>{if(settings.metronome&&seqStep%4===0)metronomeClick(seqStep===0);const activeRows=Object.keys(pattern).filter(k=>pattern[k].includes(seqStep));activeRows.forEach(drumSound);$(".step-cell").forEach((el,i)=>el.classList.toggle("playing",i===seqStep));seqStep=(seqStep+1)%16;};
    tick();seqTimer=setInterval(tick,stepMs);$("#sequencePlay").textContent="Ⅱ Stop beat";
  }

  function startRecording() {
    ensureAudio();stopSong();recordingEvents=[];recording=true;recordingStartedAt=audio.currentTime;takeDuration=0;
    $("#recordState").classList.add("recording");$("#recordState").innerHTML="<i></i> RECORDING";$("#recordToggle").textContent="■ Stop recording";$("#studioRecord").textContent="■ Stop recording";$("#recordWave").classList.add("active");$("#recordHint").textContent="Recording your notes. Keep playing.";
    takeTimer=setInterval(()=>{takeDuration=audio.currentTime-recordingStartedAt;$("#recordTime").textContent=formatTime(takeDuration);},100);
  }
  function stopRecording() {
    if(!recording)return;
    recording=false;clearInterval(takeTimer);$("#recordState").classList.remove("recording");$("#recordState").innerHTML="<i></i> TAKE READY";$("#recordToggle").textContent="● Record";$("#studioRecord").textContent="● Start recording";$("#recordWave").classList.remove("active");$("#recordHint").textContent=recordingEvents.length+" notes captured.";
    if(recordingEvents.length){const take={id:Date.now(),name:"Take "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),duration:takeDuration,events:recordingEvents.map(e=>({...e})),instrument:currentInstrumentId};takes.unshift(take);persist();renderTakes();showToast("Take saved in this browser.","success");}
    else showToast("No notes were captured.");
  }
  function formatTime(seconds){const m=Math.floor(seconds/60),s=Math.floor(seconds%60),d=Math.floor((seconds%1)*10);return String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")+"."+d;}
  function renderTakes() {
    $("#savedTakes").innerHTML=takes.slice(0,4).map(t=>'<div class="saved-take"><span>◉</span><span>'+t.name+'</span><small>'+t.events.length+' notes · '+formatTime(t.duration||0)+'</small><button data-delete-take="'+t.id+'" aria-label="Delete take">×</button></div>').join("");
    $("#playTake").disabled=!takes.length;
  }
  function playTake(take=takes[0]) {
    if(!take)return;ensureAudio();const start=performance.now();const factor=1000;
    take.events.forEach((e,i)=>{setTimeout(()=>{playNote(e.midi,"take-"+take.id+"-"+i,e.velocity||.8,false);setTimeout(()=>stopNote("take-"+take.id+"-"+i,false),Math.max(80,(e.duration||.25)*factor));},e.start*factor);});
    showToast("Playing "+take.name);
  }
  function writeVarLen(value){let buffer=value&0x7f;while((value>>=7)){buffer<<=8;buffer|=((value&0x7f)|0x80);}const out=[];while(true){out.push(buffer&255);if(buffer&0x80)buffer>>=8;else break;}return out;}
  function exportMidi(events=recordingEvents.length?recordingEvents:(takes[0]?.events||[]),name="keystage-take.mid") {
    if(!events.length){showToast("Record a few notes before exporting.");return;}
    const sorted=[];events.forEach(e=>{sorted.push({t:Math.max(0,e.start||0),kind:0x90,n:e.midi,v:Math.round((e.velocity||.8)*112)});sorted.push({t:Math.max(0,(e.start||0)+(e.duration||.25)),kind:0x80,n:e.midi,v:0});});
    sorted.sort((a,b)=>a.t-b.t||a.kind-b.kind);
    const tempo=500000,ticks=480,bytes=[0x00,0xff,0x51,0x03,(tempo>>16)&255,(tempo>>8)&255,tempo&255,0x00,0xff,0x58,0x04,4,2,24,8];let last=0;
    sorted.forEach(e=>{const tick=Math.round(e.t*ticks*2);bytes.push(...writeVarLen(tick-last),e.kind,e.n,e.v);last=tick;});
    bytes.push(0x00,0xff,0x2f,0x00);
    const header=[0x4d,0x54,0x68,0x64,0,0,0,6,0,0,0,1,1,0xe0];
    const track=[0x4d,0x54,0x72,0x6b,(bytes.length>>>24)&255,(bytes.length>>>16)&255,(bytes.length>>>8)&255,bytes.length&255,...bytes];
    const blob=new Blob([new Uint8Array([...header,...track])],{type:"audio/midi"});downloadBlob(blob,name);showToast("MIDI file exported.","success");
  }
  function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function saveProject() {
    const name="Project "+(projects.length+1);projects.unshift({id:Date.now(),name,created:new Date().toISOString(),instrument:currentInstrumentId,tempo:Number($("#tempo").value)||110,pattern:JSON.parse(JSON.stringify(pattern)),take:takes[0]?.id||null});
    persist();renderProjects();showToast("Project saved locally.","success");
  }
  function renderProjects() {
    $("#projectList").innerHTML=projects.length?projects.map(p=>'<div class="project-row"><span class="project-icon">▦</span><div><b>'+p.name+'</b><small>'+new Date(p.created).toLocaleDateString()+' · '+(instrumentData.find(i=>i.id===p.instrument)?.name||"Sound")+' · '+p.tempo+' BPM</small></div><button class="icon-button" data-load-project="'+p.id+'" title="Load project">↗</button><button class="icon-button" data-delete-project="'+p.id+'" title="Delete project">×</button></div>').join(""):'<div class="empty-state">Your saved projects will show up here.</div>';
  }

  function showModal(title,eyebrow,content,actions) {
    $("#modalTitle").textContent=title;$("#modalEyebrow").textContent=eyebrow;$("#modalContent").innerHTML=content;$("#modalActions").innerHTML=actions;$("#modalBackdrop").hidden=false;
  }
  function closeModal(){$("#modalBackdrop").hidden=true;}
  function saveCurrentPreset() {
    showModal("Save this sound","YOUR PRESET",'<div class="modal-field"><label for="presetName">Preset name</label><input id="presetName" maxlength="40" value="'+currentInstrument().name+' Custom"></div><p class="modal-copy">This saves the selected instrument and your current tone controls in this browser.</p>','<button class="button button-quiet" id="cancelModal">Cancel</button><button class="button button-primary" id="confirmPreset">Save preset</button>');
  }
  function confirmPreset() {
    const name=$("#presetName").value.trim();if(!name){showToast("Give your preset a name.");return;}
    const base=currentInstrument();savedPresets.unshift({id:"custom-"+Date.now(),name,base:base.id,settings:{filter:settings.filter,attack:settings.attack,release:settings.release,reverb:settings.reverb,delay:settings.delay}});
    persist();renderFavorites();closeModal();showToast("Preset saved. It stays on this device.","success");
  }
  function showSoundOptions() {
    const i=currentInstrument();
    showModal("Sound details","CURRENT PATCH",'<p class="modal-copy"><strong>'+i.name+'</strong><br>'+i.description+'</p><div class="modal-field"><label>Signal type</label><input value="'+i.wave.toUpperCase()+' oscillator · '+i.partials.length+' layers" readonly></div><div class="modal-field"><label>Category</label><input value="'+i.category+'" readonly></div>','<button class="button button-quiet" id="cancelModal">Close</button><button class="button button-primary" id="soundSavePreset">Save as preset</button>');
  }
  function setView(view) {
    $$(".view").forEach(v=>v.classList.toggle("active-view",v.id==="view-"+view));
    $$(".nav-item[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
    $("#breadcrumbCurrent").textContent=view.toUpperCase();
    if(view==="library")renderSongs();if(view==="studio"){renderTakes();renderProjects();}
    if(view==="settings")syncSettingsUI();
    if(window.innerWidth<=760)$("#sidebar").classList.remove("mobile-open");
    window.scrollTo({top:0,behavior:"smooth"});
  }
  function syncSettingsUI() {
    $$(".background-option").forEach(b=>b.classList.toggle("selected",b.dataset.background===settings.background));
    $("#accentColor").value=settings.accent;$("#showLabelsSwitch").classList.toggle("on",settings.labels);$("#showLabelsSwitch").setAttribute("aria-checked",String(settings.labels));
    $("#showComputerSwitch").classList.toggle("on",settings.computerHints);$("#showComputerSwitch").setAttribute("aria-checked",String(settings.computerHints));
    $("#metronomeSwitch").classList.toggle("on",settings.metronome);$("#metronomeSwitch").setAttribute("aria-checked",String(settings.metronome));
    $("#motionSwitch").classList.toggle("on",settings.reduceMotion);$("#motionSwitch").setAttribute("aria-checked",String(settings.reduceMotion));
  }
  function applySettings() {
    document.body.dataset.background=settings.background;document.documentElement.style.setProperty("--accent",settings.accent);
    const hex=settings.accent.replace("#",""),r=parseInt(hex.slice(0,2),16),g=parseInt(hex.slice(2,4),16),b=parseInt(hex.slice(4,6),16);
    document.documentElement.style.setProperty("--accent-rgb",r+","+g+","+b);
    document.body.classList.toggle("reduce-motion",settings.reduceMotion);
    if(settings.customBackground){document.body.classList.add("custom-background");document.body.style.backgroundImage='linear-gradient(rgba(8,10,17,.78),rgba(8,10,17,.86)),url("'+settings.customBackground+'")';}
    else{document.body.classList.remove("custom-background");document.body.style.backgroundImage="";}
    if(audio)updateEffects();
    $("#toggleLabels").classList.toggle("active",settings.labels);
    $("#reverbAmount").value=settings.reverb;$("#reverbValue").value=settings.reverb+"%";
    $("#delayAmount").value=settings.delay;$("#delayValue").value=settings.delay+"%";
    $("#masterVolume").value=settings.volume;$("#volumeValue").value=settings.volume+"%";
    $("#toneFilter").value=settings.filter;$("#toneFilterValue").value=settings.filter>=1000?(settings.filter/1000).toFixed(1)+"k":settings.filter;
    $("#toneAttack").value=settings.attack;$("#toneAttackValue").value=settings.attack+"ms";
    $("#toneRelease").value=settings.release;$("#toneReleaseValue").value=settings.release+"ms";
    renderPiano();syncSettingsUI();persist();
  }
  function toggleSetting(key,button) {settings[key]=!settings[key];button.classList.toggle("on",settings[key]);button.setAttribute("aria-checked",String(settings[key]));if(key==="labels"){renderPiano();}if(key==="computerHints"){showComputer=settings[key];renderPiano();}applySettings();}
  function practiceNewNote() {
    const available=[60,62,64,65,67,69,71,72,74,76,77,79],candidate=available[Math.floor(Math.random()*available.length)];
    practiceTarget=candidate;$("#targetNote").textContent=NOTE_NAMES[candidate%12]+(Math.floor(candidate/12)-1);$("#nextNote").textContent="Next note";showToast("Play "+$("#targetNote").textContent+" on the keyboard.");
  }
  function checkPractice(midi) {
    if(practiceTarget===null)return;
    if(midi===practiceTarget){practiceScore++;practiceStreak++;$("#practiceScore").textContent=practiceScore+" correct";$("#practiceStreak").textContent=practiceStreak+" streak";practiceTarget=null;showToast("Correct note.","success");setTimeout(practiceNewNote,650);}
    else{practiceStreak=0;$("#practiceStreak").textContent="0 streak";showToast("Try again — listen to the target note.");}
  }
  const SCALE_INTERVALS={major:[0,2,4,5,7,9,11,12],minor:[0,2,3,5,7,8,10,12],pentatonic:[0,2,4,7,9,12],blues:[0,3,5,6,7,10,12]};
  const ROOTS={C:0,D:2,E:4,F:5,G:7,A:9,B:11,Bb:10,"F#":6};
  function renderScale() {const root=$("#scaleRoot").value,type=$("#scaleType").value,base=60+ROOTS[root];$("#scaleNotes").innerHTML=SCALE_INTERVALS[type].map(n=>'<span class="scale-note">'+NOTE_NAMES[(base+n)%12]+Math.floor((base+n)/12-1)+'</span>').join("");}
  function playScale() {const root=$("#scaleRoot").value,type=$("#scaleType").value,base=60+ROOTS[root],notes=SCALE_INTERVALS[type];notes.forEach((n,i)=>{setTimeout(()=>{const id="scale-"+i;playNote(base+n,id,.75,false);setTimeout(()=>stopNote(id,false),380);},i*390);});}
  function connectMidi() {
    if(!navigator.requestMIDIAccess){showToast("MIDI input is not supported in this browser. The on-screen keyboard still works.");return;}
    navigator.requestMIDIAccess().then(access=>{
      let ports=0;for(const input of access.inputs.values()){ports++;input.onmidimessage=event=>{const [status,note,velocity]=event.data,cmd=status&0xf0,id="hardware-"+(status&0x0f)+"-"+note;if(cmd===0x90&&velocity>0)playNote(note,id,velocity/127);else if(cmd===0x80||cmd===0x90)stopNote(id);};}
      showToast(ports?ports+" MIDI input(s) connected.":"No MIDI input found.",ports?"success":"");
      $("#midiButton").textContent=ports?"✓":"⌘";
    }).catch(()=>showToast("MIDI permission was not granted."));
  }

  // Computer keyboard input. Inputs and editable controls are left alone.
  const computerHeld=new Map();
  document.addEventListener("keydown",e=>{
    const tag=document.activeElement?.tagName;if(["INPUT","TEXTAREA","SELECT"].includes(tag)||document.activeElement?.isContentEditable)return;
    const k=e.key.toLowerCase();if(k==="escape"){stopSong();if(seqTimer)toggleSequencer();closeModal();return;}
    if(["1","2","3","4"].includes(k)){setView(({1:"play",2:"library",3:"studio",4:"learn"})[k]);return;}
    if(k==="/" && !["INPUT","TEXTAREA","SELECT"].includes(tag)){$("#instrumentSearch").focus();e.preventDefault();return;}
    if(e.repeat)return;
    const index=COMPUTER_KEYS.indexOf(k);if(index<0)return;
    e.preventDefault();const midi=12*(octave+1)+index,id="computer-"+k;computerHeld.set(k,id);playNote(midi,id);
    checkPractice(midi);
  });
  document.addEventListener("keyup",e=>{const k=e.key.toLowerCase(),id=computerHeld.get(k);if(id){stopNote(id);computerHeld.delete(k);}});

  // Delegated interactions keep dynamically rendered cards lightweight.
  document.addEventListener("click",e=>{
    const nav=e.target.closest("[data-view]");if(nav){setView(nav.dataset.view);return;}
    const open=e.target.closest("[data-open-view]");if(open){setView(open.dataset.openView);return;}
    const instrument=e.target.closest("[data-instrument]");if(instrument){const fav=e.target.closest("[data-fav]");if(fav){e.stopPropagation();toggleFavorite(fav.dataset.fav);return;}selectInstrument(instrument.dataset.instrument);return;}
    const quick=e.target.closest("[data-quick-instrument]");if(quick){selectInstrument(quick.dataset.quickInstrument);setView("play");return;}
    const quickPreset=e.target.closest("[data-quick-preset]");if(quickPreset){loadSavedPreset(quickPreset.dataset.quickPreset);setView("play");return;}
    const song=e.target.closest("[data-song]");if(song){const item=songs.find(s=>s.id===song.dataset.song);if(item)startSong(item);return;}
    const category=e.target.closest("[data-category]");if(category){selectedCategory=category.dataset.category;$$(".category-tab").forEach(b=>b.classList.toggle("active",b===category));renderInstrumentList();return;}
    const filter=e.target.closest("[data-song-filter]");if(filter){songFilter=filter.dataset.songFilter;$$(".filter-chip").forEach(b=>b.classList.toggle("active",b===filter));renderSongs();return;}
    const drum=e.target.closest("[data-drum]");if(drum){selectedDrum=drum.dataset.drum;$$(".drum-tab").forEach(b=>b.classList.toggle("active",b===drum));renderStepGrid();return;}
    const step=e.target.closest("[data-step]");if(step){toggleStep(Number(step.dataset.step));return;}
    const delTake=e.target.closest("[data-delete-take]");if(delTake){takes=takes.filter(t=>String(t.id)!==delTake.dataset.deleteTake);persist();renderTakes();return;}
    const delProject=e.target.closest("[data-delete-project]");if(delProject){projects=projects.filter(p=>String(p.id)!==delProject.dataset.deleteProject);persist();renderProjects();return;}
    const loadProject=e.target.closest("[data-load-project]");if(loadProject){const p=projects.find(x=>String(x.id)===loadProject.dataset.loadProject);if(p){pattern=p.pattern||pattern;$("#tempo").value=p.tempo||110;selectInstrument(p.instrument);renderStepGrid();showToast("Project loaded.");}return;}
    const bg=e.target.closest("[data-background]");if(bg){settings.background=bg.dataset.background;settings.customBackground="";applySettings();return;}
    if(e.target.closest("#cancelModal")||e.target.closest("#modalClose")){closeModal();return;}
    if(e.target.closest("#confirmPreset")){confirmPreset();return;}
    if(e.target.closest("#soundSavePreset")){closeModal();saveCurrentPreset();return;}
  });

  $("#instrumentSearch").addEventListener("input",renderInstrumentList);
  $("#songSearch").addEventListener("input",renderSongs);
  $("#favoriteCurrent").addEventListener("click",()=>toggleFavorite(currentInstrumentId));
  $("#savePreset").addEventListener("click",saveCurrentPreset);
  $("#soundOptions").addEventListener("click",showSoundOptions);
  $("#randomSound").addEventListener("click",()=>{const options=instrumentData.filter(i=>i.id!==currentInstrumentId);selectInstrument(options[Math.floor(Math.random()*options.length)].id);showToast("Random sound selected.");});
  $("#newRecording").addEventListener("click",()=>{setView("studio");startRecording();});
  $("#midiButton").addEventListener("click",connectMidi);
  $("#stopPlayback").addEventListener("click",()=>{stopSong();if(seqTimer)toggleSequencer();showToast("Playback stopped.");});
  $("#menuButton").addEventListener("click",()=>$("#sidebar").classList.toggle("mobile-open"));
  $("#octaveDown").addEventListener("click",()=>{octave=clamp(octave-1,1,6);settings.octave=octave;renderPiano();persist();});
  $("#octaveUp").addEventListener("click",()=>{octave=clamp(octave+1,1,6);settings.octave=octave;renderPiano();persist();});
  $("#toggleLabels").addEventListener("click",()=>{settings.labels=!settings.labels;$("#toggleLabels").classList.toggle("active",settings.labels);renderPiano();persist();});
  $("#reverbAmount").addEventListener("input",e=>{settings.reverb=Number(e.target.value);$("#reverbValue").value=settings.reverb+"%";updateEffects();persist();});
  $("#delayAmount").addEventListener("input",e=>{settings.delay=Number(e.target.value);$("#delayValue").value=settings.delay+"%";updateEffects();persist();});
  $("#masterVolume").addEventListener("input",e=>{settings.volume=Number(e.target.value);$("#volumeValue").value=settings.volume+"%";updateEffects();persist();});
  $("#toneFilter").addEventListener("input",e=>{settings.filter=Number(e.target.value);$("#toneFilterValue").value=settings.filter>=1000?(settings.filter/1000).toFixed(1)+"k":settings.filter;activeVoices.forEach(v=>v.filter.frequency.setTargetAtTime(settings.filter,audio.currentTime,.03));persist();});
  $("#toneAttack").addEventListener("input",e=>{settings.attack=Number(e.target.value);$("#toneAttackValue").value=settings.attack+"ms";persist();});
  $("#toneRelease").addEventListener("input",e=>{settings.release=Number(e.target.value);$("#toneReleaseValue").value=settings.release+"ms";persist();});
  $("#recordToggle").addEventListener("click",()=>recording?stopRecording():startRecording());
  $("#studioRecord").addEventListener("click",()=>recording?stopRecording():startRecording());
  $("#playTake").addEventListener("click",()=>playTake());
  $("#clearTake").addEventListener("click",()=>{if(recording)stopRecording();recordingEvents=[];$("#recordTime").textContent="00:00.0";$("#recordHint").textContent="Ready for another take.";showToast("Recorder display cleared.");});
  $("#exportRecording").addEventListener("click",()=>exportMidi());
  $("#sequencePlay").addEventListener("click",toggleSequencer);
  $("#sequenceClear").addEventListener("click",()=>{pattern[selectedDrum]=[];renderStepGrid();});
  $("#saveProject").addEventListener("click",saveProject);
  $("#nextNote").addEventListener("click",practiceNewNote);
  $("#playScale").addEventListener("click",playScale);
  $("#scaleRoot").addEventListener("change",renderScale);$("#scaleType").addEventListener("change",renderScale);
  $("#accentColor").addEventListener("input",e=>{settings.accent=e.target.value;applySettings();});
  $("#backgroundUpload").addEventListener("change",e=>{
    const file=e.target.files?.[0];if(!file)return;if(file.size>1.8*1024*1024){showToast("Choose an image smaller than 1.8 MB.");return;}
    const reader=new FileReader();reader.onload=()=>{settings.customBackground=reader.result;applySettings();showToast("Custom background applied.","success");};reader.readAsDataURL(file);
  });
  $("#removeCustomBackground").addEventListener("click",()=>{settings.customBackground="";applySettings();showToast("Custom background removed.");});
  $("#showLabelsSwitch").addEventListener("click",e=>toggleSetting("labels",e.currentTarget));
  $("#showComputerSwitch").addEventListener("click",e=>toggleSetting("computerHints",e.currentTarget));
  $("#metronomeSwitch").addEventListener("click",e=>toggleSetting("metronome",e.currentTarget));
  $("#motionSwitch").addEventListener("click",e=>toggleSetting("reduceMotion",e.currentTarget));
  $("#resetSettings").addEventListener("click",()=>{Object.assign(settings,{background:"midnight",accent:"#9b8cff",labels:true,computerHints:true,metronome:false,reduceMotion:false,customBackground:"",reverb:22,delay:0,volume:75,filter:8200,attack:8,release:420,octave:4});octave=4;showComputer=true;applySettings();showToast("Workspace settings reset.");});
  $("#modalBackdrop").addEventListener("click",e=>{if(e.target===$("#modalBackdrop"))closeModal();});
  $("#modalClose").addEventListener("click",closeModal);
  $("#profileButton").addEventListener("click",()=>showToast("Your projects are saved locally in this browser."));
  $("#instrumentFilterToggle").addEventListener("click",()=>{$("#instrumentSearch").focus();});
  $("#tempo").addEventListener("change",e=>{e.target.value=clamp(Number(e.target.value)||110,50,180);});

  // A compact metronome tick is available as a preference for the practice room.
  function metronomeClick(accent=false){
    if(!audio||!settings.metronome)return;const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;osc.type="sine";osc.frequency.value=accent?1200:850;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.035);osc.connect(g);g.connect(master);osc.start(t);osc.stop(t+.04);
  }

  function init() {
    applySettings();renderInstrumentList();renderFavorites();renderSongs();renderStepGrid();renderTakes();renderProjects();renderScale();selectInstrument(currentInstrumentId);
    $("#toggleLabels").classList.toggle("active",settings.labels);
    $("#recordTime").textContent="00:00.0";
    $("#audioStatus").textContent="Audio ready";
    if(!window.AudioContext&&!window.webkitAudioContext)$("#audioStatus").textContent="Audio unsupported";
  }
  init();
})();