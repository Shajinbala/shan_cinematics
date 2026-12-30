/*
 * Shan Cinematics — site content.
 * Everything a visitor reads or watches is set here, so you can update the
 * site without touching the layout code.
 *
 * Videos: put files in assets/videos/. A video is either a path string or a
 * list of { src, type } sources (the browser plays the first one it supports).
 * Leave it empty ("") to show a placeholder panel.
 */
window.SITE = {
  brand: "Shan Cinematics",

  // Contact
  whatsapp: "918248294650", // country code + number, digits only
  instagram: "shan_cinematics",
  email: "shan.cinematics@gmail.com",
  currency: "₹",

  // All videos are the original uploads (H.264, 1080p), only re-saved so they start streaming immediately.
  // Hero showreel: projects stack in order and grow in as you scroll.
  // `fields` are the four labels in the strip at the bottom; each project fills the same four.
  hero: {
    tagline: "Not just captured. Cinematically experienced.",
    fields: ["Vehicle", "Type", "Format", "Category"],
    projects: [
      { title: "Thar Roxx", values: ["Mahindra Thar Roxx", "Landscape cinematic", "16:9", "Automotive"], src: "assets/videos/reels/thar-roxx-landscape-reel.mp4", poster: "assets/images/hero-desktop-poster.jpg", landscape: true },
      { title: "Enduro R", values: ["KTM Enduro R", "Cinematic reel", "9:16", "Motorcycle"], src: "assets/videos/reels/enduro-r-cinematic.mp4", poster: "assets/images/hero-poster.jpg" },
      { title: "Himalayan 450", values: ["Royal Enfield Himalayan", "Landscape reel", "16:9", "Motorcycle"], src: "assets/videos/reels/himalayan-landscape-reel.mp4", poster: "assets/images/reels/himalayan-landscape-reel.jpg", landscape: true },
      { title: "Duke 250", values: ["KTM Duke 250", "Rolling cinematic", "9:16", "Motorcycle"], src: "assets/videos/reels/duke-250-rolling.mp4", poster: "assets/images/reels/duke-250-rolling.jpg" },
      { title: "Yamaha RX", values: ["Yamaha RX100", "Reveal film", "9:16", "Classic motorcycle"], src: "assets/videos/reels/yamaha-rx-reveal.mp4", poster: "assets/images/reels/yamaha-rx-reveal.jpg" },
    ],
  },

  // "Past works" reel carousel. `landscape: true` opens the player in 16:9.
  reels: [
    { title: "Enduro R Cinematic", src: "assets/videos/reels/enduro-r-cinematic.mp4", poster: "assets/images/reels/enduro-r-cinematic.jpg" },
    { title: "Duke 250 Rolling", src: "assets/videos/reels/duke-250-rolling.mp4", poster: "assets/images/reels/duke-250-rolling.jpg" },
    { title: "Yamaha RX Reveal", src: "assets/videos/reels/yamaha-rx-reveal.mp4", poster: "assets/images/reels/yamaha-rx-reveal.jpg" },
    { title: "Thar Roxx Landscape Reel", src: "assets/videos/reels/thar-roxx-landscape-reel.mp4", poster: "assets/images/reels/thar-roxx-landscape-reel.jpg", landscape: true },
    { title: "Duke 390 Still Cinematic", src: "assets/videos/reels/duke-390-still-cinematic.mp4", poster: "assets/images/reels/duke-390-still-cinematic.jpg" },
    { title: "Himalayan Landscape Reel", src: "assets/videos/reels/himalayan-landscape-reel.mp4", poster: "assets/images/reels/himalayan-landscape-reel.jpg", landscape: true },
    { title: "Crysta Still Cinematic", src: "assets/videos/reels/crysta-still-cinematic.mp4", poster: "assets/images/reels/crysta-still-cinematic.jpg" },
    { title: "Face Included Reel", src: "assets/videos/reels/face-included-reel.mp4", poster: "assets/images/reels/face-included-reel.jpg" },
    { title: "Gym Speed Ramp", src: "assets/videos/reels/gym-speed-ramp.mp4", poster: "assets/images/reels/gym-speed-ramp.jpg" },
    { title: "Storytelling Reel", src: "assets/videos/reels/storytelling-reel.mp4", poster: "assets/images/reels/storytelling-reel.jpg", landscape: true },
  ],

  // Services browser + pricing. `low`/`high` are prices per video; `src` is the sample clip.
  services: [
    { name: "Still Cinematic Reels", description: "Your vehicle parked and filmed slowly: the lines, the paint, the light on every surface.", low: 1500, high: 1500, src: "assets/videos/reels/duke-390-still-cinematic.mp4", poster: "assets/images/reels/duke-390-still-cinematic.jpg" },
    { name: "Storytelling Videos", description: "A short film with a beginning, middle and end, built around you, your ride or your day.", low: 2000, high: 5000, src: "assets/videos/reels/storytelling-reel.mp4", poster: "assets/images/reels/storytelling-reel.jpg", landscape: true },
    { name: "Speed Ramp Videos", description: "Fast-slow edits timed to the beat, with ramps and transitions that hit hard.", low: 2500, high: 2500, src: "assets/videos/reels/gym-speed-ramp.mp4", poster: "assets/images/reels/gym-speed-ramp.jpg" },
    { name: "Automotive Delivery & Reveal Videos", description: "The handover, the unveiling and the first ride, filmed to make an entrance.", low: 5000, high: 5000, src: "assets/videos/reels/yamaha-rx-reveal.mp4", poster: "assets/images/reels/yamaha-rx-reveal.jpg" },
    { name: "Face-Included Videos", description: "Short content with you on camera beside your vehicle, directed and edited.", low: 2000, high: 2000, src: "assets/videos/reels/face-included-reel.mp4", poster: "assets/images/reels/face-included-reel.jpg" },
    { name: "Landscape Cinematic Reels", description: "Widescreen 16:9 reels for YouTube, websites and big screens.", low: 1500, high: 2000, src: "assets/videos/reels/thar-roxx-landscape-reel.mp4", poster: "assets/images/reels/thar-roxx-landscape-reel.jpg", landscape: true },
    { name: "Event Videos", description: "Meets, launches and celebrations captured as they happen.", low: 5000, high: 5000, src: "", poster: "" },
    { name: "Rolling Cinematic", description: "Moving shots on the road, filmed alongside your vehicle in motion.", low: 2500, high: 2500, src: "assets/videos/reels/duke-250-rolling.mp4", poster: "assets/images/reels/duke-250-rolling.jpg" },
  ],
  pricingNote: "Travel is charged separately, based on where we shoot.",

  about: {
    text: "At SHAN CINEMATICS, we create cinematic visuals through motion, light and perspective. Specializing in automotive films, lifestyle videography and brand storytelling, we turn everyday moments into impactful visuals.",
    tagline: "Not just captured. Cinematically experienced.",
    // The face behind the brand. Add a photo path (e.g. "assets/images/shajin.jpg") to replace the monogram.
    founder: {
      name: "Shajin",
      role: "Founder · Cinematographer & Editor",
      location: "Based in Pudukkottai · Shooting across Tamil Nadu",
      photo: "",
    },
    // "Video Project 1.mp4" (H.264, original quality). The file is 16:9 with a 9:16 picture in
    // the middle; the About panel is 9:16, so the black side bars fall outside the frame.
    video: "assets/videos/about.mp4",
    poster: "assets/images/about-poster.jpg",
  },

  // Booking calendar: time slots offered per day, and weekdays closed (0 = Sunday).
  booking: {
    slots: ["Sunrise · 6–9 AM", "Morning · 9 AM–12 PM", "Afternoon · 12–4 PM", "Golden hour · 4–7 PM"],
    closedWeekdays: [],
    monthsAhead: 6,
  },

  terms: [
    "A booking is confirmed only after the studio replies and the advance is paid.",
    "Prices are per finished video. Travel outside the city is charged separately.",
    "Two rounds of edit revisions are included; more are charged by the hour.",
    "Reschedules need 48 hours' notice. Weather-related reschedules are free.",
    "Shan Cinematics may share finished work on its portfolio and social media unless agreed otherwise.",
  ],
};
