// Owner-approved service content. Prices resolve from the shared calculator catalogue.
export const SERVICE_PAGES = [
 {
  slug:'furniture-assembly', category:'furniture', name:'Furniture Assembly',
  title:'Flat-Pack Furniture Assembly in County Mayo | Home Tech',
  description:'Get a quote for IKEA, JYSK or Wayfair furniture assembly in Mayo. Check labour prices for beds, wardrobes and drawers, then send your product link and town.',
  h1:'Flat-Pack Furniture Assembly in County Mayo',
  intro:'Have a wardrobe, bed or chest of drawers ready to assemble? Send the product link or a photo, the number of items and your town. We’ll use those details to estimate the labour and confirm any travel or wall-fixing requirements before booking. Home Tech Solutions & Services assembles furniture from IKEA, JYSK, Wayfair and other flat-pack suppliers across County Mayo.',
  quickTitle:'Send the furniture details',
  checklist:['Product links or model names and quantities','Your location and whether the furniture is already on site','Any wall-fixing, fitting or access requirements'],
  hero:{project:'westport-furniture-assembly',image:0},
  sections:[
   {title:'Furniture we assemble',text:'Choose the items you need help with, rather than guessing how many hours the work might take.',items:['Wardrobes, chests of drawers and storage furniture','Beds, desks, console tables and coffee tables','Dining tables and chairs','Freestanding shelving and flat-pack storage units']},
   {title:'What the assembly covers',text:'The agreed assembly work covers putting the item together, aligning its components and checking its stability and function. Tell us where the finished furniture is to go so positioning can be included in the agreed scope.',items:['Assembly-only prices are starting labour prices','Wall fixing and assembly plus installation require a custom quote','Large or complex furniture is assessed individually','Changes to existing furniture are quoted separately; we do not manufacture complete custom furniture']},
   {title:'Before your appointment',text:'Have the boxes, instructions and supplied fittings ready, and allow a clear working area near the intended position. Let us know about stairs, restricted access, missing parts or packaging that needs moving before the visit. Wall fixing depends on the furniture, wall and suitable fixings; it is agreed separately.'}
  ],
  pricingIntro:'Starting labour prices for assembly only. Furniture, extra fixings, installation and travel are not automatically included.',
  prices:[{id:'furniture-small'},{id:'furniture-desk'},{id:'furniture-drawers'},{id:'furniture-bed'},{id:'furniture-wardrobe'},{id:'furniture-complex'}],
  quotePreparation:'Send product links, quantities and your location. Mention whether you need assembly only or wall fixing and installation as well.',
  projects:[
   {id:'sideboard-assembly-swinford',image:0,showTestimonial:true,text:'One white sideboard with three drawers and two doors assembled in the Swinford area.'},
   {id:'westport-furniture-assembly',image:0,text:'Fourteen JYSK furniture items assembled and positioned across two residential properties in Westport for long-term rental. The work included wardrobes, dining tables and chairs, TV units and coffee tables, with additional adjustments to an existing wardrobe.'},
   {id:'wayfair-console-table',image:0,text:'A customer-supplied 160 cm wooden console table assembled, checked and positioned in a hallway in County Mayo.'}
  ],
  faqs:[
   ['Can you assemble IKEA, JYSK and Wayfair furniture?','Yes. Our current services cover IKEA and JYSK furniture, and our portfolio includes a completed Wayfair console table. Send the product link or model details so the scope can be confirmed.'],
   ['Is wall fixing included in the assembly price?','No. The listed furniture prices are for assembly only. Installation-only and assembly-plus-installation work require a custom quote, including confirmation of suitable walls and fixings.'],
   ['Can I book several items together?','Yes. Add each item and quantity to the existing estimator. The multi-service discount applies only to qualifying fixed-price labour; hourly work, packages, minor add-ons, custom work, materials and travel are excluded.'],
   ['What if parts or instructions are missing?','Let us know before the visit and include the product details. Missing or damaged components can affect whether the item can be assembled, so the work and any additional visit must be agreed.'],
   ['Do you make bespoke furniture?','No. We assemble supplied furniture. Adjustments or custom fitting to existing furniture are assessed separately; complete custom furniture manufacturing is not offered.']
  ],
  phrases:['furniture assembly Mayo','flat-pack assembly Westport','IKEA furniture assembly Mayo','JYSK assembly County Mayo']
 },
 {
  slug:'handyman',category:'handyman',name:'Handyman Services',
  title:'Handyman Services in Mayo | Home Tech Solutions & Services',
  description:'Practical handyman help in County Mayo for shelving, curtain poles, fittings and minor repairs. Clear hourly and day rates, materials and travel explained.',
  h1:'Handyman services in County Mayo',
  intro:'A few unfinished household jobs can be easier to organise together. We provide practical help with small installations, fittings, furniture adjustments and minor repairs, with the work and price agreed around your actual list.',
  quickTitle:'One visit, a clear job list',
  checklist:['List each task, with photos where useful','Tell us the wall or surface and any access restrictions','Say which fittings and materials you already have'],
  sections:[
   {title:'Practical help around your home',text:'Our handyman service covers the household tasks within our published service catalogue. Each job is checked for suitability before it is booked.',items:['Shelves, curtain rails and poles, mirrors and small fittings, subject to the wall and fixings','Minor household repairs and maintenance tasks','Adjustments or custom fitting to existing furniture','Several suitable small jobs combined into an agreed visit']},
   {title:'Choose the right way to price the work',text:'Straightforward listed jobs may use fixed starting prices. For an agreed list of tasks, hourly work or an explicitly booked half-day or full-day package may be suitable. Packages are not automatically applied to fixed-price work, and the same task should not be charged twice.',items:['General handyman work is charged by the hour, subject to the visit minimum','Half-day and full-day packages cover the agreed time and scope','Additional general handyman hours have their own hourly rate','Materials, fittings and travel are considered separately']},
   {title:'Work outside this service',text:'This is not a general building, electrical or plumbing contracting service. Gas connections and restricted electrical work are excluded. We do not offer painting, outdoor maintenance and cleaning, CCTV or video doorbells. Specialist or regulated work outside our scope must be handled by an appropriate trade.'}
  ],
  pricingIntro:'Hourly work and day packages are alternatives, not extra charges on top of the same fixed-price job. A minimum labour charge applies to every separate visit.',
  prices:[{id:'handyman-hour'},{id:'handyman-half'},{id:'handyman-full'},{id:'shelving-fitting'},{id:'property-minor'},{id:'furniture-modify'}],
  quotePreparation:'Send your complete task list, photos, location and materials information. We can then agree which jobs fit the visit and whether fixed prices or a time package are appropriate.',
  projects:[{id:'westport-furniture-assembly',image:8,text:'The Westport project combined assembly of 14 JYSK furniture items across two homes with adjustments to an existing wardrobe. This photograph shows a newly assembled wardrobe from that project.'}],
  faqs:[
   ['Can several small jobs be done during one visit?','Yes, where the tasks and access are suitable. Send the full list first so we can agree the scope, time and materials. Travel is charged once per visit, not once per task.'],
   ['Is one hour of handyman work charged at the hourly rate only?','There is a minimum labour charge of €50 per separate visit. The general handyman rate is €45 per hour, so a one-hour visit is subject to that minimum, plus any applicable travel or materials.'],
   ['Will you supply shelves, brackets and fixings?','Tell us what you already have. If materials or fittings are needed, their suitability and cost must be confirmed separately. Unconfirmed material prices are not included in the estimator.'],
   ['Do day packages receive the multi-service discount?','No. Hourly services and half-day or full-day packages are excluded. Qualifying fixed-price main service units can receive the existing labour discount; minor add-ons do not increase the qualifying count.'],
   ['Can you take on electrical, gas or general plumbing work?','This page does not offer a general electrical, gas or plumbing service. Gas connections and restricted electrical work are excluded, and any task outside our published scope needs an appropriate trade.']
  ],
  phrases:['handyman Mayo','handyman Castlebar','handyman Ballina','shelving installation Mayo']
 },
 {
  slug:'tv-mounting',category:'tv-mounting',name:'TV Mounting',
  title:'TV Wall Mounting in Mayo | Home Tech Solutions & Services',
  description:'TV wall mounting across County Mayo. Check prices by TV size, bracket requirements and cable options, then request a quote for your wall and equipment.',
  h1:'TV wall mounting in County Mayo',
  intro:'Plan a TV installation around your television, wall and viewing position. We provide TV wall mounting and bracket fitting across County Mayo, with the proposed wall, fixings and equipment checked before the work is confirmed.',
  quickTitle:'A useful TV mounting enquiry',
  checklist:['TV make, model and screen size','A photo of the wall and your preferred position','Bracket details and the cable finish you want'],
  sections:[
   {title:'Mounting and setup options',text:'Tell us how you want the television to sit in the room and which devices need connecting.',items:['TV wall mounting and bracket fitting','Level positioning, subject to the agreed wall and fixing method','Basic device connection and setup','Optional cable management or trunking, quoted within the agreed installation']},
   {title:'Wall type and bracket suitability matter',text:'The right approach depends on the wall construction, TV model, mounting pattern and bracket. Tell us if the wall is plasterboard, masonry or another construction, if you know. We cannot assume that every wall or bracket is suitable, and we do not promise universal compatibility.',items:['You may supply a suitable bracket, subject to checking','If we supply a bracket, its material cost is quoted separately','Existing sockets and cable routes affect the available finish','Restricted electrical work is not included']},
   {title:'Standard or all-inclusive installation',text:'Choose a standard installation for the listed starting labour price, or request a custom quote for an all-inclusive installation. The all-inclusive option is priced as one agreed bundle; standard labour and cable add-ons are not charged again on top of the same bundle. Concealed cable routing is not assumed.'}
  ],
  pricingIntro:'Standard starting labour prices depend on TV size. Bracket costs, special wall requirements and all-inclusive work require confirmation.',
  prices:[{id:'tv-mount',options:{size:'small'},label:'Standard mounting — up to 55 inches'},{id:'tv-mount',options:{size:'medium'},label:'Standard mounting — 56–65 inches'},{id:'tv-mount',options:{size:'large'},label:'Standard mounting — 66–75 inches'},{id:'tv-mount',options:{size:'oversize'},label:'TV over 75 inches'},{id:'tv-mount',options:{installation:'inclusive'},label:'All-inclusive installation'},{id:'tv-mount',addon:'cables',value:'yes',label:'Cable management / trunking add-on'}],
  quotePreparation:'Include the TV model and size, a wall photo, bracket details, the intended height and any devices or cable-management requirements.',
  projects:[{id:'tv-wall-mounting-elphin',image:0,text:'A 50-inch NordMende TV wall-mounted in Elphin, County Roscommon, with the existing shelf moved to the adjoining wall.'}],
  faqs:[
   ['Do I need to buy a bracket first?','You can supply a suitable bracket or ask us to supply one. Send the TV and bracket details before booking; bracket suitability must be checked, and a supplied bracket is priced separately from labour.'],
   ['Can a TV be mounted on plasterboard?','It depends on the construction, fixing points, TV and bracket. Send photos and any information about the wall. Suitability and the fixing method must be confirmed before the work is agreed.'],
   ['Are cables hidden inside the wall?','Not automatically. The approved add-on is cable management or trunking. Any different cable route or finish needs a confirmed scope; restricted electrical work is excluded.'],
   ['What changes the quoted price?','TV size, wall construction, bracket requirements, cable work and the chosen installation package can affect the quote. TVs over 75 inches and all-inclusive installations require a custom quote.'],
   ['Can I request mounting for more than one TV?','Yes. Add the quantity in the TV mounting category and provide the size, wall and bracket information for each installation. Tell us if the TVs need different options so the work can be confirmed correctly.']
  ],
  phrases:['TV wall mounting Mayo','TV mounting Castlebar','TV installation Ballina','TV wall bracket fitting Mayo']
 },
 {
  slug:'wifi-home-networking',category:'wifi',name:'Wi-Fi & Home Networking',
  title:'Wi-Fi & Home Networking in Mayo | Home Tech Solutions & Services',
  description:'Help with Wi-Fi, routers, mesh systems, connected devices and network printers in County Mayo. Clear setup prices and troubleshooting options.',
  h1:'Wi-Fi and home networking in County Mayo',
  intro:'If the Wi-Fi works in one room but not another, or your printer will not stay connected, the problem may be inside the home network. We help with router and mesh setup, device connections and Wi-Fi troubleshooting across County Mayo.',
  quickTitle:'Tell us where it goes wrong',
  checklist:['Router, mesh or extender make and model','Which rooms or devices have the problem','Whether wired connections or the provider connection also fail'],
  sections:[
   {title:'Home network help',text:'Choose help with a specific setup task or ask us to assess a wider home-network problem.',items:['Wi-Fi setup and optimisation','Router and mesh Wi-Fi setup','Printer and connected-device setup','Wi-Fi troubleshooting, with wider network work quoted separately','Existing extender setup requests assessed within the home-network scope']},
   {title:'Wi-Fi is not the same as the broadband connection',text:'Wi-Fi connects devices within your home; the internet service provider supplies the connection to the property. A weak signal, device setting or router issue may be local, while an outage or line fault may need the provider. Tell us what works and what does not so we can agree a sensible starting point. We cannot guarantee a particular speed or coverage in every room.'},
   {title:'Equipment and work agreed separately',text:'Let us know whether you already have a router, mesh system, extender or printer. New hardware is not included in the starting labour prices. Wider home-network setups require a custom quote rather than an assumed flat price. We do not promise that an existing extender will solve a coverage problem.'}
  ],
  pricingIntro:'Setup prices cover the agreed labour task. Equipment, wider network work, materials and travel may be additional.',
  prices:[{id:'wifi-setup'},{id:'wifi-mesh'},{id:'wifi-printer',note:'A visit for this service alone is subject to the €50 minimum labour charge.'},{id:'wifi-troubleshoot'},{id:'wifi-network'}],
  quotePreparation:'Tell us your provider, equipment models, the affected rooms or devices and the symptoms. Mention equipment you already own and your location.',
  projects:[],
  faqs:[
   ['Can you improve my internet provider’s connection?','We can help identify local Wi-Fi or device issues, but a provider outage or line fault may need the internet provider. We do not guarantee a broadband speed or promise to repair the provider’s network.'],
   ['Should I buy a mesh system or extender before booking?','Tell us what equipment you have and where the signal fails first. The setup and equipment requirements can then be discussed. New equipment is quoted separately; no particular product or coverage result is assumed.'],
   ['Can you connect a printer to the network?','Yes, printer and device setup is in the approved catalogue. The starting labour price is €40, subject to the €50 minimum labour charge per visit and any applicable travel.'],
   ['Is troubleshooting a fixed-price service?','Wi-Fi troubleshooting is €50 per hour. Setup tasks have their own starting prices, and a wider home-network installation needs a custom quote. Hourly troubleshooting is excluded from automatic multi-service discounts.'],
   ['Will every room have the same speed afterwards?','No particular speed or whole-home coverage is guaranteed. Building layout, wall construction, equipment, devices and the provider connection affect the result.']
  ],
  phrases:['Wi-Fi setup Mayo','home network help Mayo','mesh Wi-Fi setup Castlebar','Wi-Fi troubleshooting Ballina']
 },
 {
  slug:'computer-laptop-repair',category:'computer',name:'Computer & Laptop Repair',
  title:'Computer & Laptop Repair in Mayo | Home Tech Solutions & Services',
  description:'Computer and laptop troubleshooting, malware removal, servicing and SSD, HDD or RAM upgrades in County Mayo. Clear estimates, parts and backup advice.',
  h1:'Computer and laptop repair in County Mayo',
  intro:'A slow, unreliable or faulty computer needs a clear assessment before you spend money on parts. We provide computer and laptop troubleshooting, software support, servicing and suitable hardware upgrades across County Mayo.',
  quickTitle:'Start with the symptoms',
  checklist:['Computer make, model and what is going wrong','Any error messages and when the problem started','Your backup situation and the upgrade you are considering'],
  sections:[
   {title:'Troubleshooting, servicing and upgrades',text:'The right work depends on the fault and device. Tell us the symptoms rather than assuming that a replacement part is needed.',items:['PC fault finding and diagnostic assessment','Software troubleshooting, performance optimisation and malware removal','SSD or HDD replacement, with cloning or data transfer assessed separately','RAM replacement or upgrades, subject to model compatibility','Laptop servicing, with replacement parts quoted separately','Windows installation where agreed, with software licensing confirmed']},
   {title:'Know the cost before the repair is agreed',text:'PC troubleshooting has an approved starting price. Advanced software troubleshooting and malware removal use the listed hourly rates. Customer drop-off diagnostics cost €40 standalone and the separate diagnostic fee is waived if you proceed with the repair. Standalone on-site diagnostics have a €50 minimum labour charge plus travel. RAM replacement starts from €40 labour, with replacement memory charged separately where applicable. Drives, cloning, data transfer and other replacement parts require confirmation.'},
   {title:'Back up important files first',text:'Make a current backup of important files before repair or upgrade work if the device allows it. Tell us if it will not start or if the only copy of important data is on it. Data preservation, cloning or recovery cannot be guaranteed. Work involving files or a failing drive must be discussed before it is agreed.',items:['Drive compatibility, capacity and software licences affect the quote','RAM upgrades depend on the device’s supported memory and whether it is replaceable','Standard thermal paste is included in the eventual laptop-servicing quotation and is not charged a second time','Any additional work is discussed before it is agreed']}
  ],
  pricingIntro:'Customer drop-off diagnostics cost €40 standalone, waived if you proceed with the repair. Standalone on-site diagnostics have a €50 minimum labour charge plus travel. RAM replacement starts from €40 labour, with replacement memory separate; a standalone on-site RAM visit has the €50 labour minimum plus travel.',
  pricingNote:'The €50 minimum applies once to the overall on-site visit, not in addition to the €40 labour rate. Customer drop-off diagnostics have no travel charge and are estimated separately from on-site services. A diagnostic waiver is conditional on a confirmed repair; it is not deducted just because another service is selected. Travel and replacement parts are never automatically waived. Diagnostics and repair covering the same work are not charged twice.',
  prices:[{id:'pc-diagnostics',label:'Computer diagnostics — customer drop-off',options:{location:'dropoff'},note:'€40 standalone; waived if you proceed with the repair. Arrange drop-off in advance.'},{id:'pc-diagnostics',label:'Computer diagnostics — on-site',options:{location:'onsite'},visitMinimum:true,note:'€50 minimum labour for the overall visit, plus travel; not €40 plus €50.'},{id:'pc-ram',note:'Replacement memory separate where applicable; standalone on-site minimum €50 plus travel.'},{id:'pc-troubleshoot'},{id:'pc-malware'},{id:'pc-software'},{id:'pc-disk'},{id:'pc-service'}],
  quotePreparation:'Send the device model, symptoms and backup situation. Choose customer drop-off or on-site diagnostics in the estimator. Drop-off diagnostics cost €40 standalone, waived if you proceed with the repair. On-site diagnostics and standalone on-site RAM visits have a €50 minimum labour charge plus travel. RAM labour starts from €40, with replacement memory separate where applicable.',
  projects:[],
  faqs:[
   ['Is there a diagnostic charge, and is it waived if I proceed?','Customer drop-off diagnostics cost €40 standalone, waived if you proceed with the repair. Standalone on-site diagnostics have a €50 minimum labour charge plus travel. The estimator does not deduct a waiver before the repair is confirmed, and travel or replacement parts are not automatically waived. For diagnostics and repair covering the same work, the confirmed quote avoids charging twice.'],
   ['Can you upgrade RAM or replace an SSD or hard drive?','We offer RAM replacement and SSD or HDD work where the device is suitable. Send the exact model so compatibility and the scope can be checked. Parts, cloning, data transfer and Windows installation require confirmation; they are not automatically included.'],
   ['Will my files be safe?','Back up important files before work begins where possible, and tell us about anything that is not backed up. Data preservation or recovery cannot be guaranteed. Any file-transfer or recovery work needs an agreed scope.'],
   ['Is malware removal a fixed fee?','Virus and malware removal is €50 per hour with a €50 minimum. Advanced software troubleshooting is also €50 per hour. Hourly work is not included in the automatic multi-service discount.'],
   ['Is thermal paste charged separately during laptop servicing?','Standard thermal paste is included in the eventual laptop-servicing quotation. The servicing price and any replacement parts still require confirmation; the included paste is not added a second time.']
  ],
  phrases:['computer repair Mayo','laptop repair Castlebar','computer troubleshooting Ballina','RAM upgrade Mayo','laptop SSD upgrade Mayo']
 }
];

