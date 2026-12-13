// Edit this file to update the portfolio. Keep each project's id unique.
const profile = {
 name: "Ömer Sağlam",
 role: "Photonics Engineer",
 location: "Joensuu, Finland",
 status: "Open to work",
 intro: "I design and test optical systems, from wearable eye trackers to integrated photonics. My next focus is near-eye displays for AR and VR.",
 email: "omerusaglam@hotmail.com",
 github: "https://github.com/OmeruSaglam",
 linkedin: "https://www.linkedin.com/in/saglamomer/",
 cv: "./assets/cv.pdf",
 preview: "./assets/cv.webp",
 skills: {
   "Optical engineering": "Alignment, fibre preparation, tunable lasers, spectrometry, optical spectrum analysis, near-infrared power measurement",
   "Photonics & optical design": "Zemax OpticStudio, OpTaliX, Ansys Lumerical FDTD, COMSOL Multiphysics (basic), MTF and spot-size optimization",
   "Software & instrumentation": "Python, MATLAB, Arduino, Git, OriginLab, LaTeX",
   "AR / VR / XR interests": "Gaze interaction, display optics, optical integration and testing",
   "Languages": "Turkish (native), English (C1), Finnish (A2), Japanese (basic)"
 },
 timeline: [
  ["Sep 2024 – May 2026","M.Sc. (Tech.) in Photonics","University of Eastern Finland · Joensuu","I studied optical design and display technologies and developed a real-time eye-tracking feedback system for my thesis. Thesis grade 4/5. I received a 50% tuition scholarship."],
  ["Aug – Oct 2022","Summer Intern","UNAM, Bilkent University · Ankara","I prepared and cleaved optical fibres, measured transmission before and after gamma irradiation and calculated radiation-induced attenuation in Origin. Commercial CPM fibre lost about 60% of its intensity after the first 0.5 kGy dose."],
  ["Jun – Jul 2022","Research Trainee","MOE Research Group, Politecnico di Bari · Italy","I modelled step-index fibres using the finite element method in COMSOL, studying propagation modes, phase constants and field profiles."],
  ["Feb – Jul 2022","Erasmus+ Exchange","Politecnico di Bari · Italy","My exchange included a research placement in optical fibre modelling during the summer."],
  ["Oct 2019 – Jul 2023","B.Sc. in Photonics","İzmir Institute of Technology · Türkiye","I graduated in one of the first photonics cohorts, making the High Honor List twice and the Honor List twice."]
 ],
 projects: [
  {id:"gaze",title:"Real-time eye tracking",type:"Wearable optics",context:"M.Sc. thesis · UEF · May 2026",image:"eye-tracking.webp",
   overview:"Can a wearable detect when a reader’s gaze leaves a screen? I built the real-time processing and feedback system around a SeeTrue ST-ONE eye tracker.",
   method:"I combined scene-camera frames with gaze samples in Python. YOLOv8 located the screen. Saccade distances and a 200 ms reading fixation threshold helped flag skimming and prolonged stillness. An Arduino delivered feedback over a serial connection.",
   result:"I validated tracking with glassesValidator on three participants. This characterizes the tracker’s performance. A change in gaze alone cannot establish attention loss.",
   specs:["2.32° accuracy","0.95° RMS precision","0.018 mW/cm² peak NIR irradiance"],
   diagram:["Scene + gaze","Screen detection","Arduino feedback"],
   videos:[{"title":"Synthetic reading scanpath · illustrative animation","src":"./assets/videos/gaze.webm","poster":"./assets/media/gaze.png"}]},
  {id:"relay",title:"1:1 relay lens design",type:"Optical design",context:"Optical Design course · UEF",image:"relay-lens.webp",
   overview:"I designed a symmetric relay in OpTaliX to reproduce an inverted image at its original size.",
   method:"I used N-BK7 and N-SF5 glass in a doublet relay and evaluated modulation transfer at 40 line pairs per millimetre across a 0–5° field.",
   result:"The simulated MTF ranged from 0.36 to 0.55 across the field. For a near-eye application, I would next evaluate eye relief and sensitivity to pupil position.",
   specs:["75.0 mm EFL","F/7.5 aperture","−1.000 magnification"],diagram:["Object plane","Doublet relay","Inverted image"],demo:"relay",videos:[]},
  {id:"ring",title:"Slot-waveguide ring resonator",type:"Integrated photonics",context:"Individual lab project · May 2026",image:"ring-resonator.webp",
   overview:"I characterized the spectral response of a silicon ring resonator by measuring both through and drop ports.",
   method:"I aligned single-mode fibres to grating couplers and swept a tunable laser from 1525 to 1575 nm. I extracted free spectral range and linewidth from the recorded spectra.",
   result:"Loaded Q fell to about 4,500 near 1550 nm, consistent with over-coupling, and rose to about 9,400 at the band edges.",
   specs:["1525–1575 nm sweep","~4,500 minimum Q","~9,400 peak Q"],diagram:["Tunable laser","Silicon ring","Spectrum analyzer"],demo:"ring",videos:[]}
 ],
 articles:[
 {title:"What does a fixation tell us?",tags:["Eye tracking","XR"],body:"## Reading a scanpath\nA reader’s gaze tends to pause, jump forward and occasionally return to an earlier word. The pauses are **fixations** and the quick jumps are **saccades**.\n\n![Synthetic reading path](./assets/media/gaze.png)\n\nIn my thesis, I used a 200 ms minimum reading fixation threshold alongside saccade distances. That choice affected how many short pauses reached the feedback logic.\n\n> The illustration uses synthetic samples. A fixation can tell us where an eye pointed. It cannot tell us whether the reader understood the sentence.\n\n## Testing an XR version\nI would start by holding text size constant and comparing alerts with and without head movement. That would help separate tracking errors from changes in reading behaviour."},
 {title:"When a ray stops crossing the interface",tags:["Optics","XR"],body:"## A boundary inside a waveguide\nImagine light travelling through glass toward an air gap. Snell’s law relates the angles on either side of the interface. Both angles are measured from the normal.\n\n$$n₁ sin θ₁ = n₂ sin θ₂$$\n\nWith n₁ = 1.50 and n₂ = 1.00, the transmitted ray reaches 90° at an incident angle of about 41.8°.\n\n$$θc = arcsin(n₂ / n₁)$$\n\nAbove that angle, the ideal interface reflects all the incident power. A waveguide can use repeated total internal reflection to transport light. Couplers are still needed to get the image into and out of the guide.\n\n**Practice** — Compare the transmitted angles at 25° and 40° using the same two indices."},
 {title:"Reading a resonance linewidth",tags:["Photonics"],body:"## From a spectrum to loaded Q\nI measured transmission as a function of wavelength. At each resonance, the linewidth at half maximum gives an estimate of the loaded quality factor.\n\n$$Q ≈ λ₀ / Δλ$$\n\nFor example, a loaded Q of 4,500 at 1550 nm corresponds to a linewidth of roughly **0.34 nm**.\n\nA useful distinction when inspecting spectra\n\n- Free spectral range measures the distance between adjacent resonances.\n- Linewidth describes the width of one resonance.\n- Loaded Q includes the effect of coupling to the bus waveguide."}
 ]
}

