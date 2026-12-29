/* Still Becoming · mapping registry (round 5, milestone 2, R5-01).
   One record per relationship in the generative system: where the input comes from, how it is measured, what it
   changes, why, how sure we are, what else it could be, and which experiments use it. Written by reading the code
   that runs today (file names in `code`), not by describing intentions. Where nothing runs yet the record says
   status 'gap'. Each record with alternatives also becomes a decision (id M-…) in Design Decisions, so choosing,
   history and undo use the same store as every other decision.

   status   knowledge  established knowledge (a measurement or a botanical/musical fact), cited
            artistic   artistic proposal [DES]: a choice of ours, not a fact; untested with people
            tested     tested design decision: compared in an experiment AND confirmed by Hadar (D-number)
            gap        needed by the experience, not implemented */
window.SB_MAPPINGS = {
  version: 1,
  checked: '2026-12-19',
  domains: [
    { id: 'name', label: 'Name and voice', col: 0, row: 0.2, q: 'The spoken name: the first material.' },
    { id: 'conversation', label: 'Conversation', col: 0, row: 2.2, q: 'What the person chooses to tell.' },
    { id: 'signals', label: 'Acoustic and facial signals', col: 0, row: 1.15, q: 'Observable measurements only. Never feelings.' },
    { id: 'history', label: 'History and interpretation', col: 1, row: 2.2, q: 'Experiences in time, and what they mean to the person.' },
    { id: 'identity', label: 'Botanical identity', col: 1, row: 1.05, q: 'Which kind of plant this is, before life happens.' },
    { id: 'roots', label: 'Roots', col: 1, row: 0, q: 'Architecture below ground.' },
    { id: 'morphology', label: 'Morphology', col: 2, row: 0.45, q: 'Architecture above ground.' },
    { id: 'development', label: 'Development', col: 2, row: 1.85, q: 'Change through life, between and after events.' },
    { id: 'music', label: 'Personal composition', col: 3, row: 1.1, q: 'One original work per participant.' },
    { id: 'collective', label: 'Collective field', col: 4, row: 1.1, q: 'Many flowers, one space, one evolving work.' }
  ],
  mappings: [
    {
      id: 'name-acoustics', from: 'name', to: 'signals', title: 'Spoken name → acoustic measurements',
      input: 'About 1–3 s of the participant saying their name.',
      obtained: 'Shared microphone (SB.media), echo cancellation and noise suppression on; recorded in the browser; never uploaded.',
      processing: 'Frames of 1,024 samples, hop 256: loudness (RMS), zero crossings, spectral centroid, flatness, flux; pitch by normalised autocorrelation 70–400 Hz; voiced segments with a floor-relative threshold; onsets by flux peaks.',
      params: ['duration', 'mean amplitude', 'median pitch', 'pitch range (10–90 %)', 'brightness (centroid)', 'texture (flatness)', 'phrases', 'pauses', 'onsets', '64-point contours of envelope, pitch, brightness'],
      visual: 'None directly. These numbers feed the roots and, depending on the identity choice, the flower.',
      musical: 'None directly.',
      rationale: 'Standard signal measures that describe the sound, not the person [SCI]. A name is short, so the analysis keeps contours, not only averages.',
      status: 'knowledge', evidence: ['SCI', 'MEAS'],
      known: 'Measured weaknesses (R3-30): silence padding moves the result as much as a new speaker; formants, voicing ratio, jitter-like variation and syllable nuclei are not measured yet.',
      alternatives: [
        { id: 'v2', label: 'Current measures (v2)', desc: 'The list above.', implemented: true },
        { id: 'v3', label: 'Extended, padding-robust measures', desc: 'Trim to the voiced span first; add formant estimates (F1/F2), spectral tilt, voicing ratio, syllable nuclei, F0 contour shape, rate, cycle-to-cycle variation. Planned for milestone 4.', implemented: false }
      ],
      current: 'v2', experiments: ['lab/plant/roots/features', 'lab/human/voice/fixtures', 'settings/check'],
      docs: ['research/phase-03-deep-research/30_voice-acoustics-and-root-identity.md', 'research/phase-02-system/21_research-S_voice-measurement-and-root-input.md'],
      code: ['js/voice-analysis.js analyseAudio()', 'js/sb-media.js record()']
    },
    {
      id: 'acoustics-roots', from: 'signals', to: 'roots', title: 'Acoustic measurements → root growth',
      input: 'The frame-by-frame analysis of the name recording, in speaking order.',
      obtained: 'From the name recording (above).',
      processing: 'Each analysis frame drives one growth step (rule ported from Hadar\'s prototype 05-voice-to-roots).',
      params: ['amplitude → thickness and step length', 'pitch movement → curvature and direction', 'high-frequency share and complexity → branching rate', 'onsets → side roots', 'pauses → a new primary root', 'noisiness → twist and root hairs', 'duration → how long the system extends', 'waveform → small lateral displacement'],
      visual: 'The whole root system: depth, spread, branching, thickness, waviness.',
      musical: 'None directly; through identity and the composition seed.',
      rationale: 'The voice is the first material (D03); the roots carry it visibly. The particular pairings are artistic.',
      status: 'artistic', evidence: ['DES'], decided: 'D03',
      known: 'v3: two recordings of the same name can differ more than two different names (R3-30, confirmed R5-03). v4: stable across takes, but a much shorter name gives a very different (bushy) system, and all v4 systems share a herringbone character. Tested only with synthesised voices.',
      alternatives: [
        { id: 'frame-growth', label: 'Frame-by-frame growth (v3)', desc: 'Current: speaking order becomes growth order.', implemented: true },
        { id: 'architecture-genome', label: 'Root genome from summary measures', desc: 'Measures set depth, branching angle, topology (herringbone vs dichotomous), density and direction; growth then runs on its own clock. More distinct per person, less literal.', implemented: false },
        { id: 'hybrid', label: 'Genome plus speaking-order detail (v4, current in the Full Experience)', desc: 'Root lab v4 (js/roots4.js): 28 normalised measures (pitch, formants F1/F2, harmonicity, spectrum, MFCC, articulation, rhythm) set a 16-gene root genome; the name\'s time course (level, pitch, flux, pauses) adds pulses, kinks and branch placement. Measured (R5-03): two takes of the same name differ 2.3 times less than two speakers; v3 only 1.3 times.', implemented: true }
      ],
      current: 'hybrid', experiments: ['experience', 'lab/plant/roots/record', 'lab/plant/roots/mapping', 'lab/plant/roots/compare', 'lab/plant/roots/tests'],
      docs: ['research/phase-02-system/08_research-F_voice-features-root-architecture.md', 'research/phase-02-system/04_research-B_voice-to-roots.md', 'research/phase-05-integration/R5-03_roots-and-identity.md'],
      code: ['js/voice-roots.js', 'js/roots4.js', 'js/rootlab.js', 'js/sb-experience.js rootFeatures']
    },
    {
      id: 'identity-source', from: 'name', to: 'identity', title: 'What selects the initial botanical identity',
      input: 'The name recording, the roots it grew, and a seed.',
      obtained: 'From the recording and the root system.',
      processing: 'Three approaches exist. Separate: archetype and seed are chosen apart from the voice. Roots: the finished root system (depth ÷ spread, branching, asymmetry) picks the nearest archetype region and sets eight shoot parameters. Voice: onsets, pitch range and brightness pick the nearest archetype region; amplitude, duration, brightness, texture, pitch range and phrases set size, height, petal shape, fullness, curvature, merosity and colour.',
      params: ['archetype region', 'height', 'stem width', 'flowers per inflorescence', 'zygomorphy', 'lean', 'merosity', 'stem curvature', 'petal fullness', 'petal hue (voice approach)'],
      visual: 'Which of the structural families the flower starts from and its proportions.',
      musical: 'Through the composition genotype (identity source setting).',
      rationale: 'Hadar asked to test what should select identity (brief §2). No personality classification is used in any approach (D05). Decided by Hadar 2026-12-19: roots + seed (D19).',
      status: 'tested', evidence: ['DES'],
      known: 'Measured over 40 synthesised voices (R5-03): voice and roots choose among the original 6 only and collapse to 3 families; seed reaches all 15 but has no link to the person; roots + seed reaches 12 of 15 but two takes of the same name keep the family only 5 of 15 times. Root ranges were set on synthesised voices and must be re-measured on real ones. The colour-from-pitch scale is arbitrary.',
      alternatives: [
        { id: 'separate', label: 'Separate (seed)', desc: 'Voice writes only the roots; the plant comes from a seed.', implemented: true },
        { id: 'roots', label: 'Through the roots', desc: 'Roots first, then the root system shapes the shoot. A botanical chain.', implemented: true },
        { id: 'voice', label: 'Voice directly', desc: 'Voice features choose the region and proportions.', implemented: true },
        { id: 'combined', label: 'Roots + seed (narrative drives development)', desc: 'The root system picks the 3 nearest of all 15 families by architectural correspondence (deep ÷ wide ↔ tall ÷ wide, root branching ↔ shoot branching, one-sided ↔ leaning or zygomorphic); the seed picks one of them (50/30/20 %). What the person tells does not choose the family; it shapes development. Built and measured in R5-03.', implemented: true }
      ],
      current: 'combined', experiments: ['experience', 'lab/plant/generation/archetype', 'lab/plant/generation/roots-to-flower', 'lab/plant/generation/voices-3', 'lab/music/identities/source'],
      docs: ['research/phase-02-system/04_research-B_voice-to-roots.md', 'research/phase-03-deep-research/90_synthesis-architecture.md', 'research/phase-05-integration/R5-03_roots-and-identity.md'],
      code: ['js/identity.js makeIdentity()', 'js/flower.js ARCH']
    },
    {
      id: 'roots-shoot', from: 'roots', to: 'morphology', title: 'Root system → shoot proportions',
      input: 'Root metrics: depth ÷ spread, branching, asymmetry, number of primary roots, waviness, share of fine roots.',
      obtained: 'Measured on the generated root system.',
      processing: 'Linear maps (identity.js ROOT_TO_FORM).',
      params: ['depth ÷ spread → height, stem width', 'branching → flowers per inflorescence', 'asymmetry → zygomorphy, lean', 'primary roots → merosity', 'waviness → stem curvature', 'fine roots → petal fullness'],
      visual: 'Tall narrow plants from deep roots, leaning plants from asymmetric roots, and so on.',
      musical: '—',
      rationale: 'Root–shoot coordination is real in plants (allocation, anchorage) [SCI], but these particular pairings are ours [DES].',
      status: 'artistic', evidence: ['SCI', 'DES'],
      alternatives: [
        { id: 'linear', label: 'Linear pairings (current)', desc: 'Each root metric drives one or two shoot parameters.', implemented: true },
        { id: 'allocation', label: 'Allocation model', desc: 'A single root:shoot budget distributes growth, so deep roots mean a sturdier but slower shoot. Closer to plant physiology.', implemented: false }
      ],
      current: 'linear', applies: 'identity-source = roots', experiments: ['lab/plant/generation/roots-to-flower'],
      docs: ['research/phase-03-deep-research/11_botany-organs-and-anatomy.md'], code: ['js/identity.js ROOT_TO_FORM']
    },
    {
      id: 'identity-morphology', from: 'identity', to: 'morphology', title: 'Identity → flower architecture',
      input: 'A genotype: archetype region plus continuous genes.',
      obtained: 'From the identity choice above.',
      processing: 'One grammar for all archetypes: axes carry phytomers (leaves, pedicels, flowers); flowers are whorls of organs; material drawn as fine points.',
      params: ['inflorescence (solitary, raceme, umbel, cyme, pendant, capitulum)', 'height, stem width', 'flower size, number of flowers, branch depth', 'merosity, petal whorls', 'petal length/width, width, fullness', 'cup, opening angle, reflex, zygomorphy', 'centre type', 'leaf arrangement', 'colour'],
      visual: 'Silhouette, organisation, proportions and density of the flower.',
      musical: 'Feeds the composition genotype when its identity source is "botany".',
      rationale: 'Real botanical architectures [SCI] as starting regions of a continuous space, so no two flowers are copies.',
      status: 'knowledge', evidence: ['SCI', 'DES'],
      known: '40 species are documented in the Atlas, but the generator has 6 structural families. Hadar\'s diagnosis (brief §2) is correct. Milestone 4 adds families.',
      alternatives: [
        { id: 'six', label: 'Six archetype regions (current)', desc: 'Solitary cup, spike, umbel dome, branching cyme, pendant bells, composite head; plus a hybrid mixer.', implemented: true },
        { id: 'families', label: 'Extended structural families', desc: 'Add spadix and spathe, corymb, panicle, verticillaster, lipped (zygomorphic) tubes, papilionaceous, trumpet with corona, cruciform, bract-flowers, catkin, many-stamen solitary. Milestone 4.', implemented: false }
      ],
      current: 'six', experiments: ['lab/plant/generation/archetype', 'lab/plant/botanical/sweep', 'lab/plant/botanical/species'],
      docs: ['research/phase-03-deep-research/10_botany-taxonomy-and-species-catalog.md', 'research/phase-01-botany/02_flower-morphology.md'],
      code: ['js/flower.js makeGenotype(), build()']
    },
    {
      id: 'conversation-record', from: 'conversation', to: 'history', title: 'Conversation → structured life record',
      input: 'What the person says in about five minutes of natural conversation.',
      obtained: 'Speech recognition plus the conversational character (scripted demo or ElevenLabs agent).',
      processing: 'Rules v0 (js/sb-narrative.js): each answer with content becomes a moment, or continues the last one; a topic word sets the part of life; ages, life stages ("in high school"), "N years ago" and years set the time; only the person\'s own evaluative words set how it was lived ("hard", "wonderful"), kept as quotes; sudden/gradual, still ongoing, recurring, chosen/no choice from explicit words. Anything not said stays unknown and the engine default is listed as a default. Skipped answers are not used.',
      params: ['experiences chosen', 'timing, duration, pace', 'significance in the person\'s words', 'interpretation then and now', 'relationships and circumstances', 'agency', 'continuing influence', 'uncertainty (unknown stays unknown)'],
      visual: 'Through development.', musical: 'Through the composition plan.',
      rationale: 'D14: conversation, not questionnaire; the system must not invent details.',
      status: 'artistic', evidence: ['DES', 'OBS'], decided: 'D14',
      alternatives: [
        { id: 'rules', label: 'Rules over the transcript at the end (v0)', desc: 'Every decision visible with its words. Misses paraphrase, irony and anything not in the word lists. Hebrew and English.', implemented: true },
        { id: 'llm-extract', label: 'Language model fills a schema after each turn', desc: 'With "unknown" as a value and the participant\'s own words kept as quotes. Milestone 3.', implemented: false },
        { id: 'end-extract', label: 'One extraction at the end', desc: 'Cheaper, but cannot steer follow-up questions or sufficiency.', implemented: false }
      ],
      current: 'rules', experiments: ['experience', 'lab/human/conversation/samples', 'hil'],
      docs: ['research/phase-03-deep-research/20_human-development-narrative-memory.md', 'research/phase-03-deep-research/21_conversation-language-interviewing.md', 'research/phase-04-platform/R4-05_listening-guidance-and-closing.md'],
      code: ['js/sb-narrative.js extract(), toEvents()', 'js/transform.js (experience shape)']
    },
    {
      id: 'sufficiency', from: 'conversation', to: 'conversation', title: 'Information sufficiency → when the conversation can end',
      input: 'The life record as it fills during the conversation.',
      obtained: 'From the structured record.',
      processing: 'v0 (js/sb-narrative.js sufficiency()): enough when at least two moments are placed in a part of life and one is placed in time (or three in order). Reports what is missing. Shown to the researcher after the run; not yet fed back to the conversation (proposed for prompt v3).',
      params: ['coverage of needed fields', 'elapsed time', 'the person\'s wish to stop'],
      visual: '—', musical: '—',
      rationale: 'Brief §5: not after one superficial answer, but no pressure to disclose.',
      status: 'artistic', evidence: ['DES'],
      alternatives: [{ id: 'coverage', label: 'Coverage score with a time window', desc: 'Computed after the run (v0). Live use during the conversation is not built.', implemented: true }],
      current: 'coverage', experiments: ['experience/record'], docs: ['research/phase-04-platform/R4-05_listening-guidance-and-closing.md'], code: ['js/sb-narrative.js sufficiency()']
    },
    {
      id: 'voice-behaviour', from: 'signals', to: 'history', title: 'Observable voice behaviour in the conversation → material',
      input: 'Pauses, speaking rate, restarts, loudness changes during the conversation.',
      obtained: 'Measured locally from the microphone while the person speaks.',
      processing: 'Not yet. Kept as unnamed material (for example rhythm or texture), never labelled as nervousness or any feeling.',
      params: ['pause lengths', 'rate', 'restarts', 'loudness contour'],
      visual: 'Could set texture or rhythm of growth.', musical: 'Could set rubato or phrase breathing.',
      rationale: 'Hadar suggested signs of nervousness (2026-12-16); Claude pushed back: use the measures, do not name a state (D05).',
      status: 'gap', evidence: ['DES'],
      alternatives: [{ id: 'unnamed', label: 'Unnamed acoustic material', desc: 'Measures go to texture and timing, without interpretation.', implemented: false }, { id: 'off', label: 'Not used', desc: 'Only the name recording counts acoustically.', implemented: true }],
      current: 'off', experiments: ['lab/human/voice/live'], docs: ['research/phase-03-deep-research/30_voice-acoustics-and-root-identity.md'], code: []
    },
    {
      id: 'face-form', from: 'signals', to: 'morphology', title: 'Optional facial movement → petal opening (artistic relation)',
      input: 'Eyelid aperture from face landmarks, with consent, only if the camera is on.',
      obtained: 'MediaPipe face landmarker in the browser; frames are not stored.',
      processing: 'Aperture normalised to the person\'s own baseline → petal opening angle. Synthetic demonstration only; the detector is not validated.',
      params: ['petal opening'], visual: 'Petals open and close with the eyelid movement.', musical: '—',
      rationale: 'An artistic relation between two movements, never an emotion reading (D17, D05).',
      status: 'artistic', evidence: ['DES'], decided: 'D17',
      alternatives: [{ id: 'opening', label: 'Eyelid → petal opening', desc: 'Current demonstration.', implemented: true }, { id: 'bend', label: 'Eyelid → blade bend', desc: 'Alternative in the record.', implemented: false }, { id: 'none', label: 'No facial mapping', desc: 'Camera used only to offer a pause.', implemented: true }],
      current: 'opening', experiments: ['lab/human/face/signals', 'lab/human/face/plates'],
      docs: ['research/phase-03-deep-research/31_face-observable-movement-and-multimodal.md', 'research/phase-03-deep-research/32_face-encyclopedia-two-applications-and-law.md'], code: ['hil/js/hil-face.js', 'atlas-records.json mapping.lid-to-opening']
    },
    {
      id: 'experience-response', from: 'history', to: 'development', title: 'An experience → how the plant responds',
      input: 'One experience in the life record.',
      obtained: 'Simulated in the Lab today; from the conversation after milestone 3.',
      processing: 'significance = intensity × (0.7 + 0.3·lasting) × (0.7 + 0.3·min(1, duration/4)). Quality picks a family of behaviours with weights (droop, dry, shed, dormancy, contract, fragment, redirect, densify, open, new growth); 1 + 2×complexity behaviours are drawn; domain picks a region of the plant per flower; attack and release in years.',
      params: ['behaviour mix', 'magnitude', 'extent around a focal organ', 'region', 'attack, release', 'persistence and irreversibility'],
      visual: 'Organs droop, dry, shed, close, open, branch or redirect in one region.',
      musical: 'Through the event episodes of the composition (BEH_MUSIC).',
      rationale: 'Families deliberately mix additive and subtractive behaviours to avoid "difficult = wilt" (D06).',
      status: 'artistic', evidence: ['DES'], decided: 'D06',
      known: 'Measured bias (R3 audit): "difficult" still leans to wilting. The participant\'s own interpretation does not enter; only a quality label does.',
      alternatives: [
        { id: 'quality-families', label: 'Quality families (v1)', desc: 'Difficult / positive / mixed / neutral / unclear choose the behaviour weights. Most posture changes fade back, so years later a difficult and a positive experience look almost alike (measured, R5-02).', implemented: true },
        { id: 'v2-lasting', label: 'v2: lasting and delayed consequence (current default)', desc: 'On top of v1: the leading response of a significant experience keeps a share set by how lasting it was; bending also acts on the stalks carrying small flowers; and a significant experience leaves one permanent structural change after the acute response eases (difficult: redirected growth, lost parts or denser matter; positive: new growth, lasting opening or denser matter), chosen with the flower\'s temperament. Switch in Lab › Mapping › Response model.', implemented: true },
        { id: 'interpretation', label: 'Interpretation and agency', desc: 'The person\'s meaning then and now, agency and continuing influence choose the behaviours; quality only modulates. A positive event can destabilise; a hard one can leave structure. Milestone 4.', implemented: false }
      ],
      current: 'v2-lasting', experiments: ['experience', 'lab/mapping/mapping/experience-rules', 'lab/time/timelapse/before-after', 'lab/time/development/path', 'lab/mapping/mapping/petal'],
      docs: ['research/phase-02-system/01_history-response-review.md', 'research/phase-03-deep-research/12_lifecycle-physiology-transformations.md', 'research/phase-05-integration/R5-02_visible-development.md'], code: ['js/transform.js DEFAULT_MAPPING', 'js/life.js']
    },
    {
      id: 'colour-palette', from: 'identity', to: 'morphology', title: 'Flower colour → palette',
      input: 'The seed (and, in voice mode, the median pitch).',
      obtained: 'From the identity.',
      processing: 'Botanical: one pigment family per flower (white/cream, yellow, orange, red, pink, magenta, purple, rare violet-blue, rare dull green), with a tip gradient in the same family, a pollen-yellow, dark or deeper centre, and leaves and stems in a narrow green band (R6-13). Colour wheel: any hue, complementary centre (before round 6).',
      params: ['pigment family', 'petal hue / saturation / lightness', 'tip gradient', 'centre', 'leaf and stem green'],
      visual: 'Petal, tip, centre, leaf and stem colours.', musical: 'None.',
      rationale: 'Hadar (round 6 §9): the field looked cheap and artificial with repeated pastels, cyan and mint. Flower colour in nature comes from a few pigment classes [SCI]; weights are [DES].',
      status: 'knowledge', evidence: ['SCI', 'DES'],
      known: 'Family weights are a design choice, not measured frequencies. Saved field flowers keep the palette they were made with.',
      alternatives: [{ id: 'botanical', label: 'Botanical pigment families (current)', desc: 'R6-13.', implemented: true }, { id: 'wheel', label: 'Full colour wheel (before round 6)', desc: 'Any hue, including cyan and mint petals and complementary centres.', implemented: true }],
      current: 'botanical', experiments: ['lab/collective/field/environment'],
      docs: ['research/phase-06-round6/R6-13_botanical-colour.md'], code: ['js/flower.js botanicalColours', 'js/identity.js']
    },
    {
      id: 'development-continuous', from: 'identity', to: 'development', title: 'Ordinary development between events',
      input: 'Age and the life genotype (tempo, longevity, renewal, leaf lifespan, bloom cycle, petal fate, stiffening, drought sensitivity, fine-root lifespan).',
      obtained: 'From the genotype.',
      processing: 'Life model with four layers: identity, age-driven development, events (water-deficit pulses), aftermath (turgor, irreversible damage, priming). Used only in the Lifecycle lab; the main flower still mostly holds still between events.',
      params: ['juvenile leaf form', 'stem stiffening', 'leaf turnover', 'repeated blooming and petal senescence', 'fine-root turnover', 'coarse-root thickening', 'late decline of renewal'],
      visual: 'Continuous change even without events.', musical: 'Not connected yet (milestone 5).',
      rationale: 'Plant development continues regardless of events [SCI]; Hadar: never frozen (brief §4).',
      status: 'knowledge', evidence: ['SCI', 'DES'],
      known: 'Runs in the Full Experience and its field; not yet in the Lab\'s main flower. Water-deficit events of the Lifecycle lab are not used there. Assumptions juvenile protection, damage threshold 0.6 and time compression are [DES].',
      alternatives: [{ id: 'lab-only', label: 'Lifecycle lab only', desc: 'Between experiences the flower holds still, except for sway.', implemented: true }, { id: 'integrated', label: 'Under every experience (current)', desc: 'The development layer runs under the experiences in the Full Experience and its field (R5-02 §5). The Lab\'s main flower still uses events only, so earlier comparisons stay the same.', implemented: true }],
      current: 'integrated', experiments: ['experience', 'lab/time/development/layers', 'lab/time/development/trajectories', 'lab/time/development/wilting', 'lab/time/development/age'],
      docs: ['research/phase-02-system/14_research-L_continuous-development.md'], code: ['js/life.js', 'js/lifelab.js']
    },
    {
      id: 'history-path', from: 'history', to: 'development', title: 'Earlier experiences → response to later ones (path dependence)',
      input: 'The trace left by earlier experiences.',
      obtained: 'From the simulated history.',
      processing: 'Traces (traceGain 0.35) and aftermath state (priming, damage) change magnitude and recovery of later events.',
      params: ['sensitivity', 'recovery target', 'priming'], visual: 'The same event looks different in a flower with a different past.', musical: 'Motif memory carries earlier changes.',
      rationale: 'Path dependence and stress memory are documented in plants [SCI]; the amounts are ours.',
      status: 'artistic', evidence: ['SCI', 'DES'],
      alternatives: [{ id: 'traces', label: 'Traces and aftermath (current)', desc: '', implemented: true }, { id: 'reinterpret', label: 'Plus reinterpretation', desc: 'A later conversation about an earlier event changes its meaning and therefore its long-term trace. Milestone 4.', implemented: false }],
      current: 'traces', experiments: ['lab/time/development/path', 'lab/music/mus-development/same-flower', 'lab/music/mus-development/same-history'],
      docs: ['research/phase-02-system/17_research-O_path-dependence-aftermath.md'], code: ['js/transform.js', 'js/life.js']
    },
    {
      id: 'identity-music', from: 'identity', to: 'music', title: 'Identity → musical genotype',
      input: 'Seed, archetype and (optionally) botanical and voice features.',
      obtained: 'From the identity.',
      processing: 'Mode, metre, tonic, tempo, rhythm cells, motif, ensemble colour, articulation, schemata and chromatic vocabulary picked from tables, seeded (comp.js musicGenotype; identity source seed / botany / all). Composer v3 (offline) builds periods and cadences from a seed per flower.',
      params: ['mode', 'metre', 'tonic', 'tempo', 'motif', 'ensemble', 'articulation', 'schemata'],
      visual: '—', musical: 'The themes and character of the personal piece.',
      rationale: 'Each flower must sound like itself; the tables come from score analysis (R3-40, R3-45).',
      status: 'artistic', evidence: ['DES', 'MEAS'],
      known: 'Hadar hears the same underlying pattern (brief §7). Measured: one form planner for everybody; v3 pieces are more alike in form (R4-06). Botany adds little beyond the seed (Research K).',
      alternatives: [
        { id: 'tables', label: 'Seeded tables (current)', desc: '', implemented: true },
        { id: 'planner', label: 'Composition plan from the whole record', desc: 'A planning stage chooses form, themes, harmonic plan, rhythmic vocabulary and instrumentation from the identity AND the life record before any note. Milestone 5.', implemented: false }
      ],
      current: 'tables', experiments: ['lab/music/identities/four', 'lab/music/identities/personal-m02', 'lab/music/identities/source', 'lab/music/composition/session-02'],
      docs: ['research/phase-02-system/13_research-K_musical-identity-memory.md', 'research/phase-04-platform/R4-06_music-clarity.md', 'research/phase-03-deep-research/47_composer-v2.md'], code: ['js/comp.js musicGenotype()', '../2026-12-18_music-02/composer/composer_v3_clear.py']
    },
    {
      id: 'history-music', from: 'history', to: 'music', title: 'Life history → the shape of the piece',
      input: 'The experiences, their order, overlap and aftermath.',
      obtained: 'From the history (simulated today).',
      processing: 'Each experience becomes an episode: the plant\'s behaviours map to development operations (fragment, sequence, reharmonise, thin, densify…) with a persistent and a temporary part; motif memory keeps changes.',
      params: ['episode placement', 'development operations', 'persistent motif changes', 'texture and density'],
      visual: '—', musical: 'Sections and transformations of the themes.',
      rationale: 'Classical development techniques (R3-42) as the vocabulary of change.',
      status: 'artistic', evidence: ['DES'],
      known: 'Events are still mostly placed inside a fixed form rather than shaping the form (brief §7).',
      alternatives: [{ id: 'episodes', label: 'Episodes in a form (current)', desc: '', implemented: true }, { id: 'form-from-life', label: 'Form chosen by the life', desc: 'Number, order and weight of sections follow the life record; transitions are planned musical events. Milestone 5.', implemented: false }],
      current: 'episodes', experiments: ['lab/music/mus-development/transitions', 'lab/music/mus-development/arrival', 'lab/music/mus-development/memory'],
      docs: ['research/phase-03-deep-research/42_composition-techniques-score-analysis.md'], code: ['js/comp.js BEH_MUSIC, episodePlan()']
    },
    {
      id: 'development-music-sync', from: 'development', to: 'music', title: 'Visible development ↔ music in time',
      input: 'The time-lapse clock.',
      obtained: 'Replay of the life.',
      processing: 'Adaptive tempo: life years map to seconds, slower around events; music follows the same clock.',
      params: ['years per second', 'event slowing'], visual: 'Time-lapse speed.', musical: 'Section timing.',
      rationale: 'One replay for flower and music (risk 2, 2026-12-07).',
      status: 'tested', evidence: ['DES'], decided: 'D15',
      alternatives: [{ id: 'adaptive', label: 'Adaptive tempo (current)', desc: '', implemented: true }, { id: 'music-led', label: 'Music leads, image follows', desc: 'The composition plan sets section lengths; the time-lapse stretches to fit. Proposed for the Full Experience.', implemented: false }],
      current: 'adaptive', experiments: ['lab/time/timelapse/life', 'lab/time/timelapse/reveal'], docs: [], code: ['js/loop.js', 'js/music.js']
    },
    {
      id: 'join-field', from: 'morphology', to: 'collective', title: 'A finished flower → its place in the field',
      input: 'The flower, its roots, its identity.',
      obtained: 'After the reveal.',
      processing: 'Field of up to 90 flowers on shared terrain; positions natural or arranged (row, staggered, arc, groups); not persistent between visits yet.',
      params: ['position', 'neighbours', 'exposure to weather'], visual: 'The flower stands among others.', musical: 'Its motif becomes available to the field piece.',
      rationale: 'D16; brief §9 asks for persistence.',
      status: 'artistic', evidence: ['DES'], decided: 'D16',
      alternatives: [{ id: 'natural', label: 'Natural meadow', desc: '', implemented: true }, { id: 'side', label: 'Side by side on shared grass', desc: '', implemented: true }, { id: 'persistent', label: 'Persistent installation store', desc: 'Milestone 7.', implemented: false }],
      current: 'natural', experiments: ['lab/collective/field/side-by-side', 'lab/collective/field/preview', 'lab/collective/field/environment'],
      docs: ['research/phase-02-system/05_research-C_collective-environment.md'], code: ['js/field.js']
    },
    {
      id: 'field-relations', from: 'collective', to: 'development', title: 'Neighbours and shared circumstances → change',
      input: 'Root contact, shade, explicit links, shared weather.',
      obtained: 'From positions and the weather simulation.',
      processing: 'Exposure and relations per flower; immediate, accumulated and lasting weather effects.',
      params: ['shade', 'root competition', 'exposure', 'weather damage and recovery'], visual: 'Flowers lean, thin or recover together.', musical: 'Field roles and density.',
      rationale: 'Plant–plant interaction and shared environment are real [SCI]; the amounts are ours.',
      status: 'artistic', evidence: ['SCI', 'DES'],
      alternatives: [{ id: 'current', label: 'Relations and weather (current)', desc: '', implemented: true }],
      current: 'current', experiments: ['lab/collective/field/between', 'lab/collective/field/circumstances', 'lab/collective/field/weather'],
      docs: ['research/phase-02-system/07_research-E_weather-environment.md'], code: ['js/field.js', 'js/weather.js']
    },
    {
      id: 'field-music', from: 'music', to: 'collective', title: 'Personal themes → one collective work',
      input: 'Each flower\'s motif and instrument; the weather; arrivals.',
      obtained: 'From each flower\'s musical identity.',
      processing: 'One key and metre; every 4 bars a few flowers get roles (melody, counter-melody, bed, rhythm, bass) by salience; at most a budget of parts sound.',
      params: ['roles', 'density budget', 'shared key'], visual: '—', musical: 'The field piece.',
      rationale: 'One ensemble, not 90 soloists (R3-48).',
      status: 'artistic', evidence: ['DES'],
      known: 'Still sounds like layered voices more than one planned work (brief §9).',
      alternatives: [{ id: 'roles', label: 'Salience roles (current)', desc: '', implemented: true }, { id: 'planned', label: 'Planned collective score', desc: 'A long-range plan with thematic entrances, dialogue and counterpoint for each arrival. Milestone 5.', implemented: false }],
      current: 'roles', experiments: ['lab/collective/collective-composition/live', 'lab/collective/collective-composition/field-m02'],
      docs: ['research/phase-03-deep-research/48_collective-field-composition.md'], code: ['js/fieldsym.js']
    },
    {
      id: 'reveal-order', from: 'conversation', to: 'development', title: 'Conversation end → the reveal',
      input: 'The end of the conversation.',
      obtained: 'Participant Mode.',
      processing: 'Nothing is shown during the conversation; afterwards the whole life plays as one audiovisual time-lapse.',
      params: ['reveal timing'], visual: 'First sight of the flower.', musical: 'First hearing of the piece.',
      rationale: 'D15. Recording the name must not reveal the flower (brief §3).',
      status: 'tested', evidence: ['DES'], decided: 'D15',
      alternatives: [{ id: 'delayed', label: 'Delayed reveal', desc: '', implemented: true }],
      current: 'delayed', experiments: ['experience', 'hil'], docs: [], code: ['js/sb-experience.js', 'js/sb-hil.js']
    }
  ]
};