export const COMMON = {
 pricingNote:'All prices are indicative starting labour prices, subject to confirmation of the work. A minimum on-site labour charge of €50 applies to each separate visit, after eligible discounts. Materials, equipment and unconfirmed custom work are not included unless expressly agreed.',
 materials:'You can supply the required materials, ask us to supply them, or tell us you are unsure. Choose the answer for each service in the estimator. Unknown material costs are not guessed or discounted; any included consumables are not charged again.',
 discount:'For qualifying fixed-price main service units, including quantities, the labour discount is 0% for 1–5 units, 5% for 6–10 and 10% for 11 or more. Minor add-ons do not increase the qualifying count. Materials, travel, hourly work, day packages and Custom Quote items are excluded. The visit minimum still applies after the discount.',
 area:'We serve County Mayo, including Castlebar, Ballina, Westport and Foxford. Tell us your town or Eircode so access and travel can be confirmed. Travel is charged once per visit, not once per service. Other areas require a custom travel quote.',
 process:[['Tell us what you need','Use the service estimator, WhatsApp or phone. Include your location, quantities and relevant photos or model details.'],['Review the scope and estimate','We confirm the work, materials, travel and any options or custom-quote items before a booking is agreed.'],['Agree a suitable appointment','Sending a request is not a confirmed quotation or booking. Availability and the visit details are confirmed with you.']],
 finalTitle:'Ready to discuss the job?',
 finalText:'Tell us what you need and where you are in County Mayo. We will confirm the details before a booking is agreed.'
};
