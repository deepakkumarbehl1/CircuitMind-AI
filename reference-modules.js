 // Original local illustration of the Flying Fish module. Coordinates refer to
 // the drawing's labelled pads, not a verified manufacturing footprint.
 window.CircuitMindReferenceModules=[{
  schema:1,id:'reference:xl6009-flying-fish',type:'module',
  name:'XL6009 Flying Fish boost module',variant:'Flying Fish XL6009E1 illustrated variant',
  manufacturer:null,revision:null,category:'converter',profileKind:'complete-module',
  aliases:['XL6009','XL6009E1','Flying Fish boost converter'],
  asset:'/assets/components/xl6009-ane.svg',thumbnail:'/assets/components/xl6009-ane.svg',
  art:'physical',w:260,h:126,sourceW:260,sourceH:126,widthMM:null,heightMM:null,
  dimensionSource:'illustration-only',internal:[],
  // The manual's annotated photograph shows the four labels at these corners.
  // These coordinates belong to our drawing, not a measured PCB footprint.
  illustrationEvidence:{
   source:'https://www.aneindia.com/wp-content/uploads/2014/10/XL6009-Manual.pdf#page=1',
   sourceSha256:'5e43cd6ccaa8c8126bef087273d13df2557f51cda29c7d40473b8c5cfde60877',
   assetSha256:'bf0e1cca65c18d4664a0bd1dbfc54df0cf3b4df82bdce6ad5e5129f5424d1b72',
   asset:'/assets/components/xl6009-ane.svg',
   scope:'annotated-image-relative-position',
   pins:[['IN+','IN+',10,10],['IN-','IN-',10,116],['OUT+','OUT+',251,10],['OUT-','OUT-',251,116]]
  },
  pads:[
   {id:'IN+',label:'IN+',number:'IN+',x:10,y:10,kind:'power'},
   {id:'IN-',label:'IN-',number:'IN-',x:10,y:116,kind:'ground'},
   {id:'OUT+',label:'OUT+',number:'OUT+',x:251,y:10,kind:'power'},
   {id:'OUT-',label:'OUT-',number:'OUT-',x:251,y:116,kind:'ground'}
  ],
  props:[],source:'https://www.aneindia.com/wp-content/uploads/2014/10/XL6009-Manual.pdf',
  sourceName:'ANE XL6009 manual reference',license:'Local illustrative artwork; verify physical revision before wiring',
  assetStatus:'illustrated-provisional',artworkIssue:'Illustrated pad locations are provisional. Verify the actual board and its documentation before wiring.'
 }]

// Exact imported identities whose source describes an assembled module.
// Classification does not certify the board revision or its electrical ratings.
window.CircuitMindModuleClassifications={
 'adafruit_b1b54e5f6895d87deb7c46483fddee77_7':'https://learn.adafruit.com/adafruit-drv8833-dc-stepper-motor-driver-breakout-board/pinouts',
 'hc-sr0489a24442a28f4051a3a8757dd4825d87':'https://www.sparkfun.com/ultrasonic-distance-sensor-hc-sr04.html',
 'HC-SR04 ultrasonic distance sensor_833917b6a1ab6dc57ad08a1d6458c0_3':'https://www.sparkfun.com/ultrasonic-distance-sensor-hc-sr04.html',
 '13959_HC-SR04_TopView_9267501b49355ea243ab03c892e650bf_3':'https://www.sparkfun.com/ultrasonic-distance-sensor-hc-sr04.html'
}
 // Visual review of the available source drawings favors this top view.
 window.CircuitMindPreferredModuleArtwork={
  'hc-sr0489a24442a28f4051a3a8757dd4825d87':true
 }
