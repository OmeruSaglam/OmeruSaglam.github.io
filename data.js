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
 {title:"When a ray stops crossing the interface",tags:["Optics","XR"],body:"## A boundary inside a waveguide\nImagine light travelling through glass toward an air gap. Snell’s law relates the angles on either side of the interface. Both angles are measured from the normal.\n\n$$n₁ sin θ₁ = n₂ sin θ₂$$\n\nWith n₁ = 1.50 and n₂ = 1.00, the transmitted ray reaches 90° at an incident angle of about 41.8°.\n\n$$θc = arcsin(n₂ / n₁)$$\n\nAbove that angle, the ideal interface reflects all the incident power. A waveguide can use repeated total internal reflection to transport light. Couplers are still needed to get the image into and out of the guide.\n\n[Try changing the incident angle](#lab)"},
 {title:"Reading a resonance linewidth",tags:["Photonics"],body:"## From a spectrum to loaded Q\nI measured transmission as a function of wavelength. At each resonance, the linewidth at half maximum gives an estimate of the loaded quality factor.\n\n$$Q ≈ λ₀ / Δλ$$\n\nFor example, a loaded Q of 4,500 at 1550 nm corresponds to a linewidth of roughly **0.34 nm**.\n\nA useful distinction when inspecting spectra\n\n- Free spectral range measures the distance between adjacent resonances.\n- Linewidth describes the width of one resonance.\n- Loaded Q includes the effect of coupling to the bus waveguide."}
 ]
}
