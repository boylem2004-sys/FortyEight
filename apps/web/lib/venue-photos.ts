import type { Suggestion } from "@fortyeight/core";

type VenuePhoto = {
  slug: string;
  names: string[];
  url: string;
  source: string;
};

// Venue-specific editorial references for the preview. Keep the originating page
// with each image and verify usage rights before publishing to production.
const photos: VenuePhoto[] = [
  {
    slug: "wissahickon",
    names: ["Hike Forbidden Drive in the Wissahickon", "Wissahickon Valley Park"],
    url: "https://circuittrails.org/wp-content/uploads/Wissahickon-Valley-Park-Trail-Anya-Saretzky.jpg",
    source: "https://circuittrails.org/find-trails/wissahickon-valley-park-trail-forbidden-drive/",
  },
  {
    slug: "schuylkill-river-trail",
    names: ["Walk or bike the Schuylkill River Trail", "Schuylkill River Trail"],
    url: "https://media.timeout.com/images/103896978/image.jpg",
    source: "https://www.timeout.com/philadelphia/attractions/must-see-philadelphia-attractions",
  },
  {
    slug: "valley-forge",
    names: ["Valley Forge National Historical Park"],
    url: "https://d36tnp772eyphs.cloudfront.net/blogs/1/2019/10/A-misty-morning-at-Valley-Forge-National-Historic-Park-located-in-Valley-Forge-Pennsylvania-1.jpg",
    source:
      "https://matadornetwork.com/destinations/north-america/united-states/philadelphia-united-states/essential-philadelphia-day-three/",
  },
  {
    slug: "john-heinz",
    names: [
      "John Heinz National Wildlife Refuge",
      "John Heinz National Wildlife Refuge at Tinicum",
    ],
    url: "https://www.fws.gov/sites/default/files/styles/max_1300x1300/public/images/2014-11/25086.jpg?itok=zFBuJj5X",
    source: "https://www.fws.gov/media/john-heinz-national-wildlife-refuge-city-skyline-background",
  },
  {
    slug: "morris-arboretum",
    names: ["Morris Arboretum and Gardens", "Morris Arboretum"],
    url: "https://www.morrisarboretum.org/sites/default/files/2025-09/Oct%202024%20-%20couple%20walking.jpg",
    source: "https://www.morrisarboretum.org/see-do/events/fall-first-friday-adults",
  },
  {
    slug: "bartrams-garden",
    names: ["Bartram's Garden"],
    url: "https://www.penn.museum/sites/expedition/files/2022/02/disc02.jpg",
    source: "https://www.penn.museum/sites/expedition/a-botanical-discovery-at-bartrams-garden/",
  },
  {
    slug: "ridley-creek",
    names: ["Hike Ridley Creek State Park", "Ridley Creek State Park"],
    url: "https://images.squarespace-cdn.com/content/v1/65a05d19501bef7322663f0b/1708562069197-UIISSK4EXEOYEQWXRJ6F/Ridley%2BCreek%2BImage%2B7.jpg",
    source: "https://www.outdoormiddletown.org/ridley-creek-state-park",
  },
  {
    slug: "art-museum",
    names: ["Philadelphia Museum of Art"],
    url: "https://images.crexi.com/assets/1798180/e5ebf1d61c804fef86f9de5dfb9c2a75_1306x734.jpg",
    source: "https://www.crexi.com/properties/1798180/pennsylvania-2301-pennsylvania-avenue",
  },
  {
    slug: "barnes",
    names: ["Barnes Foundation"],
    url: "https://s3.amazonaws.com/barnes-images-p-e1c3c83bd163b8df/assets/sharedBackgroundImages/_1200x630_crop_center-center_82_none/barnes-foundation-ext_1.jpg?mtime=1595440234",
    source: "https://www.barnesfoundation.org/about",
  },
  {
    slug: "magic-gardens",
    names: ["Philadelphia's Magic Gardens", "Philadelphia Magic Gardens"],
    url: "https://spacesarchives.org/assets/Uploads/PMG/IMG_6140.jpg",
    source:
      "https://spacesarchives.org/explore/search-the-online-collection/the-magic-garden-over-100-mosaic-murals-on-buildings/",
  },
  {
    slug: "eastern-state",
    names: ["Eastern State Penitentiary"],
    url: "https://prnewswire2-a.akamaihd.net/p/1893751/sp/189375100/thumbnail/entry_id/0_y18sfvgr/def_height/2700/def_width/2700/version/100012/type/1",
    source:
      "https://www.prnewswire.com/news-releases/terror-behind-the-walls-at-eastern-state-penitentiary-announces-2014-season-with-brand-new-attraction-and-truly-interactive-haunted-experience-275594851.html",
  },
  {
    slug: "franklin-institute",
    names: ["The Franklin Institute"],
    url: "https://fi.edu/sites/default/files/2017-04/General_Franklin_Institute_Building_Outside_5777655924_962000b55f_o.jpg",
    source: "https://www.fi.edu/en/about-us/board-of-trustees",
  },
  {
    slug: "mutter",
    names: ["Mütter Museum"],
    url: "https://assets.bucketlistly.blog/sites/5adf778b6eabcc00190b75b1/content_entry5b155bed5711a8176e9f9783/673b0bca29e6180002862149/files/usa-philly-travel-photo-20241117134116021-main-image.jpg",
    source: "https://www.bucketlistly.blog/posts/philadelphia-2-day-backpacking-itinerary",
  },
  {
    slug: "reading-terminal",
    names: ["Reading Terminal Market"],
    url: "https://myphillypark.org/app/uploads/2018/10/IMG_1838-scaled.jpg",
    source: "https://myphillypark.org/reading-terminal-wayfinding-project/",
  },
  {
    slug: "italian-market",
    names: ["The Italian Market on 9th Street", "Italian Market"],
    url: "https://www.explore.com/img/gallery/the-best-little-italy-neighborhoods-in-america/bella-vista-philidelphia-pennsylvania-1739483260.jpg",
    source: "https://www.explore.com/1789534/best-little-italy-neighborhoods-america/",
  },
  {
    slug: "clark-park",
    names: ["Clark Park Farmers' Market", "Clark Park"],
    url: "https://phillyfamily.com/wp-content/uploads/2023/07/Clark_Park_Farmers_Market_SRkMDy4_jV3-H-9PpI1jfSt18q0ABlZBh_rgb_l-1.jpg",
    source: "https://phillyfamily.com/philly-farmers-markets/",
  },
  {
    slug: "johns-roast-pork",
    names: ["John's Roast Pork"],
    url: "https://static.where-e.com/United_States/John-S-Roast-Pork_a0e33137b8c300f744226af703440166.jpg",
    source: "https://john-s-roast-pork.wheree.com/",
  },
  {
    slug: "dalessandros",
    names: ["Dalessandro's Steaks"],
    url: "https://dalessandros.com/wp-content/uploads/2020/11/4-120.jpg",
    source: "https://dalessandros.com/in-the-news/",
  },
  {
    slug: "zahav",
    names: ["Zahav"],
    url: "https://res.cloudinary.com/the-infatuation/image/upload/v1741620737/images/Zahav_Interior_Nicole_Guglielmo_Philly-317_ueis2d.jpg",
    source: "https://www.theinfatuation.com/philadelphia/reviews/zahav",
  },
  {
    slug: "dizengoff",
    names: ["Dizengoff"],
    url: "https://images.squarespace-cdn.com/content/v1/656774e462e975721ae57e03/b94a27b4-5af9-4d95-ac0a-148a962eff94/Food_0251.jpg",
    source: "https://www.dizengoffphilly.com/",
  },
  {
    slug: "el-vez",
    names: ["El Vez"],
    url: "https://cdn.menu-buzz.com/el-vez/2.jpg",
    source: "https://el-vez.menu-buzz.com/",
  },
  {
    slug: "parc",
    names: ["Parc"],
    url: "https://images.weblogtheworld.com/wp-content/uploads/Parc-Restaurant-22.jpeg",
    source: "https://weblogtheworld.com/formats/photos/parc-restaurant-philadelphia",
  },
  {
    slug: "south-philly-barbacoa",
    names: ["South Philly Barbacoa"],
    url: "https://www.informador.mx/__export/1506095131183/sites/elinformador/img/historico/14/1382172.jpg_1970638775.jpg",
    source:
      "https://www.informador.mx/Cultura/Restaurante-de-migrante-mexicana-de-los-mejores-en-EU-20161216-0088.html",
  },
  {
    slug: "mcgillins",
    names: ["McGillin's Olde Ale House", "McGillins"],
    url: "https://pbs.twimg.com/media/GhWtBksXQAAuH5h.jpg",
    source: "https://mcgillins.com/",
  },
  {
    slug: "yards",
    names: ["Yards Brewing Company", "Yards Brewing Co"],
    url: "https://assets.simpleviewinc.com/simpleview/image/upload/c_fit%2Cw_800%2Ch_600/crm/philadelphiapa/Yards-Brewing-Interior_CAD5842C-F0F8-390C-EE1882B23AAF56E0-cad58285df85cbb_cad58d8b-e647-4952-0c55c9df05c8e90f.jpg",
    source: "https://www.discoverphl.com/partners/yards-brewing-company/",
  },
  {
    slug: "evil-genius",
    names: ["Evil Genius Beer Company", "Evil Genius Beer Co"],
    url: "https://www.citybrewtours.com/philadelphia/wp-content/uploads/sites/2/2022/01/download-2.jpg",
    source: "https://www.citybrewtours.com/philadelphia/breweries/evil-genius-beer/",
  },
  {
    slug: "human-robot",
    names: ["Human Robot", "Human Robot Brewery"],
    url: "https://res.cloudinary.com/the-infatuation/image/upload/q_auto%2Cf_auto/cms/human_20robot_20philly",
    source: "https://www.theinfatuation.com/philadelphia/reviews/human-robot",
  },
  {
    slug: "garage",
    names: ["Garage Fishtown"],
    url: "https://philly.thedrinknation.com/uploads/garagen.jpg",
    source:
      "https://philly.thedrinknation.com/articles/read/15498-Garages-New-Location-in-Fishtown-is-Now-Open",
  },
  {
    slug: "barcade",
    names: ["Barcade", "Barcade Fishtown"],
    url: "https://cms.barcadeapp.com/uploads/56_copy_ff921d472f.jpg",
    source: "https://barcade.com/location/philadelphia-fishtown",
  },
  {
    slug: "punch-line",
    names: ["Punch Line Philly", "Punch Line Philadelphia"],
    url: "https://assets.livenationcdn.com/uploads/punch-line-philadelphia-showroom-10.jpg?auto=webp&quality=70&width=996",
    source: "https://www.livenation.com/venue/KovZpZAEvtFA/punch-line-philly-events",
  },
  {
    slug: "helium",
    names: ["Helium Comedy Club", "Helium Comedy Club Philadelphia"],
    url: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/11/3f/3d/25/photo0jpg.jpg?h=1200&s=1&w=1200",
    source:
      "https://www.tripadvisor.it/Attraction_Review-g60795-d594523-Reviews-Helium_Comedy_Club-Philadelphia_Pennsylvania.html",
  },
  {
    slug: "walnut-street-theatre",
    names: ["Walnut Street Theatre"],
    url: "https://www.walnutstreettheatre.org/season/images/enlarge/blithe15.jpg",
    source: "https://www.walnutstreettheatre.org/season/show/nol-cowards-blithe-spirit",
  },
  {
    slug: "arden",
    names: ["Arden Theatre Company"],
    url: "https://ardentheatre.org/wp-content/smush-webp/2025/01/08b-Haas-Stage-Inside.jpg.webp",
    source: "https://ardentheatre.org/plan-your-visit/seating-maps/",
  },
  {
    slug: "film-center",
    names: ["Philadelphia Film Center"],
    url: "https://centercityphila.org/uploads/attachments/cmg6ngzeg89wlayqdjfgqfjyi-philadelphiafilmcenter-e-frizzelle-04.full.jpg",
    source: "https://centercityphila.org/explore-center-city/experience",
  },
  {
    slug: "bryn-mawr-film",
    names: ["Bryn Mawr Film Institute"],
    url: "https://www.traditionalbuilding.com/uploads/MTkyMDU3NTE0MzYyMTUyMTky/cl0518_n11--bryn-mawr-film-institute--credit-jeffrey-totaro.png?format=webp&optimize=high&precrop=1%3A1%2Csmart",
    source:
      "https://www.traditionalbuilding.com/features/bringing-back-cinemas-with-daniela-holt-voith",
  },
  {
    slug: "clay-studio",
    names: ["The Clay Studio"],
    url: "https://assets.simpleviewinc.com/simpleview/image/upload/c_fit%2Cw_800%2Ch_600/crm/philadelphiapa/dfa97396-d19b-4aed-afc0-d774cad7a775_04afe576-ba36-a808-175ac2d1d8c66de6.jpg",
    source: "https://www.discoverphl.com/partners/the-clay-studio/",
  },
  {
    slug: "movement-callowhill",
    names: ["Indoor climbing at Movement Callowhill", "Movement Callowhill"],
    url: "https://movementgyms.com/app/uploads/sites/56/2024/07/Large-Rope-Climbing_Callowhill_MVMT_2024-52-1.jpg",
    source: "https://movementgyms.com/callowhill/climbing/",
  },
  {
    slug: "",
    names: ["118 north"],
    url: "https://resizer.otstatic.com/v2/photos/large/1/32361868.png",
    source: "https://www.opentable.com/r/118-north-wayne",
  },
  {
    slug: "",
    names: ["360"],
    url: "https://s3-media0.fl.yelpcdn.com/bphoto/UFZTEDPNzxugQSVRQI9mgA/l.jpg",
    source: "https://www.mapquest.com/us/pennsylvania/360-372618632",
  },
  {
    slug: "",
    names: ["ardmore music hall", "The Ardmore Music Hall"],
    url: "https://img.p.mapq.st/?q=75&url=https%3A%2F%2Fmoz.meetsoci.com%2Fuploads%2Fprojects%2Fphotos%2Fphoto_upload_677d785ef0693-2025-01-07.jpeg&w=3840",
    source: "https://www.mapquest.com/us/pennsylvania/ardmore-music-hall-303095849",
  },
  {
    slug: "",
    names: ["arden gild hall"],
    url: "https://www.indieonthemove.com/resize/images/users/7a572aea-6823-4da2-b4c4-d0956c5b86f2/R1PlSNcDFMVwWfBieVeHmxLZEaZBqj0BAJaQEWDD.jpeg",
    source: "https://www.indieonthemove.com/venues/arden-concert-gild-arden-delaware",
  },
  {
    slug: "",
    names: ["cellar dog"],
    url: "https://res.cloudinary.com/the-infatuation/image/upload/v1733336945/images/CELLAR_DOG0774_jvhjop.jpg",
    source: "https://www.theinfatuation.com/philadelphia/reviews/cellar-dog",
  },
  {
    slug: "",
    names: ["cherry street pier"],
    url: "https://media.phillyvoice.com/media/images/030420_CherryStreetPier.2e16d0ba.fill-735x490.jpg",
    source:
      "https://www.phillyvoice.com/cherry-street-pier-virtual-art-exhibit-instagram-live-dj-dance-party-friday-night-coronavirus/",
  },
  {
    slug: "",
    names: ["chris jazz cafe", "Chris' Jazz Café"],
    url: "https://thevendry.com/cdn-cgi/image/width%3D3840%2Cquality%3D75%2Cfit%3Dcontain%2Cmetadata%3Dnone%2Cformat%3Dauto/https%3A%2F%2Fs3.us-east-1.amazonaws.com%2Fuploads.thevendry.co%2F36210%2F1711369819830_DSC07462.jpg",
    source: "https://thevendry.com/venue/279887/chris-jazz-cafe-philadelphia-pa",
  },
  {
    slug: "",
    names: ["city winery", "City Winery Philadelphia"],
    url: "https://i0.wp.com/phillygrub.blog/wp-content/uploads/2019/09/City-Winery-Entertainment.jpg?resize=1024%2C683&ssl=1",
    source: "https://phillygrub.blog/2019/09/07/city-winery-philadelphia/",
  },
  {
    slug: "",
    names: ["dawson street pub"],
    url: "https://i.pinimg.com/736x/9a/8a/3b/9a8a3b372f21213c76c23cb24e59b939.jpg",
    source: "https://www.pinterest.com/pin/dawson-street-pub-philadelphia-pa--483222234989709978/",
  },
  {
    slug: "",
    names: ["franklin music hall"],
    url: "https://aegwebprod.blob.core.windows.net/content/photo_gallery_images/482/OH1Ng2gwTF6lJIBYuhhlXxLdYjxVlfVez8aoWQFA.jpg",
    source: "https://www.franklinmusichall.com/book-your-event/",
  },
  {
    slug: "",
    names: ["jersey shore arts center"],
    url: "https://nj.reel-scout.com/up_images/3/md/4036683.jpg",
    source: "https://rs.locationshub.com/Home/LocationDetail?rsLocationId=097-10156240",
  },
  {
    slug: "",
    names: ["johnny brendas"],
    url: "https://media.phillyvoice.com/media/images/Johnny_Brenda_s.width-704.jpg",
    source: "https://www.phillyvoice.com/top-hangouts-philadelphia-singles/",
  },
  {
    slug: "",
    names: ["keswick theatre"],
    url: "https://images.discovery-prod.axs.com/2023/06/uploadedimage_649c3938cdb3c.jpg",
    source: "https://www.keswicktheatre.com/",
  },
  {
    slug: "",
    names: ["kung fu necktie"],
    url: "https://s3-media0.fl.yelpcdn.com/bphoto/dbo8iqDddhL1HUAQbb99Gg/l.jpg",
    source: "https://www.mapquest.com/us/pennsylvania/kung-fu-necktie-44056027",
  },
  {
    slug: "",
    names: ["liberty bell gastropub"],
    url: "https://images.squarespace-cdn.com/content/v1/603ba5805646d67cf7bc55fa/1614564154043-MNHSXIYAH3PAR8U3MBCB/01.jpg",
    source: "https://www.holsteinwhite.com/liberty-bell-gastropub",
  },
  {
    slug: "",
    names: ["marian anderson hall"],
    url: "https://res.cloudinary.com/dwjhoulgv/image/upload/c_fit%2Ch_640%2Cw_900/f_auto/q_auto/v1722045396/Verizon_Hall_Interior_500x330?_a=BAACwmDQ",
    source: "https://philorch.ensembleartsphilly.org/press-room/marian-anderson-hall-press-kit",
  },
  {
    slug: "",
    names: ["milkboy", "MilkBoy Philly", "MilkBoy Philadelphia"],
    url: "https://thevendry.com/cdn-cgi/image/height%3D1920%2Cwidth%3D1920%2Cfit%3Dcontain%2Cmetadata%3Dnone/https%3A/s3.us-east-1.amazonaws.com/uploads.thevendry.co/24989/1669200951881_176009841_286482373026448_8132186158866139047_n.jpg",
    source: "https://thevendry.com/venue/40682/milk-boy-philadelphia-pa",
  },
  {
    slug: "",
    names: ["new hope winery"],
    url: "https://assets.simpleviewinc.com/sv-buckscounty/image/fetch/c_fill%2Ch_396%2Cq_75%2Cw_704/https%3A/assets.simpleviewinc.com/simpleview/image/upload/crm/bucks/New_Hope_Winery_Ballroom0_e97bbd7c-5056-a36a-0b2a8ce7562046cf.jpg",
    source: "https://www.visitbuckscounty.com/listing/the-tavern-at-new-hope-winery/163/",
  },
  {
    slug: "",
    names: ["newtown theatre", "The Newtown Theatre"],
    url: "https://images.squarespace-cdn.com/content/v1/587e54ab3e00becc5a895fbf/faca6066-ba38-41a1-b92f-d1e8ad3c9159/Renovated%2Binterior.jpg",
    source: "https://www.thenewtowntheatre.com/renovations",
  },
  {
    slug: "",
    names: ["ortliebs"],
    url: "https://backend.xpn.org/app/uploads/2015/01/Ortliebs1-820x514.jpg",
    source: "https://xpn.org/2015/01/23/ortliebs-gets-nothing/",
  },
  {
    slug: "",
    names: ["perelman theatre", "Perelman Theater"],
    url: "https://offloadmedia.feverup.com/secretphiladelphia.co/wp-content/uploads/2025/06/30035246/1440px-Kimmel_Center_Perleman.jpg",
    source: "https://secretphiladelphia.co/classical-music-and-venues-philadelphia/",
  },
  {
    slug: "",
    names: ["philamoca"],
    url: "https://thevendry.com/cdn-cgi/image/width%3D1920%2Cquality%3D75%2Cfit%3Dcontain%2Cmetadata%3Dnone%2Cformat%3Dauto/https%3A%2F%2Fs3.us-east-1.amazonaws.com%2Fuploads.thevendry.co%2F24986%2F1669130249871_37167520_1827009607354328_3812190629509726208_n.jpg",
    source: "https://thevendry.com/venue/23982/philamoca-philadelphia-pa",
  },
  {
    slug: "",
    names: ["sellersville theater"],
    url: "https://storage.googleapis.com/st94/Theater/Interior/stwh-17.jpg",
    source: "https://www.st94.com/archived-shows/",
  },
  {
    slug: "",
    names: ["south jazz club"],
    url: "https://media.phillyvoice.com/media/images/02-121515_SouthJazz_Carroll.2e16d0ba.fill-735x490.jpg",
    source:
      "https://www.phillyvoice.com/take-a-southern-food-tour-with-south-kitchen--jazz-parlors-new-series/",
  },
  {
    slug: "",
    names: ["the kelly center", "Kelly Center"],
    url: "https://cdn.abcotvs.com/dip/images/11628533_030722-wpvi-be-kind-530am-vid.jpg?w=1600",
    source:
      "https://6abc.com/post/new-music-cafe-kelly-center-havertown-pa-coffee-shop-delaware-county/11628425/",
  },
  {
    slug: "",
    names: ["the met philadelphia", "The Met Philly"],
    url: "https://mavenprodcontent.blob.core.windows.net/media/LNSpecialEvents/Event%20Photos/The%20Met%20Philadelphia/NACE-MET-040924-SarahNaji/NACE-MET2.jpg",
    source: "https://specialevents.livenation.com/venues/the-met-philadelphia",
  },
  {
    slug: "",
    names: ["the mill at rockdale"],
    url: "https://www.tagvenue.com/resize/202510/76/44/fit-900-600%3B103248-main-room-room-fJQ75Uxr-enhanced-v1-4892005.jpg",
    source: "https://www.tagvenue.com/us/venues/philadelphia/61376/the-mill-at-rockdale",
  },
  {
    slug: "",
    names: ["the fillmore philadelphia", "Fillmore Philadelphia"],
    url: "https://images.squarespace-cdn.com/content/v1/5d4c43bf11ba5600014cba21/1772743391052-BRPVN6KZW10K48OCYR0O/Background.jpg",
    source: "https://woodcock-design.com/the-fillmore",
  },
  {
    slug: "",
    names: ["theatre of living arts", "TLA", "Theater of Living Arts"],
    url: "https://mavenprodcontent.blob.core.windows.net/media/LNSpecialEvents/Venues/Theatre%20of%20the%20Living%20Arts/Theatre-of-the-Living-Arts_Music-Theatre-1.jpg",
    source: "https://specialevents.livenation.com/venues/theatre-of-living-arts",
  },
  {
    slug: "",
    names: ["time"],
    url: "https://static.wixstatic.com/media/1c67cf_cf4ada03945d478da124fb46d1c46a45~mv2.jpeg/v1/fill/w_5999%2Ch_4001%2Cal_c%2Cq_90/1c67cf_cf4ada03945d478da124fb46d1c46a45~mv2.jpeg",
    source:
      "https://www.phillyjazzscene.com/event-details-registration/kennings-jazz-trio-time-restaurant",
  },
  {
    slug: "",
    names: ["underground arts"],
    url: "https://onthegrid.city/imager/s3_amazonaws_com/onthegrid.city/assets/grid/philadelphia/chinatown-the-loft-district/underground-arts/57643a81a989d155d700004b_299006722e285f47655d17d1c9136337.jpg",
    source: "https://onthegrid.city/philadelphia/chinatown-the-loft-district/underground-arts",
  },
  {
    slug: "",
    names: ["union transfer"],
    url: "https://storage.googleapis.com/cms-org.media.aegpresents.com/venue-rentals/share-images/venues/union-transfer-venue.jpg",
    source: "https://aegsev.com/venues/venue-detail/index.php?venue=union-transfer",
  },
  {
    slug: "",
    names: ["world cafe live"],
    url: "https://media-api.xogrp.com/images/2f485e02-6de3-4a9e-92a4-8ed7e94cfa8c~cr_80.0.781.701",
    source: "https://www.thebash.com/profiles/world-cafe-live-music-hall",
  },
  {
    slug: "",
    names: ["xfinity mobile arena"],
    url: "https://aviewfrommyseat.com/medium/lydianelson44-20230921232314.jpg",
    source: "https://aviewfrommyseat.com/venue/Xfinity%2BMobile%2BArena/116/",
  },
  {
    slug: "",
    names: ["Citizens Bank Park"],
    url: "https://cloudfront-us-east-1.images.arcpublishing.com/pmn/VH3SR6OFKNERFIZK52BNLRPR6M.jpg",
    source:
      "https://www.inquirer.com/opinion/commentary/citizens-bank-park-mlb-stadium-rankings-phillies-20240628.html",
  },
  {
    slug: "",
    names: ["Lincoln Financial Field"],
    url: "https://www.stadiumdude.com/wp-content/uploads/2020/05/received_308845816770405.jpeg",
    source: "https://www.stadiumdude.com/philadelphia-eagles/",
  },
  {
    slug: "",
    names: ["Subaru Park"],
    url: "https://cdn.prod.website-files.com/624f15ea187d1a8c8739e2e1/631767fc2dbcdc4271edd3e7_02_CSPPL_06_MD.jpg",
    source: "https://www.rossetti.com/projects/subaru-park",
  },
  {
    slug: "",
    names: ["Kimmel Center", "Kimmel Center for the Performing Arts"],
    url: "https://i0.wp.com/archeyes.com/wp-content/uploads/2025/06/Exterior-Kimmel-Center-by-Rafael-Vinoly-Architects-Urban-Performance-Design.jpg?fit=2000%2C1682&ssl=1",
    source:
      "https://archeyes.com/kimmel-center-by-rafael-vinoly-architects-the-glass-vault-as-urban-integration/",
  },
  {
    slug: "",
    names: ["Academy of Music"],
    url: "https://images.squarespace-cdn.com/content/v1/58948b64197aeae03f7b481a/1551044328259-ZWIZE0M1T7YIQRS1OIL6/181128_401.jpg",
    source: "https://www.jeffreytotaro.com/featured",
  },
  {
    slug: "",
    names: ["Miller Theater", "Miller Theatre"],
    url: "https://concerts50.com/uploads/venue/56/24/miller-theater-12905450/venue_page/miller-theater.jpg?v=biyf6ec6",
    source: "https://concerts50.com/venues/usa/philadelphia-pa/miller-theater",
  },
  {
    slug: "",
    names: ["TD Pavilion at the Mann", "Mann Center for the Performing Arts", "The Mann Center"],
    url: "https://blog.ticketmaster.com/wp-content/uploads/step-inside-td-pavilion-mann-fixed-1024x614.jpg",
    source: "https://blog.ticketmaster.com/step-inside-td-pavilion-the-mann-philadelphia-pa/",
  },
  {
    slug: "",
    names: ["The Liacouras Center", "Liacouras Center"],
    url: "https://media.tvsdesign.com/2025/11/01094405/09414_000_N3_medium.jpg",
    source:
      "https://www.tvsdesign.com/projects/project-detail/temple-university-the-liacouras-center/",
  },
  {
    slug: "",
    names: ["Wells Fargo Center"],
    url: "https://m.jtgtravel.com/img/philadelphia-flyers-ice-hockey-game-at-xfinity-mobile-arena-d906-5576124P115-1.jpg",
    source:
      "https://www.jtgtravel.com/philadelphia-flyers-ice-hockey-game-at-xfinity-mobile-arena/",
  },
  {
    slug: "",
    names: ["Brooklyn Bowl Philadelphia"],
    url: "https://www.vpix.net/uploads/panos/brooklynbowlphiladelphia763451/slides/rKunHNIz_1724447288.jpg",
    source: "https://www.brooklynbowl.com/philadelphia/virtual-tour",
  },
  {
    slug: "",
    names: ["The Foundry Philadelphia", "The Foundry at The Fillmore Philadelphia"],
    url: "https://images.squarespace-cdn.com/content/v1/5d4c43bf11ba5600014cba21/1777657326516-8DYFB9Z20EN0D78TU56F/PHOTO-FOUNDRY-02-2.jpg",
    source: "https://woodcock-design.com/the-foundry/",
  },
  {
    slug: "",
    names: ["Rivers Casino Philadelphia"],
    url: "https://images.prismic.io/philadelphia-rushstreetgaming/cde6056a-0f89-4a42-bd89-29d37d821b34_Rivers_Casino_Philadelphia_PA.jpg?auto=compress%2Cformat&h=768&rect=91%2C0%2C867%2C650&w=1024",
    source: "https://www.riverscasino.com/philadelphia/",
  },
  {
    slug: "",
    names: ["Philadelphia Zoo"],
    url: "https://images.trvl-media.com/place/502315/6e3b933c-375f-4082-8fb6-3f9fc7013fe0.jpg",
    source:
      "https://www.expedia.com/Philadelphia-Zoo-West-Philadelphia.d502315.Vacation-Attraction",
  },
  {
    slug: "",
    names: ["Adventure Aquarium Camden", "Adventure Aquarium"],
    url: "https://www.phlvisitorcenter.com/sites/default/files/styles/featured_image_skinny/public/2022-06/AdventureAquarium_J_Fusco19.jpg?h=b39c5fef&itok=trZAHWbg",
    source: "https://www.phlvisitorcenter.com/things-to-do/adventure-aquarium",
  },
  {
    slug: "",
    names: ["Pennsylvania Convention Center"],
    url: "https://cdn.sanity.io/images/0vv8moc6/pharmacytimes/6f02143db91bc13e5de1f0c725d3febf96e7a434-3000x2250.jpg",
    source:
      "https://www.pharmacytimes.com/view/recapping-aaaai-2026-updates-on-remibrutinib-and-innovative-treatments-for-food-allergy-atopic-disease-asthma",
  },
];