// Stable IDs keep ratings and notes attached when a skill moves.
profile.branches = [
 {name:"Life",title:"Everyday skills, communication and languages",nodes:[
 ["turkish", "Turkish", "M16 4A9 9 0 1 0 16 20A8 8 0 0 1 16 4ZM19 9V15M16 12H22", "Native language. I use Turkish for everyday and technical communication.", "Record a two-minute explanation of my eye-tracking thesis in Turkish."],
 ["english", "English", "M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21", "C1 English. IELTS Academic overall score of 7.5.", "Give a five-minute technical interview presentation in English and answer three follow-up questions."],
 ["finnish", "Finnish", "M2 5H22V19H2ZM9 5V19M2 12H22", "A2 Finnish. I am building confidence in everyday conversations and workplace vocabulary.", "Introduce myself and describe a typical day in the optics lab in Finnish."],
 ["japanese", "Japanese", "M2 5H22V19H2ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12", "Basic Japanese. My next goal is to use short phrases in everyday situations.", "Write and say a short introduction with my name, where I live and what I study."],
 ["listen", "Listening", "M5 10C3 0 20 0 19 10C19 14 14 15 14 18C14 23 7 23 7 18M9 10C9 5 16 6 15 10L11 14", "Hear someone’s meaning and check your understanding.", "Summarize a friend’s point of view and ask what you missed."],
 ["languages", "Languages", "M2 5H15M8 2V5M12 5Q11 14 2 18M4 8Q6 13 12 16M13 21L18 10 23 21M15 17H21", "Communicate in Turkish, English, Finnish and Japanese. The levels on each language come from my CV.", "Build a four-language glossary for ten terms from my photonics work."],
 ["speak", "Communication", "M3 4H21V17H11L5 21V17H3ZM7 9H17M7 13H14", "Express a complex idea in words your audience understands.", "Explain a lens to someone outside photonics in under a minute."],
 ["resolve", "Conflict resolution", "M3 6H14V3L21 8 14 13V10H3ZM21 15H10V12L3 17 10 22V19H21", "Separate a disagreement from the person and find common ground.", "Write down both sides of a disagreement and propose a fair next step."],
 ["awareness", "Self-awareness", "M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12", "Notice emotions and habits before acting on them.", "Keep a seven-day log of one habit and what triggers it."],
 ["plan", "Planning", "M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15L11 18 16 13", "Turn a goal into manageable tasks with realistic deadlines.", "Plan a week, then compare your schedule with what actually happened."],
 ["reliable", "Reliability", "M12 2L21 6V12Q21 18 12 22Q3 18 3 12V6ZM8 12L11 15 16 9", "Build trust by following through on commitments.", "Choose a small weekly responsibility and keep it for a month."],
 ["mentor", "Mentoring", "M11 8A4 4 0 1 1 3 8A4 4 0 1 1 11 8M1 21Q7 7 13 21M20 10A3 3 0 1 1 14 10A3 3 0 1 1 20 10M14 17Q19 14 22 21", "Pass on a useful skill with patience and clear feedback.", "Teach someone a practical task and let them repeat it unaided."],
 ["care", "Self-care", "M12 21C9 17 2 13 2 8C2 2 9 1 12 7C15 1 22 2 22 8C22 13 15 17 12 21Z", "Develop repeatable routines for rest, grooming and daily wellbeing.", "Create a morning routine that still works on a busy day."],
 ["cook", "Cooking", "M3 10H21L19 20H5ZM1 10H23M8 7Q5 5 8 2M15 7Q12 5 15 2", "Plan and prepare everyday meals independently.", "Make three meals from a single grocery list and track the cost."],
 ["budget", "Budgeting", "M3 8L18 3V8M3 8H21V21H3ZM21 12H15V17H21", "Understand where your money goes and set spending priorities.", "Build a one-month budget and reconcile it with your actual spending."],
 ["tools", "Hand tools", "M14 4A6 6 0 0 0 8 12L2 18 6 22 12 16A6 6 0 0 0 20 9L16 13 12 9 17 4Z", "Identify common household tools and choose one for a small job.", "Assemble a small piece of furniture using its instructions."],
 ["lead", "Leadership", "M5 22V3M5 4Q10 1 14 4T22 4V14Q18 17 14 14T5 14", "Take responsibility for a group task while making room for other people’s ideas.", "Coordinate a small group outing and ask for feedback afterwards."],
 ["style", "Clothing care", "M8 3Q12 10 16 3L22 7 19 12 17 10V21H7V10L5 12 2 7Z", "Read care labels and make small clothing repairs.", "Sew a loose button back onto a shirt."],
 ["independent", "Independent living", "M2 11L12 3 22 11M5 9V21H19V9M9 21V14H15V21", "Coordinate practical tasks and relationships in daily life.", "Organize a dinner with a budget, a timeline and a shared task list."],
 ["fix", "Home repair", "M3 21V11L12 3 21 11V21ZM8 21V13H16V21M1 12L12 2 23 12", "Diagnose simple mechanical problems around the home.", "Adjust a sticking cabinet door or fix a wobbly chair."],
 ["navigate", "Navigation", "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M16 7L13 14 8 17 11 10Z", "Read a map and plan a route with alternatives.", "Plan a day trip with a backup route and an offline map."]
 ]},
 {name:"Photonics",title:"Optical engineering and measurements",nodes:[
 ["lasers", "Laser physics", "M2 5V19M20 5V19M2 12H23M6 9L10 12 6 15M15 9L19 12 15 15", "Connect optical gain, resonator modes and the emitted spectrum.", "Plot the longitudinal modes of an ideal cavity for three optical path lengths."],
 ["gaussian", "Gaussian beams", "M2 5Q12 15 22 5M2 19Q12 9 22 19M2 12H22M12 4V20", "Describe beam waist, divergence and Rayleigh range.", "Use a notebook to plot beam radius versus distance for three input waists."],
 ["wave", "Wave optics", "M1 12Q6 0 12 12T23 12M1 17Q6 5 12 17T23 17", "Use amplitude and phase to describe interference and coherence.", "Plot the interference of two plane waves and change their relative phase."],
 ["polar", "Polarization", "M3 12H21M12 3V21M18 6C27 15 8 24 6 18C-3 9 16 0 18 6Z", "Describe polarization with Jones vectors, polarizers and wave plates.", "Plot transmission through a rotating analyzer for linear and circular input states."],
 ["coatings", "Thin films", "M2 8L12 3 22 8 12 13ZM2 12L12 17 22 12M2 16L12 21 22 16", "Use interference in thin films to control reflection at a surface.", "Model a quarter-wave coating and plot reflectance across the visible spectrum."],
 ["fibres", "Fibre optics", "M2 4H22V20H2ZM2 8H22M2 16H22M2 12L7 8 15 16 22 9", "Relate refractive-index profiles to numerical aperture and guided modes.", "Plot normalized frequency against wavelength for a step-index fibre and identify its single-mode region."],
 ["simulation", "Simulation", "M3 7L12 2 21 7 12 12ZM3 7V17L12 22 21 17V7M12 12V22", "Model guided modes, boundary conditions and field profiles.", "Compare a step-index fibre’s simulated mode profile with an analytical estimate."],
 ["optics", "Optical physics", "M2 20L12 3 22 20ZM1 13H15L23 10M15 13H23M15 13L23 16", "Apply geometrical and wave optics to light propagation.", "Calculate the critical angle for a glass–air boundary, then explain what happens above it.", "#journal/When%20a%20ray%20stops%20crossing%20the%20interface"],
 ["fourier", "Fourier optics", "M2 18H22M2 15Q5 10 7 15Q12 -7 17 15Q19 10 22 15M12 18V22", "Relate a pupil function to the point spread function and spatial frequency response.", "Simulate circular and rectangular pupils in Python. Compare their diffraction patterns at two wavelengths."],
 ["integrated", "Integrated optics", "M1 4H23M1 20H23M18 12A6 6 0 1 1 6 12A6 6 0 1 1 18 12", "Study confinement, directional coupling and resonance in photonic circuits.", "Compare free spectral range for two simulated ring radii at a fixed group index."],
 ["measurement", "Optical testing", "M2 20H22M5 20V14H9V20M11 20V9H15V20M17 20V4H21V20M2 11L8 5 12 6 16 2", "Align fibres and interpret spectra from optical instruments.", "Extract the loaded Q from a measured resonance and estimate uncertainty.", "#projects/ring"],
 ["design", "Lens design", "M12 2Q3 12 12 22Q21 12 12 2ZM1 6H9L23 12 9 18H1M1 12H23", "Balance focal length, field and image quality in an optical design.", "Reproduce the relay design and compare MTF at two field angles.", "#projects/relay"],
 ["tolerance", "Tolerancing", "M3 4H21V20H3ZM7 12H17M12 7V17M3 8H6M18 16H21", "Estimate how fabrication and alignment errors affect a lens design.", "Perturb element spacing in a relay simulation and plot the distribution of image quality."],
 ["detectors", "Photodetectors", "M3 7H21V20H3ZM7 10L14 14 7 18ZM14 10V18M16 2L12 6M10 2L6 6", "Connect responsivity, noise and bandwidth to the signal a detector can resolve.", "Compare two photodiode data sheets for a specified wavelength and bandwidth."],
 ["analysis", "Data analysis", "M3 3V21H22M6 17L10 9 14 13 21 5M17 5H21V9", "Process measurements and present reproducible results with Python or MATLAB.", "Turn a raw spectral scan into a labelled plot with a fitted linewidth.", "#projects/ring/2"],
 ["uncertainty", "Uncertainty", "M3 4H11M7 4V16M3 16H11M13 9H21M17 9V21M13 21H21M4 10H10M14 15H20", "Separate repeatability from calibration uncertainty in optical measurements.", "Make an uncertainty budget for a wavelength measurement using repeated readings and instrument resolution."],
 ["color", "Colorimetry", "M17 8A5 5 0 1 1 7 8A5 5 0 1 1 17 8M13 16A5 5 0 1 1 3 16A5 5 0 1 1 13 16M21 16A5 5 0 1 1 11 16A5 5 0 1 1 21 16", "Translate a spectrum into color coordinates and compare display primaries.", "Compute CIE xy coordinates for three example spectra and draw the resulting gamut triangle."]
 ]},
 {name:"AR/VR/XR",title:"Near-eye displays and spatial computing",nodes:[
 ["gratings", "AR gratings", "M3 5L8 19M7 5L12 19M11 5L16 19M15 5L20 19M1 12H23", "Explore the wavelength and angle dependence of diffractive couplers.", "Plot first-order output angle versus wavelength for three grating periods and flag non-propagating orders."],
 ["waveguide", "XR waveguides", "M2 5H22V19H2ZM1 15L6 5 12 19 18 5 23 15", "Understand how a display guides light between its input and output couplers.", "Trace a range of input angles and map which rays remain guided."],
 ["display", "Microdisplays", "M3 4H21V20H3ZM9 4V20M15 4V20M3 12H21", "Compare micro-OLED, microLED and LCoS display engines for near-eye systems.", "Build a trade-off table for pixel pitch, luminance, power and required illumination."],
 ["pancake", "Pancake lenses", "M4 3V21M20 3V21M1 6L20 10 4 14 23 18M12 3V21", "Understand how polarization and partial reflection fold a VR optical path.", "Draw the optical path and track polarization after each pass through a wave plate."],
 ["eyebox", "Eyebox mapping", "M3 3H21V21H3ZM7 7H17V17H7ZM12 1V5M12 19V23M1 12H5M19 12H23", "Evaluate image visibility across pupil positions and eye relief.", "Make a heatmap of the visible field for a grid of virtual eye positions."],
 ["near", "Near-eye optics", "M2 12Q7 3 14 12Q7 21 2 12ZM19 3Q13 12 19 21Q25 12 19 3Z", "Connect field of view, angular resolution, eye relief and display size.", "Build a calculator for pixels per degree and horizontal field of view in an ideal magnifier."],
 ["quality", "XR image quality", "M3 3H21V21H3ZM6 6V18M9 6V18M12 6V18M15 6V18M18 6V18", "Compare contrast, uniformity and resolution across a headset field of view.", "Design a through-lens test chart and define repeatable center and edge measurements."],
 ["distortion", "Distortion correction", "M3 3Q12 7 21 3Q17 12 21 21Q12 17 3 21Q7 12 3 3ZM12 5V19M5 12H19", "Map lens distortion and correct it in the displayed image.", "Warp a checkerboard with a radial model, invert it and measure residual pixel error."],
 ["stereo", "Stereo vision", "M2 8H22V16H2ZM10 12A3 3 0 1 1 4 12A3 3 0 1 1 10 12M20 12A3 3 0 1 1 14 12A3 3 0 1 1 20 12", "Understand binocular disparity, depth cues and vergence–accommodation conflict.", "Render a stereo pair and plot image disparity at several virtual depths."],
 ["gaze", "Eye tracking", "M2 12Q12 0 22 12Q12 24 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12M12 2V6M12 18V22", "Validate wearable gaze estimates and build a real-time feedback loop.", "Measure how a change in fixation threshold affects detected reading events.", "#projects/gaze/2"],
 ["foveation", "Foveated rendering", "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M18 12A6 6 0 1 1 6 12A6 6 0 1 1 18 12M13 12H11", "Vary rendering detail with distance from a gaze point.", "Use a synthetic gaze trace to compare frame times for full and reduced peripheral resolution."],
 ["integration", "XR integration", "M2 7Q12 4 22 7V16Q19 21 14 16L12 14 10 16Q5 21 2 16ZM6 11H9M15 11H18M7 5V3H17V5", "Combine near-eye optics, sensing and system-level validation.", "Build a prototype that overlays a calibrated gaze point on a virtual display."],
 ["runtime", "OpenXR", "M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z", "Connect a real-time application to headset views, tracked poses and actions.", "Build a small OpenXR scene in Unity with a selectable object and controller input."],
 ["pose", "Head tracking", "M12 12V2M9 5L12 2 15 5M12 12L3 19M3 14V19H8M12 12L21 19M16 19H21V14", "Work with six-degree-of-freedom poses and coordinate transforms.", "Replay a synthetic pose sequence and visualize the headset axes in world coordinates."],
 ["latency", "Display latency", "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L17 14", "Trace motion-to-photon delay through sensing, rendering and display refresh.", "Plot a frame timing log and highlight frames that exceed the refresh budget."]
 ]},
]