/* Each mapping with alternatives is also a decision (M-…), so Design Decisions keeps its status, history and undo. */
(function () {
  const D = window.SB_DECISIONS = window.SB_DECISIONS || { decisions: [] };
  const ST = { knowledge: 'exploring', artistic: 'exploring', tested: 'selected', gap: 'open' };
  for (const m of window.SB_MAPPINGS.mappings) {
    if (!m.alternatives || m.alternatives.length < 2 || D.decisions.some(d => d.id === 'M-' + m.id)) continue;
    D.decisions.push({
      id: 'M-' + m.id, area: 'Mapping', kind: 'project', status: ST[m.status] || 'open',
      title: m.title, question: 'Which mapping should the system use for: ' + m.title.charAt(0).toLowerCase() + m.title.slice(1) + '?',
      why: m.rationale + (m.known ? ' Known: ' + m.known : ''),
      alternatives: m.alternatives.map(a => ({ id: a.id, label: a.label, summary: a.desc || '', pros: a.id === m.current ? ['What runs now'] : [], cons: a.implemented ? [] : ['Not built yet: choosing it records a direction, it does not change the output until it is built'] })),
      research: m.docs || [], experiments: (m.experiments || []).map(r => '#/' + r), depends: [],
      mapping: m.id
    });
  }
})();