function normalize(name: string) {
  return name
    .normalize("NFD")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");
}

const bySlug = new Map<string, VenuePhoto>();
const byName = new Map<string, VenuePhoto>();
for (const photo of photos) {
  if (photo.slug) bySlug.set(photo.slug, photo);
  for (const name of photo.names) byName.set(normalize(name), photo);
}

export function venuePhotos(item: Suggestion) {
  // Curated venueName is a neighborhood. Never match it as the business.
  const match =
    item.source === "curated"
      ? bySlug.get(item.sourceId.replace(/-\d{4}-\d{2}-\d{2}$/, ""))
      : (byName.get(normalize(item.venueName ?? "")) ?? byName.get(normalize(item.title)));
  const candidates: { url: string; source: string | null }[] = [];
  if (match) candidates.push({ url: match.url, source: match.source });
  if (match?.slug === "movement-callowhill") {
    candidates.push({
      url: "https://movementgyms.com/app/uploads/sites/56/2023/10/CAL_Facility_People2.jpg",
      source: "https://movementgyms.com/callowhill/",
    });
  }
  if (match?.slug === "mcgillins") {
    candidates.push({
      url: "https://www.irishcentral.com/uploads/article-v2/2025/12/168928/MI_McGillin_s_Old_Ale_House_via_their_FB.jpg?t=1765453704",
      source: "https://www.irishcentral.com/culture/cheers-mcgillins-philadelphia",
    });
  }
  if (item.imageUrl?.startsWith("https://") && item.imageUrl !== match?.url) {
    candidates.push({ url: item.imageUrl, source: null });
  }
  return candidates;
}
