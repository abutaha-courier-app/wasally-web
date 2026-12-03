const ZONES=[{n:'قها',f:15,cm:15},{n:'طوخ',f:20,cm:15}];
/* عمولة المندوب لكل منطقة — مصدر واحد لكل الأرقام (لازم يكون معرّف قبل أي رسم للشاشات) */
function commOf(o){
  if(!o)return 0;
  const z=(typeof ZONES!=='undefined'?ZONES:[]).find(x=>x.n===o.z);
  if(!z)return 15;
  return (z.cm==null?15:(z.cm|0));
}
/* مصدر واحد لكل أرقام اليوم: نفس تعريف «النهاردة» في كل الشاشات */
const isToday=o=>{const d=new Date(o&&o.ts||0),n=new Date();
  return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate();};
const sumAmt=list=>(list||[]).reduce((a,o)=>a+(o.amt||0),0);
function commTotal(list){return (list||[]).reduce((a,o)=>a+commOf(o),0);}
/* سعر الشحن: بيتحدد من لوحة الإدارة (جدول zones). __ship = السعر الثابت، __all = طبّقه على كل المناطق */
var SHIP_DEFAULT=15, SHIP_ALL=false, SHIP_ROW_ID=null, SHIP_ALL_ROW_ID=null;
function shipFee(z){ if(SHIP_ALL)return SHIP_DEFAULT; return (z&&z.f>0)?z.f:SHIP_DEFAULT; }
function shipLabel(z){ return SHIP_ALL?'التوصيل':('التوصيل ('+((z&&z.n)||'')+')'); }
const PRODUCTS=[
 {id:1,n:"كباب مشوي (نص كيلو)",c:"مطعم البرنس",cat:"مشويات",p:180,e:"🍢",img:"img/p/01.jpg",d:"لحمة بلدي مفرومة على الفحم مع بقدونس وبصل"},
 {id:2,n:"كفتة مشوية (نص كيلو)",c:"مطعم البرنس",cat:"مشويات",p:160,e:"🍖",img:"img/p/02.jpg",d:"كفتة لحمة متبلة ومشوية على الفحم"},
 {id:3,n:"فراخ مشوية (نص)",c:"مطعم البرنس",cat:"مشويات",p:140,e:"🍗",img:"img/p/03.jpg",d:"نص فرخة متبلة بالتوابل ومشوية"},
 {id:4,n:"شيش طاووق",c:"مطعم البرنس",cat:"مشويات",p:165,e:"🍢",img:"img/p/04.jpg",d:"قطع فراخ متبلة بالزبادي ومشوية بالسيخ"},
 {id:5,n:"طرب مشوي",c:"مطعم البرنس",cat:"مشويات",p:150,e:"🥩",img:"img/p/05.jpg",d:"لحمة ضاني مشوية على الفحم"},
 {id:6,n:"سجق شرقي",c:"مطعم البرنس",cat:"مشويات",p:110,e:"🌭",img:"img/p/06.jpg",d:"سجق بلدي بالطماطم والفلفل في طاسة"},
 {id:7,n:"رقاق باللحمة",c:"مطعم البرنس",cat:"مشويات",p:120,e:"🥟",img:"img/p/07.jpg",d:"رقاق محشي لحمة مفرومة ومحمّر في الفرن"},
 {id:8,n:"عيش بلدي (5 أرغفة)",c:"مطعم البرنس",cat:"مشويات",p:10,e:"🫓",img:"img/p/08.jpg",d:"عيش بلدي طازة من الفرن"},
 {id:9,n:"طحينة",c:"مطعم البرنس",cat:"مشويات",p:15,e:"🥣",img:"img/p/09.jpg",d:"طحينة سمسم بالليمون"},
 {id:10,n:"سلطة بلدي",c:"مطعم البرنس",cat:"مشويات",p:20,e:"🥗",img:"img/p/10.jpg",d:"طماطم وخيار وبصل مع دقة"},
 {id:11,n:"كشري وسط",c:"كشري التحرير",cat:"كشري",p:45,e:"🍛",img:"img/p/11.jpg",d:"أرز ومكرونة وعدس وصلصة ودقة"},
 {id:12,n:"كشري كبير",c:"كشري التحرير",cat:"كشري",p:65,e:"🍛",img:"img/p/12.jpg",d:"طبق كشري كبير يكفي شخصين"},
 {id:13,n:"مكرونة بالصلصة",c:"كشري التحرير",cat:"كشري",p:35,e:"🍝",img:"img/p/13.jpg",d:"مكرونة بصلصة طماطم بلدي"},
 {id:14,n:"مكرونة بالبشاميل",c:"كشري التحرير",cat:"كشري",p:55,e:"🍲",img:"img/p/14.jpg",d:"مكرونة بالبشاميل للحمة المفرومة"},
 {id:15,n:"حمص بالشطة",c:"كشري التحرير",cat:"كشري",p:25,e:"🥣",img:"img/p/15.jpg",d:"حمص مسلوق بالكمون والشطة"},
 {id:16,n:"شوربة عدس",c:"كشري التحرير",cat:"كشري",p:25,e:"🍲",img:"img/p/16.jpg",d:"شوربة عدس أصفر بالليمون"},
 {id:17,n:"سلطة خضرا",c:"كشري التحرير",cat:"كشري",p:15,e:"🥗",img:"img/p/17.jpg",d:"خضار طازة مقطعة بالليمون"},
 {id:18,n:"بطاطس محمرة",c:"كشري التحرير",cat:"كشري",p:20,e:"🍟",img:"img/p/18.jpg",d:"بطاطس مقلية مقرمشة"},
 {id:19,n:"رز بلبن",c:"كشري التحرير",cat:"كشري",p:20,e:"🍮",img:"img/p/19.jpg",d:"رز بلبن بالقشطة والقرافة"},
 {id:20,n:"عدس بجبة",c:"كشري التحرير",cat:"كشري",p:20,e:"🥣",img:"img/p/20.jpg",d:"عدس بجبة بالزيت والليمون"},
 {id:21,n:"بيتزا مارجريتا وسط",c:"بيتزا روميو",cat:"بيتزا",p:120,e:"🍕",img:"img/p/21.jpg",d:"صلصة طماطم وموزاريلا وريحان"},
 {id:22,n:"بيتزا سجق وسط",c:"بيتزا روميو",cat:"بيتزا",p:145,e:"🍕",img:"img/p/22.jpg",d:"سجق شرقي وموزاريلا وصلصة"},
 {id:23,n:"بيتزا فراخ رانش",c:"بيتزا روميو",cat:"بيتزا",p:155,e:"🍕",img:"img/p/23.jpg",d:"فراخ مشوية ورانش وموزاريلا"},
 {id:24,n:"بيتزا خضار",c:"بيتزا روميو",cat:"بيتزا",p:110,e:"🍕",img:"img/p/24.jpg",d:"فلفل وزيتون ومشروم وذرة"},
 {id:25,n:"بيتزا ميكس تشيز",c:"بيتزا روميو",cat:"بيتزا",p:165,e:"🧀",img:"img/p/25.jpg",d:"أربع أنواع جبنة على العجين"},
 {id:26,n:"باستا ألفريدو",c:"بيتزا روميو",cat:"بيتزا",p:135,e:"🍝",img:"img/p/26.jpg",d:"مكرونة بالكريمة والمشروم"},
 {id:27,n:"باستا أرابياتا",c:"بيتزا روميو",cat:"بيتزا",p:120,e:"🍝",img:"img/p/27.jpg",d:"مكرونة بصلصة حارة بالثوم"},
 {id:28,n:"موزاريلا ستيكس",c:"بيتزا روميو",cat:"بيتزا",p:75,e:"🧀",img:"img/p/28.jpg",d:"أصابع موزاريلا مقرمشة مع صوص"},
 {id:29,n:"تشيز بريد",c:"بيتزا روميو",cat:"بيتزا",p:60,e:"🥖",img:"img/p/29.jpg",d:"عيش بالجبنة والثوم"},
 {id:30,n:"كول سلو",c:"بيتزا روميو",cat:"بيتزا",p:25,e:"🥗",img:"img/p/30.jpg",d:"سلطة كرنب بالمايونيز"},
 {id:31,n:"ساندوتش شاورما لحمة",c:"ساندوتشات أبو طارق",cat:"ساندوتشات",p:75,e:"🌯",img:"img/p/31.jpg",d:"شاورما لحمة بالطحينة والمخلل"},
 {id:32,n:"ساندوتش شاورما فراخ",c:"ساندوتشات أبو طارق",cat:"ساندوتشات",p:65,e:"🌯",img:"img/p/32.jpg",d:"شاورما فراخ بالثومية والبطاطس"},
 {id:33,n:"ساندوتش كبدة",c:"ساندوتشات أبو طارق",cat:"ساندوتشات",p:55,e:"🥙",img:"img/p/33.jpg",d:"كبدة إسكندراني بالفلفل والليمون"},
 {id:34,n:"ساندوتش سجق",c:"ساندوتشات أبو طارق",cat:"ساندوتشات",p:50,e:"🌭",img:"img/p/34.jpg",d:"سجق شرقي بالطماطم في عيش فينو"},
 {id:35,n:"ساندوتش فلافل",c:"ساندوتشات أبو طارق",cat:"ساندوتشات",p:20,e:"🥙",img:"img/p/35.jpg",d:"فلافل طازة مع طحينة وسلطة"},
 {id:36,n:"ساندوتش بطاطس",c:"ساندوتشات أبو طارق",cat:"ساندوتشات",p:25,e:"🥙",img:"img/p/36.jpg",d:"بطاطس مقلية بالطحينة في عيش"},
 {id:37,n:"ساندوتش جبنة وخيار",c:"ساندوتشات أبو طارق",cat:"ساندوتشات",p:30,e:"🥪",img:"img/p/37.jpg",d:"جبنة بيضا وخيار وطماطم"},
 {id:38,n:"ساندوتش تونة",c:"ساندوتشات أبو طارق",cat:"ساندوتشات",p:40,e:"🥪",img:"img/p/38.jpg",d:"تونة بالمايونيز والليمون"},
 {id:39,n:"ساندوتش كفتة",c:"ساندوتشات أبو طارق",cat:"ساندوتشات",p:60,e:"🥙",img:"img/p/39.jpg",d:"كفتة مشوية بالطحينة والسلطة"},
 {id:40,n:"ساندوتش بانيه",c:"ساندوتشات أبو طارق",cat:"ساندوتشات",p:70,e:"🥪",img:"img/p/40.jpg",d:"بانيه فراخ مقرمش بالمايونيز"},
 {id:41,n:"أرز مصري (كيلو)",c:"سوبرماركت الأسرة",cat:"بقالة",p:32,e:"🍚",img:"img/p/41.jpg",d:"أرز مصري حبة قصيرة"},
 {id:42,n:"سكر (كيلو)",c:"سوبرماركت الأسرة",cat:"بقالة",p:30,e:"🧂",img:"img/p/42.jpg",d:"سكر أبيض ناعم"},
 {id:43,n:"زيت عافية 1 لتر",c:"سوبرماركت الأسرة",cat:"بقالة",p:85,e:"🫒",img:"img/p/43.jpg",d:"زيت ذرة للطهي"},
 {id:44,n:"دقيق فاخر (كيلو)",c:"سوبرماركت الأسرة",cat:"بقالة",p:25,e:"🌾",img:"img/p/44.jpg",d:"دقيق فاخر للمخبوزات"},
 {id:45,n:"مكرونة 400 جم",c:"سوبرماركت الأسرة",cat:"بقالة",p:15,e:"🍝",img:"img/p/45.jpg",d:"مكرونة اسباجتي"},
 {id:46,n:"شاي العروسة 250 جم",c:"سوبرماركت الأسرة",cat:"بقالة",p:45,e:"🫖",img:"img/p/46.jpg",d:"شاي ناعم فاخر"},
 {id:47,n:"نسكافيه 100 جم",c:"سوبرماركت الأسرة",cat:"بقالة",p:65,e:"☕",img:"img/p/47.jpg",d:"قهوة سريعة الذوبان"},
 {id:48,n:"صلصة طماطم 320 جم",c:"سوبرماركت الأسرة",cat:"بقالة",p:20,e:"🥫",img:"img/p/48.jpg",d:"صلصة مركزة"},
 {id:49,n:"عسل نحل (كيلو)",c:"سوبرماركت الأسرة",cat:"بقالة",p:90,e:"🍯",img:"img/p/49.jpg",d:"عسل نحل طبيعي"},
 {id:50,n:"تونة 140 جم",c:"سوبرماركت الأسرة",cat:"بقالة",p:45,e:"🥫",img:"img/p/50.jpg",d:"تونة قطع في زيت"},
 {id:51,n:"فول مدمس 400 جم",c:"سوبرماركت الأسرة",cat:"بقالة",p:20,e:"🥫",img:"img/p/51.jpg",d:"فول مدمس بالزيت"},
 {id:52,n:"ملح (كيلو)",c:"سوبرماركت الأسرة",cat:"بقالة",p:10,e:"🧂",img:"img/p/52.jpg",d:"ملح طعام ناعم"},
 {id:53,n:"لبن جهينة 1 لتر",c:"ماركت المدينة",cat:"ألبان",p:32,e:"🥛",img:"img/p/53.jpg",d:"لبن كامل الدسم"},
 {id:54,n:"لبن رايب (كيلو)",c:"ماركت المدينة",cat:"ألبان",p:22,e:"🥛",img:"img/p/54.jpg",d:"لبن رايب طبيعي"},
 {id:55,n:"جبنة بيضا (نص كيلو)",c:"ماركت المدينة",cat:"ألبان",p:55,e:"🧀",img:"img/p/55.jpg",d:"جبنة بيضا مملحة"},
 {id:56,n:"جبنة رومي (ربع كيلو)",c:"ماركت المدينة",cat:"ألبان",p:90,e:"🧀",img:"img/p/56.jpg",d:"جبنة رومي قديمة"},
 {id:57,n:"زبدة (ربع كيلو)",c:"ماركت المدينة",cat:"ألبان",p:75,e:"🧈",img:"img/p/57.jpg",d:"زبدة طبيعية"},
 {id:58,n:"بيض (طبق 30)",c:"ماركت المدينة",cat:"ألبان",p:95,e:"🥚",img:"img/p/58.jpg",d:"بيض بلدي طازة"},
 {id:59,n:"زبادي (4 علب)",c:"ماركت المدينة",cat:"ألبان",p:25,e:"🥣",img:"img/p/59.jpg",d:"زبادي طبيعي"},
 {id:60,n:"قشطة (علبة)",c:"ماركت المدينة",cat:"ألبان",p:30,e:"🍮",img:"img/p/60.jpg",d:"قشطة بلدي"},
 {id:61,n:"عصير جهينة 1 لتر",c:"ماركت المدينة",cat:"ألبان",p:25,e:"🧃",img:"img/p/61.jpg",d:"عصير مانجو"},
 {id:62,n:"مياه 6 × 1.5 لتر",c:"ماركت المدينة",cat:"ألبان",p:30,e:"💧",img:"img/p/62.jpg",d:"مياه معدنية"},
 {id:63,n:"بيبسي 2 لتر",c:"ماركت المدينة",cat:"ألبان",p:30,e:"🥤",img:"img/p/63.jpg",d:"مشروب غازي"},
 {id:64,n:"قهوة تركي",c:"كافيه لافيرنا",cat:"كافيه",p:35,e:"☕",img:"img/p/64.jpg",d:"قهوة تركي على الرمل"},
 {id:65,n:"لاتيه",c:"كافيه لافيرنا",cat:"كافيه",p:45,e:"🥛",img:"img/p/65.jpg",d:"إسبريسو مع لبن مبخّر"},
 {id:66,n:"كابتشينو",c:"كافيه لافيرنا",cat:"كافيه",p:40,e:"☕",img:"img/p/66.jpg",d:"إسبريسو ورغوة لبن"},
 {id:67,n:"إسبريسو دوبل",c:"كافيه لافيرنا",cat:"كافيه",p:35,e:"☕",img:"img/p/67.jpg",d:"شوت إسبريسو مزدوج"},
 {id:68,n:"موكا",c:"كافيه لافيرنا",cat:"كافيه",p:50,e:"☕",img:"img/p/68.jpg",d:"قهوة بالشوكولاتة واللبن"},
 {id:69,n:"شاي بالنعناع",c:"كافيه لافيرنا",cat:"كافيه",p:25,e:"🍵",img:"img/p/69.jpg",d:"شاي أخضر بالنعناع الطازج"},
 {id:70,n:"تشيز كيك",c:"كافيه لافيرنا",cat:"كافيه",p:65,e:"🍰",img:"img/p/70.jpg",d:"تشيز كيك بالتوت"},
 {id:71,n:"كرواسون بالشوكولاتة",c:"كافيه لافيرنا",cat:"كافيه",p:30,e:"🥐",img:"img/p/71.jpg",d:"كرواسون بالشوكولاتة"},
 {id:72,n:"براوني",c:"كافيه لافيرنا",cat:"كافيه",p:55,e:"🍫",img:"img/p/72.jpg",d:"براوني شوكولاتة غني"},
 {id:73,n:"كوكيز",c:"كافيه لافيرنا",cat:"كافيه",p:25,e:"🍪",img:"img/p/73.jpg",d:"كوكيز بالشوكولاتة (3 قطع)"},
 {id:74,n:"عصير مانجو",c:"عصائر الشام",cat:"مشروبات",p:50,e:"🥭",img:"img/p/74.jpg",d:"مانجو طازة باللبن"},
 {id:75,n:"عصير برتقال",c:"عصائر الشام",cat:"مشروبات",p:40,e:"🍊",img:"img/p/75.jpg",d:"برتقال طازة معصور"},
 {id:76,n:"عصير قصب",c:"عصائر الشام",cat:"مشروبات",p:20,e:"🥤",img:"img/p/76.jpg",d:"قصب طازة مثلج"},
 {id:77,n:"ليمون بالنعناع",c:"عصائر الشام",cat:"مشروبات",p:35,e:"🍋",img:"img/p/77.jpg",d:"ليمون فريش بالنعناع"},
 {id:78,n:"كوكتيل فواكه",c:"عصائر الشام",cat:"مشروبات",p:55,e:"🍹",img:"img/p/78.jpg",d:"كوكتيل فواكه بالموس"},
 {id:79,n:"سموثي فراولة",c:"عصائر الشام",cat:"مشروبات",p:60,e:"🍓",img:"img/p/79.jpg",d:"فراولة بالزبادي"},
 {id:80,n:"ميلك شيك شوكولاتة",c:"عصائر الشام",cat:"مشروبات",p:65,e:"🥤",img:"img/p/80.jpg",d:"شوكولاتة باللبن والآيس كريم"},
 {id:81,n:"تمر هندي",c:"عصائر الشام",cat:"مشروبات",p:25,e:"🥤",img:"img/p/81.jpg",d:"تمر هندي مثلج"},
 {id:82,n:"عرقسوس",c:"عصائر الشام",cat:"مشروبات",p:25,e:"🥤",img:"img/p/82.jpg",d:"عرقسوس بلدي مثلج"}
];
const COMM=15;
const CUSTOMERS=[
 {id:1,n:'محمد السيد',ph:'01012340001'},{id:2,n:'سارة أحمد',ph:'01012340002'},
 {id:3,n:'كريم فؤاد',ph:'01012340003'},{id:4,n:'هبة مصطفى',ph:'01012340004'},
 {id:5,n:'أنس عبد الرحمن',ph:'01012340005'},{id:6,n:'مي حسن',ph:'01012340006'}
];
let CLOSINGS=[];
let ORDERS=[
 {id:'1048',n:'محمد السيد',r:'مطعم البرنس',a:'شارع الجيش، قها · عمارة 12، الدور 3',amt:210,fee:15,pay:'كاش',st:'new',cr:'أحمد سمير',nt:'',settled:false,ts:Date.now()-10*60000},
 {id:'1047',n:'سارة أحمد',r:'كشري التحرير',a:'تقسيم الشهداء، قها · بلوك 5',amt:85,fee:15,pay:'أونلاين',st:'new',cr:'',nt:'',settled:false,ts:Date.now()-40*60000},
 {id:'1046',n:'كريم فؤاد',r:'بيتزا روميو',a:'المشاية السفلية، قها · برج النيل',amt:130,fee:15,pay:'كاش',st:'new',cr:'محمود عبد الله',nt:'',settled:false,ts:Date.now()-60*60000},
 {id:'1045',n:'هبة مصطفى',r:'كافيه لافيرنا',a:'قها، شارع بورسعيد · فوق الصيدلية',amt:95,fee:20,pay:'أونلاين',st:'done',cr:'أحمد سمير',nt:'',settled:false,ts:Date.now()-2*3600000},
 {id:'1044',n:'أنس عبد الرحمن',r:'مطعم البرنس',a:'شارع الجمهورية، قها · الدور 2',amt:145,fee:15,pay:'كاش',st:'done',cr:'سيد إبراهيم',nt:'',settled:true,ts:Date.now()-3*3600000},
 {id:'1043',n:'مي حسن',r:'بقالة الأسرة',a:'طوخ، شارع 23 يوليو',amt:60,fee:25,pay:'أونلاين',st:'late',cr:'محمود عبد الله',nt:'',settled:false,ts:Date.now()-5*3600000}
];
const RESTS=[
 {n:"مطعم البرنس",e:"🍗",r:"4.8",t:"مطاعم",img:"img/s/1.jpg"},
 {n:"كشري التحرير",e:"🍛",r:"4.6",t:"مطاعم",img:"img/s/2.jpg"},
 {n:"بيتزا روميو",e:"🍕",r:"4.7",t:"مطاعم",img:"img/s/3.jpg"},
 {n:"ساندوتشات أبو طارق",e:"🥙",r:"4.5",t:"مطاعم",img:"img/s/4.jpg"},
 {n:"سوبرماركت الأسرة",e:"🛒",r:"4.9",t:"سوبرماركت",img:"img/s/5.jpg"},
 {n:"ماركت المدينة",e:"🧺",r:"4.7",t:"سوبرماركت",img:"img/s/6.jpg"},
 {n:"كافيه لافيرنا",e:"☕",r:"4.5",t:"كافيه",img:"img/s/7.jpg"},
 {n:"عصائر الشام",e:"🥤",r:"4.6",t:"مشروبات",img:"img/s/8.jpg"}
];
const AROWS=[
 {id:'1051',c:'منى عبد الله',z:'قها',d:'أحمد سمير',amt:145,st:'جاري التوصيل',k:'new'},
 {id:'1050',c:'طارق حسن',z:'قها',d:'محمود ع.',amt:320,st:'مع المندوب',k:'new'},
 {id:'1049',c:'نورا سالم',z:'قها',d:'أحمد سمير',amt:95,st:'تم التسليم',k:'done'},
 {id:'1048',c:'عمرو زكي',z:'طوخ',d:'سيد إ.',amt:180,st:'تم التسليم',k:'done'},
 {id:'1047',c:'دينا فتحي',z:'طوخ',d:'محمود ع.',amt:60,st:'مؤجل لبكرة',k:'late'},
 {id:'1046',c:'حسام الدين',z:'قها',d:'لم يُوزّع',amt:75,st:'جديد',k:'new'}
];
const COURIERS=[{n:'أحمد سمير',s:'متصل · 3 أوردرات',on:1},{n:'محمود عبد الله',s:'متصل · 2 أوردر',on:1},{n:'سيد إبراهيم',s:'متصل · 4 أوردرات',on:1},{n:'خالد منصور',s:'استراحة',on:0},{n:'يوسف عادل',s:'متصل · 1 أوردر',on:1}];
const STLBL={new:'جديد',done:'تم التسليم',late:'مؤجل',rej:'مرفوض'};
const st={zone:0,cart:{},cat:'الكل',q:'',confirmed:null,pay:'cash',rest:null,form:{n:'',ph:'',ad:'',nt:''}};
function renderRestaurants(){
  $('#restCount').textContent=RESTS.length+' شركاء';
  $('#rests').innerHTML=RESTS.map(r=>`<div class="rest ${st.rest===r.n?'sel':''}" data-rest="${r.n}"><div class="rthumb"><img class="simg" src="${r.img||''}" loading="lazy" decoding="async" width="200" height="200" alt=""></div>
    <b>${r.n}</b><small><span class="rate">★ ${r.r}</span> · ${r.t}</small></div>`).join('');
  $('#rests').querySelectorAll('[data-rest]').forEach(el=>el.onclick=()=>{
    st.rest=(st.rest===el.dataset.rest)?null:el.dataset.rest;
    st.cat='الكل';renderCats();renderRestaurants();renderProducts();renderMenuHead();
    toast(st.rest?('منيو '+st.rest):'كل الشركاء');
  });
}
function renderMenuHead(){
  const mh=$('#menuhead');
  const sel=!!st.rest;
  $('#restHead').hidden=sel;$('#rests').hidden=sel;
  if(!sel){mh.hidden=true;mh.innerHTML='';return;}
  mh.hidden=false;
  mh.innerHTML=`<span>منيو <b>${st.rest}</b></span><button id="clearRest">كل الشركاء ✕</button>`;
  $('#clearRest').onclick=()=>{st.rest=null;renderCats();renderRestaurants();renderProducts();renderMenuHead();};
}
const $=s=>document.querySelector(s);
const money=n=>n.toLocaleString('en-US')+' ج.م';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cartItems=()=>Object.keys(st.cart).map(k=>PRODUCTS.find(p=>p.id==k)).filter(Boolean).map(p=>({...p,q:st.cart[p.id]}));
const subTotal=()=>cartItems().reduce((a,i)=>a+i.p*i.q,0);
const itemsCount=()=>cartItems().reduce((a,i)=>a+i.q,0);

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),1800);}

function resetPaging(){PAGE_N=24;}
function renderCats(){
  const cats=['الكل',...new Set(PRODUCTS.map(p=>p.cat))];
  $('#cats').innerHTML=cats.map(c=>`<button class="cat ${c===st.cat?'on':''}" data-cat="${c}">${c}</button>`).join('');
  $('#cats').querySelectorAll('.cat').forEach(b=>b.onclick=()=>{st.cat=b.dataset.cat;renderCats();renderProducts();});
}
let PAGE_N=24;
function renderProducts(){
  const list=PRODUCTS.filter(p=>(!st.rest||p.c===st.rest)&&(st.cat==='الكل'||p.cat===st.cat)&&(!st.q||p.n.includes(st.q)));
  const shown=list.slice(0,PAGE_N);
  $('#prodCount').textContent=list.length+' صنف';
  $('#products').innerHTML=shown.map(p=>{
    const q=st.cart[p.id]||0;
    return `<div class="pcard">${q?`<span class="qbadge">${q}</span>`:''}
      <div class="thumb"><img class="pimg" src="${p.img}" loading="lazy" decoding="async" width="640" height="640" alt=""></div>
      <div class="pname">${p.n}</div><div class="pcat">${p.c}</div>
      <div class="prow"><span class="price">${money(p.p)}</span><button class="add" data-add="${p.id}">+</button></div></div>`;
  }).join('')||'<div class="empty">مفيش نتايج للبحث ده</div>';
  if(list.length>PAGE_N){
    const rest=list.length-PAGE_N;
    $('#products').insertAdjacentHTML('beforeend',`<div class="morewrap"><button class="morebtn" id="moreProds">شوف ${Math.min(24,rest)} كمان · فاضل ${rest}</button></div>`);
    const mb=$('#moreProds');if(mb)mb.onclick=()=>{PAGE_N+=24;renderProducts();};
  }
  $('#products').querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addToCart(+b.dataset.add));
  if(!window.__feedMarked){window.__feedMarked=1;try{performance.mark('feed-ready');}catch(e){}}
}
function addToCart(id){
  st.cart[id]=(st.cart[id]||0)+1;
  const p=PRODUCTS.find(x=>x.id===id);
  toast('اتضاف: '+p.n);
  renderProducts();renderCartBar();if($('#sheet').classList.contains('on'))renderSheet();
}
function renderCartBar(){
  const c=itemsCount();
  $('#cartCount').textContent=c?`${c} أصناف في السلة`:'السلة فاضية';
  $('#cartSub').textContent=c?'كمّل طلبك':'اختار حاجة تبدأ';
  $('#cartTotal').textContent=money(subTotal());
}
function renderSheet(){
  const body=$('#sheetBody');
  if(st.confirmed){
    const c=st.confirmed;
    body.innerHTML=`<div class="done"><div class="ok">✓</div><h3>تم استلام طلبك</h3>
      <p>رقم الطلب ${c.no} · ${money(c.total)} · ${c.pay==='cash'?'كاش عند الاستلام':'مدفوع أونلاين'}</p>
      <div class="osum">
        <div><span>الاسم</span><b>${esc(c.n)}</b></div>
        <div><span>الموبايل</span><b>${esc(c.ph)}</b></div>
        <div><span>العنوان</span><b>${esc(c.ad)}</b></div>
        ${c.lm?`<div><span>علامة مميزة</span><b>${esc(c.lm)}</b></div>`:''}
        ${c.nt?`<div><span>ملاحظات</span><b>${esc(c.nt)}</b></div>`:''}
      </div>
      <div class="osum">
        <div><span>الشحن</span><b>${money(c.fee||0)}</b></div>
        <div><span>الحالة</span><b id="confSt">${CSTL[(ORDERS.find(o=>String(o.id)===String(c.no))||{}).st]||'تم استلام طلبك'}</b></div>
      </div>
      <div class="sync">✓ الطلب وصل للوحة التحكم وتطبيق المندوب</div>
      <button class="confirm" id="goMyOrders" style="margin-top:10px">تتبّع الطلب في «طلباتي»</button></div>
      <div class="track">
        <div class="tstep on"><span class="tdot"></span><div><b>تم استلام الطلب</b><small>دلوقتي · ${c.no}</small></div></div>
        <div class="tstep"><span class="tdot"></span><div><b>جاري التجهيز</b><small>المتجر بيجهّز طلبك</small></div></div>
        <div class="tstep"><span class="tdot"></span><div><b>مع المندوب</b><small>${c.courier} · في الطريق ليك</small></div></div>
        <div class="tstep"><span class="tdot"></span><div><b>اتسلّم</b><small>${c.pay==='cash'?'الدفع كاش عند الاستلام':'مدفوع أونلاين'}</small></div></div>
      </div>
      <button class="confirm" id="newOrder">طلب جديد</button>`;
    $('#newOrder').onclick=()=>{st.cart={};st.confirmed=null;closeSheet();renderProducts();renderCartBar();};
    {const g=$('#goMyOrders');if(g)g.onclick=()=>{closeSheet();openMyOrders();};}
    return;
  }
  const items=cartItems();
  if(!items.length){body.innerHTML='<div class="empty">السلة فاضية، ضيف أصناف الأول</div>';return;}
  const f=st.form, zone0=ZONES[st.zone], fee=shipFee(zone0), total=subTotal()+fee;
  body.innerHTML=items.map(i=>`<div class="ci"><span class="th">${i.e}</span>
      <div class="nm">${i.n}<small>${money(i.p)} × ${i.q}</small></div>
      <div class="qty"><button data-minus="${i.id}">−</button><b>${i.q}</b><button data-plus="${i.id}">+</button></div></div>`).join('')
    +`<div class="frm">
        <div class="frm-h">بيانات التوصيل</div>
        <label class="fld"><span>الاسم (اختياري)</span><input id="fName" type="text" autocomplete="name" placeholder="اسمك بالكامل" value="${esc(f.n)}"></label>
        <label class="fld"><span>رقم موبايل للتواصل (اختياري)</span><input id="fPhone" type="tel" inputmode="numeric" maxlength="11" autocomplete="tel" placeholder="01xxxxxxxxx" value="${esc(f.ph)}"></label>
        <label class="fld"><span>العنوان (10 حروف على الأقل)</span><input id="fAddr" type="text" autocomplete="street-address" placeholder="الشارع، رقم العمارة، الدور" value="${esc(f.ad)}"></label>
        <label class="fld"><span>علامة مميزة (قريبة من العنوان)</span><input id="fLm" type="text" placeholder="مثال: جنب صيدلية الأمل، قدام مسجد النور" value="${esc(f.lm||'')}"></label>
        <label class="fld"><span>ملاحظات على الطلب (اختياري)</span><input id="fNote" type="text" placeholder="مثال: الجرس مش شغال، كلمني قبل الوصول" value="${esc(f.nt)}"></label>
        <div class="locpick">
          <div class="lp-h"><b>📍 موقعك على الخريطة (اختياري)</b><span>يساعد المندوب يوصلك أسرع</span></div>
          ${(f.lat!=null)?`<div class="lp-set">تم تحديد الموقع · ${esc(f.lbl||'')}<button type="button" class="lp-c" id="clearLoc">مسح</button></div>`:`<button type="button" class="lp-btn" id="pickLoc">حدّد موقعك على الخريطة</button>`}
          <div id="locBox" hidden>
            <div id="pickMap" class="pickmap"></div>
            <div class="lp-row"><button type="button" id="useMyPos">📍 موقعي الحالي</button><button type="button" id="closeLoc">تم</button></div>
            <div id="locTxt" class="lp-txt">دوس على الخريطة تحدّد مكانك أو اسحب الدبوس</div>
          </div>
        </div>
        <div class="err" id="fErr" hidden></div>
      </div>
      <div class="selwrap"><span>منطقة التوصيل</span><select id="zoneSel">${ZONES.map((z,i)=>`<option value="${i}" ${i===st.zone?'selected':''}>${z.n} · ${shipFee(z)} ج.م</option>`).join('')}</select></div>
      <div class="payopts">
        <div class="payopt ${st.pay==='cash'?'on':''}" data-pay="cash"><span class="dot"></span><div>كاش عند الاستلام<small>المندوب بيحصّل المبلغ</small></div></div>
        <div class="payopt ${st.pay==='online'?'on':''}" data-pay="online"><span class="dot"></span><div>دفع أونلاين<small>فوري أو كارت</small></div></div>
      </div>
      <div class="tot"><span>المنتجات</span><span>${money(subTotal())}</span></div>
      <div class="tot"><span id="feeLbl">${shipLabel(zone0)}</span><span id="feeVal">${money(fee)}</span></div>
      <div class="tot big"><span>الإجمالي</span><span id="totVal">${money(total)}</span></div>
      <div class="datacheck">
        <div class="dc-h">بياناتك صحيحة؟</div>
        <div class="dc-txt">راجع الاسم والموبايل والعنوان فوق. لو في حاجة غلط عدّلها الأول، وأي تعديل بيتحفظ في حسابك للأوردر الجاي.</div>
        <button type="button" class="dc-ok" id="dcOk" ${st.dataOk?'hidden':''}>✅ أيوه، البيانات صحيحة</button>
        <div class="dc-done" id="dcState" ${st.dataOk?'':'hidden'}>✅ تمام · البيانات متأكدة — تقدر تأكد الطلب</div>
      </div>
      <button class="confirm" id="doConfirm" ${st.dataOk?'':'disabled'}>تأكيد الطلب · ${st.pay==='cash'?'كاش عند الاستلام':'دفع أونلاين'}</button>`;
  const bind=(sel,k)=>{const el=$(sel);el.oninput=()=>{st.form[k]=el.value;const e=$('#fErr');if(e)e.hidden=true;};};
  bind('#fName','n');bind('#fPhone','ph');bind('#fAddr','ad');bind('#fNote','nt');bind('#fLm','lm');
  {const okb=$('#dcOk'),stt=$('#dcState'),cb=$('#doConfirm');
   const setOk=v=>{st.dataOk=v;if(okb)okb.hidden=v;if(stt)stt.hidden=!v;if(cb){cb.disabled=!v;cb.style.opacity=v?'':' .55';}};
   if(okb)okb.onclick=()=>setOk(true);
   ['#fName','#fPhone','#fAddr'].forEach(sel=>{const el=$(sel);if(el){const prev=el.oninput;el.oninput=()=>{prev&&prev();if(st.dataOk)setOk(false);};}});
  }
  {const b=$('#pickLoc');if(b)b.onclick=()=>openPickMap();}
  {const b=$('#useMyPos');if(b)b.onclick=()=>{try{navigator.geolocation.getCurrentPosition(function(p){setPick(p.coords.latitude,p.coords.longitude);},function(){toast('مش قادر أجيب موقعك، دوس على الخريطة');});}catch(e){}};}
  {const b=$('#closeLoc');if(b)b.onclick=()=>{const bx=$('#locBox');if(bx)bx.hidden=true;renderSheet();};}
  {const b=$('#clearLoc');if(b)b.onclick=()=>clearPick();}
  body.querySelectorAll('[data-pay]').forEach(el=>el.onclick=()=>{
    st.pay=el.dataset.pay;
    body.querySelectorAll('[data-pay]').forEach(x=>x.classList.toggle('on',x.dataset.pay===st.pay));
    $('#doConfirm').textContent='تأكيد الطلب · '+(st.pay==='cash'?'كاش عند الاستلام':'دفع أونلاين');
  });
  body.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>{st.cart[b.dataset.plus]++;renderProducts();renderCartBar();renderSheet();});
  body.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.minus;st.cart[k]--;if(st.cart[k]<=0)delete st.cart[k];
    renderProducts();renderCartBar();renderSheet();});
  $('#zoneSel').onchange=e=>{
    st.zone=+e.target.value;const nf=shipFee(ZONES[st.zone]);
    $('#feeLbl').textContent=shipLabel(ZONES[st.zone]);
    $('#feeVal').textContent=money(nf);
    $('#totVal').textContent=money(subTotal()+nf);
    toast('التوصيل لـ '+ZONES[st.zone].n+' · '+nf+' ج.م');
  };
  $('#doConfirm').onclick=async()=>{
    const nm=(st.form.n||'').trim(), ph=(st.form.ph||'').replace(/\D/g,''), ad=(st.form.ad||'').trim(), lm=(st.form.lm||'').trim();
    /* القاعدة الوحيدة اللي بتمنع التأكيد: العنوان 10 حروف على الأقل. الباقي كله اختياري. */
    if(ad.length<10){
      const e=$('#fErr');e.textContent='العنوان لازم 10 حروف على الأقل — اكتب الشارع ورقم العمارة والدور';e.hidden=false;
      const tgt=$('#fAddr');if(tgt)tgt.focus();return;
    }
    if(!st.dataOk){const e=$('#fErr');e.textContent='راجع بياناتك ودوس «أيوه، البيانات صحيحة» الأول';e.hidden=false;return;}
    /* أي تعديل في البيانات بيتحفظ في حساب العميل عشان الأوردر الجاي */
    try{
      if(typeof ME!=='undefined'&&ME&&ME.role==='customer'&&typeof DB!=='undefined'&&DB){
        const pr=ME.profile||{n:'',ph:'',ad:''};
        if((nm&&nm!==pr.n)||(ph&&ph!==pr.ph)||(ad&&ad!==pr.ad)){
          ME.profile={n:nm||pr.n,ph:ph||pr.ph,ad:ad||pr.ad};
          DB.rpc('upsert_my_customer',{p_name:ME.profile.n,p_phone:ME.profile.ph,p_address:ME.profile.ad}).then(()=>{}).catch(()=>{});
        }
      }
    }catch(e){}
    const nmFinal=nm.length>=2?nm:((ME&&ME.name&&String(ME.name).trim().length>=2)?String(ME.name).trim():'عميل');
    const items2=cartItems(), z=ZONES[st.zone], tt=subTotal()+shipFee(z);
    let num=(typeof newOrderId==='function')?newOrderId():String(Date.now()).slice(-6);
    const restName=items2.length?items2[0].c:'طلب';
    /* رقم التواصل على الأوردر حر: اللي العميل كتبه، ولو فاضي نستخدم رقم حسابه. مفيش أي شرط عليه. */
    const lp=(ph&&ph.length>=6)?ph:((typeof ME!=='undefined'&&ME&&ME.role==='customer')?ME.phone:'');
    const ord={id:num,n:nmFinal,ph:lp,r:restName,a:z.n+' · '+ad+(lm?' · علامة مميزة: '+lm:''),z:z.n,amt:tt,fee:shipFee(z),pay:(st.pay==='cash'?'كاش':'أونلاين'),st:'new',cr:'',nt:((st.form.nt||'').trim()+(ph&&lp!==ph?' · رقم للتواصل: '+ph:'')).trim(),settled:false,ts:Date.now(),lat:(st.form.lat!=null?+st.form.lat:null),lng:(st.form.lng!=null?+st.form.lng:null),lblr:(st.form.lbl||''),items:items2.map(i=>({id:i.id,n:i.n,q:i.q,p:i.p}))};
    const btn=$('#doConfirm');
    if(btn&&btn.dataset.busy)return;
    if(btn){btn.dataset.busy='1';btn.textContent='جاري إرسال الطلب…';}
    let sent=true,insErr=null;
    if(typeof dbIns==='function'){
      try{
        let r=await dbIns('orders',orderRow(ord));
        if(r&&r.error&&/duplicate key/i.test(String(r.error.message||''))){
          num=(typeof newOrderId==='function')?newOrderId():String(Date.now()).slice(-6);
          ord.id=num;
          r=await dbIns('orders',orderRow(ord));
        }
        if(r&&r.error){insErr=r.error;sent=false;}
      }catch(e){sent=false;insErr=e;}
    }
    if(!sent){
      if(btn){delete btn.dataset.busy;btn.textContent='تأكيد الطلب';}
      const raw=String((insErr&&(insErr.message||insErr.error_description||insErr.name))||'');
      let why='تعذّر إرسال الطلب. اتأكد من الاتصال وحاول تاني، سلتك زي ما هي.';
      if(/row-level security|policy/i.test(raw))why='الطلب اترفض: لازم تكون داخل بحساب قبل ما تأكد الطلب. اعمل دخول وكرر، سلتك زي ما هي.';
      else if(/duplicate key/i.test(raw))why='حصل تكرار في رقم الأوردر. اضغط «تأكيد الطلب» تاني.';
      else if(/jwt|token|expired|not authenticated/i.test(raw))why='جلستك انتهت. اعمل دخول تاني وكرر الطلب، وسلتك زي ما هي.';
      else if(/fetch|network|failed|timeout|offline/i.test(raw))why='النت قطع. اتأكد من الإنترنت وحاول تاني، سلتك زي ما هي.';
      const e=$('#fErr');e.textContent=why;e.hidden=false;
      toast('الطلب مابعتش، حاول تاني');
      try{console.warn('order insert rejected:',raw);}catch(_){}
      return;
    }
    ORDERS.unshift(ord);
    AROWS.unshift({id:num,c:nmFinal,ph:ph,z:z.n,d:'لم يُوزّع',amt:tt,st:'جديد',k:'new'});
    let cu=CUSTOMERS.find(x=>x.ph===ph);
    /* بيانات الحساب بقت محصورة: العميل بيحفظ صفه هو بس عن طريق دالة السيرفر، مش بيقرأ أو يعدّل صفوف حد تاني. */
    if(!cu){cu={id:Date.now(),n:nm,ph:ph};CUSTOMERS.push(cu);}
    if(typeof DB!=='undefined'&&DB&&DB.rpc){try{DB.rpc('upsert_my_customer',{p_name:nm,p_phone:ph});}catch(e){}}
    st.cart={};
    st.confirmed={no:num,total:tt,fee:shipFee(z),zone:z.n,courier:'',pay:st.pay,n:nmFinal,ph:(lp||ph),ad:z.n+' · '+ad,lm:lm,nt:(st.form.nt||'').trim()};
    if(btn)delete btn.dataset.busy;
    renderSheet();renderCartBar();renderProducts();renderCourier();if(typeof renderAdmin==='function')renderAdmin();
    toast('تم تأكيد الطلب ✓');
    if(typeof syncLoad==='function')syncLoad().then(()=>{renderMyOrders();}).catch(()=>{});
  };
}
function openSheet(){
  var sh=document.getElementById('sheet');
  try{sh.classList.add('on');}catch(e){}
  try{renderSheet();}catch(e){console.warn('renderSheet',e);}
  var ok=false;
  try{if(typeof sh.showModal==='function'){if(!sh.open)sh.showModal();ok=sh.open;}}catch(e){console.warn('showModal',e);}
  if(!ok){sh.classList.add('fb');try{sh.setAttribute('open','');}catch(e){}document.body.classList.add('lock');}
  try{var bd=document.getElementById('sheetBody');if(bd)bd.scrollTop=0;}catch(e){}
}
function closeSheet(){
  var sh=document.getElementById('sheet');
  try{if(typeof sh.close==='function'&&sh.open)sh.close();}catch(e){}
  try{sh.removeAttribute('open');sh.classList.remove('on','fb');document.body.classList.remove('lock','co-open');}catch(e){}
}

const dayKey=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());};
function myClosing(){
  const myC=(typeof ME!=='undefined'&&ME&&ME.courier)?ME.courier:'';
  const day=dayKey();
  return (typeof CLOSINGS!=='undefined'?CLOSINGS:[]).find(c=>c.courier===myC&&c.day===day)||null;
}
function courierDayFigures(){
  const myC=(typeof ME!=='undefined'&&ME&&ME.courier)?ME.courier:'';
  const cl0=myClosing(), cut0=cl0?new Date(cl0.closedAt||0).getTime():0;
  const today=ORDERS.filter(o=>o.cr===myC&&isToday(o)&&(o.ts||0)>cut0&&o.st!=='cancel'&&o.st!=='rej');
  const done=today.filter(o=>o.st==='done');
  const cash=done.filter(o=>o.pay==='كاش').reduce((a,o)=>a+(o.amt||0),0);
  const comm=commTotal(done);
  return {orders:today.length,delivered:done.length,cash:cash,commission:comm,net:cash-comm};
}
function courierClose(){
  const f=courierDayFigures(), cl=myClosing();
  const row=(l,v,cls)=>`<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)"><span>${l}</span><b class="${cls||''}">${v}</b></div>`;
  const use=cl?{orders:cl.orders,delivered:cl.delivered,cash:cl.cash,commission:cl.commission,net:cl.total}:f;
  openModal(`<div class="m-h"><b>🧾 تقفيلة يوم ${dayKey()}</b><button class="x" onclick="closeModal()">✕</button></div>
    <div style="margin-top:6px">
      ${row('أوردرات النهاردة',use.orders)}
      ${row('اتسلّم',use.delivered)}
      ${row('كاش محصّل',money(use.cash))}
      ${row('عمولتي',money(use.commission),'c')}
      ${row('الصافي اللي عليّا للشركة',money(use.net),'t')}
    </div>
    <p class="mp" style="margin-top:12px">${cl?'✅ التقفيلة اتقفلت من الإدارة · '+new Date(cl.closedAt||'').toLocaleString('ar-EG')+' — أرقام اليوم ثابتة ومش بتتغير.':'⏳ لسه مستنية تقفيل الإدارة. الأرقام دي بتتحسب من أوردراتك النهاردة بس.'}</p>
    <div class="m-acts"><button class="mbtn" onclick="closeModal()">تمام</button></div>`);
}
function renderCourier(){
  /* أرقام المندوب = أوردراته هو بس، النهاردة بس، من نفس مصدر الحسابات (commOf) */
  const myC=(typeof ME!=='undefined'&&ME&&ME.courier)?ME.courier:'';
  const mine=myC?ORDERS.filter(o=>o.cr===myC):ORDERS;
  /* بعد ما الإدارة تقفل اليوم، شاشة المندوب بتفضى وتبدأ يوم جديد؛ الأوردرات نفسها بتفضل في سجلات الإدارة */
  const cl=myClosing();
  const cut=cl?new Date(cl.closedAt||0).getTime():0;
  const today=mine.filter(o=>isToday(o)&&(o.ts||0)>cut);
  const done=today.filter(o=>o.st==='done');
  const coll=done.filter(o=>o.pay==='كاش').reduce((a,o)=>a+(o.amt||0),0);
  $('#cKpis').innerHTML=[
    ['أوردرات النهاردة',today.length,''],
    ['اتسلّم',done.length,'t'],
    ['التحصيل (كاش)',money(coll),'t'],
    ['عمولتي',money(commTotal(done)),'c']
  ].map(([l,v,c])=>`<div class="kpi ${c}"><small>${l}</small><b>${v}</b></div>`).join('');
  const openN=today.filter(o=>o.st==='new'||o.st==='assigned'||o.st==='onway').length;
  $('#cOpen').textContent=openN+' مستنيين التسليم · '+done.length+' متحلّين';
  const ob=$('#kOnline');
  if(ob){
    const row=(typeof myCourierRow==='function')?myCourierRow():null;
    const on=!!(row&&row.on);
    ob.textContent=on?'● متاح':'○ مش متاح';
    ob.className='chip '+(on?'live':'off');
    ob.dataset.bound='1';
    ob.onclick=()=>{if(typeof setOnline==='function')setOnline(!on);};
    var cb=document.getElementById('kClose');
    if(cb)cb.onclick=()=>{try{courierClose();}catch(e){toast('مش قادرين نفتح التقفيلة دلوقتي');}};
    /* الموقع اختياري: المفتاح شغال من غيره. بنوضّح بس إن الخريطة مش هتشتغل */
    (function(){
      var why=document.getElementById('kOnlineWhy');
      if(!why){why=document.createElement('div');why.id='kOnlineWhy';why.className='kwhy';ob.parentNode.insertBefore(why,ob.nextSibling);}
      why.hidden=true;why.textContent='';
      if(!on)return;
      if(!navigator.geolocation||!navigator.permissions||!navigator.permissions.query)return;
      navigator.permissions.query({name:'geolocation'}).then(function(p){
        if(p.state==='denied'||p.state==='prompt'){
          why.textContent='الموقع مقفول — العميل مش هيشوفك على الخريطة. الأوردرات شغالة عادي.';
          why.hidden=false;
        }
      }).catch(function(){});
    })();
  }
  $('#cOrders').innerHTML=today.map(o=>`
    <div class="ocard is-${o.st}">
      <div class="oh"><span class="oid">أوردر رقم ${o.id}</span><span class="st ${o.st}">${STLBL[o.st]}</span></div>
      <div class="oname">${o.n}</div>
      <div class="ostops"><span>🏪 استلام من: ${o.r}</span><span>🏠 تسليم: ${o.a}</span>${o.ph?`<span>📞 ${o.ph}</span>`:''}<span>💵 ${o.pay} · ${money(o.amt)}</span>${o.st==='done'?`<span>🧾 عمولتك: ${money(commOf(o))}</span>`:''}${(o.lat!=null&&o.lng!=null)?`<span>📍 ${(+o.lat).toFixed(5)}, ${(+o.lng).toFixed(5)} · <a href="https://www.openstreetmap.org/?mlat=${o.lat}&mlon=${o.lng}#map=17/${o.lat}/${o.lng}" target="_blank" style="color:#e8b944">ملاحة</a></span>`:''}</div>
      <div class="ofoot"><span class="amt">${money(o.amt)}</span>
        <div class="acts">${(o.st==='new'||o.st==='assigned')?`<button class="go" data-st="onway" data-id="${o.id}">🛵 بدء التوصيل</button>`:''}<button class="ok" data-st="done" data-id="${o.id}">تم التسليم</button>
        <button class="wa" data-st="late" data-id="${o.id}">تأجيل</button>
        <button class="no" data-st="rej" data-id="${o.id}">رفض</button></div></div></div>`).join('');
  $('#cOrders').querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{
    const o=ORDERS.find(x=>x.id===b.dataset.id);if(!o)return;o.st=b.dataset.st;
    if(typeof dbUpd==='function')dbUpd('orders',{id:String(o.id)},{status:o.st});
    if(typeof startShare==='function'){
      if(o.st==='onway')startShare(o.id,true);
      else if(!ORDERS.some(x=>x.st==='onway'))stopShare();
    }
    toast('أوردر #'+o.id+' · '+STLBL[o.st]);renderCourier();if(typeof renderAdmin==='function')renderAdmin();});
}
/* renderAdmin lives in admin.js */
const auth={customer:false,courier:false,admin:false};
function show(v){
  const dash=v==='admin-dash';
  const view=dash?'admin':v;
  const key=(v==='clogin'?'customer':(v==='klogin'?'courier':view));
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.view===key));
  document.querySelectorAll('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+view));
  if(view==='admin'){$('#adminLogin').hidden=dash;$('#adminPanel').hidden=!dash;if(dash&&typeof renderAdmin==='function')renderAdmin();}
  if(location.hash!=='#'+v)history.replaceState(null,'','#'+v);
}
/* ---- حارس التوجيه: الحساب هو اللي بيحدد الشاشة، مش التاب ----
   أي صفحة بتتفتح والدخول شغال: لو الشاشة الحالية مش من شاشات الدور، نروح لشاشة الدور. */
const ROLE_VIEWS={customer:['v-customer','v-myorders'],courier:['v-courier'],admin:['v-admin-dash']};
function guardRoute(){
  try{
    if(typeof ME==='undefined'||!ME)return false;
    const cur=(document.querySelector('.view.on')||{}).id||'';
    const ok=(ROLE_VIEWS[ME.role]||[]).includes(cur);
    if(!ok){show(ROLE_VIEW[ME.role]);return true;}
  }catch(e){}
  return false;
}
window.addEventListener('hashchange',()=>{setTimeout(guardRoute,0);});
/* دخول الإدارة من أي شاشة دخول (عميل أو مندوب) — من غير تاب ظاهر للناس */
(function(){const b=$('#admBack');if(b)b.onclick=()=>show('customer');})();
function goto(v){
  if(v==='customer'&&!auth.customer)v='clogin';
  if(v==='courier'&&!auth.courier)v='klogin';
  if(v==='admin-dash'&&!auth.admin)v='admin';
  if(v==='myorders'&&!auth.customer)v='clogin';
  show(v);
}
/* إنشاء حساب عميل جديد */
(function(){
  const box=$('#signupBox'),show=()=>{box.hidden=false;$('#showSignup').hidden=true;},
        hide=()=>{box.hidden=true;$('#showSignup').hidden=false;};
  const sb=$('#showSignup');if(sb)sb.onclick=show;
  const hb=$('#hideSignup');if(hb)hb.onclick=hide;
  const db=$('#doSignup');
  if(db)db.onclick=async()=>{
    const nm=$('#sName').value.trim(),u=$('#sUser').value.trim(),pw=$('#sPass').value,
          phv=$('#sPhone').value.replace(/\s/g,''),adv=$('#sAddr').value.trim();
    const e=$('#sErr');const bad=m=>{e.textContent=m;e.hidden=false;};
    e.hidden=true;
    if(nm.length<2)return bad('اكتب اسمك');
    if(u.length<3)return bad('اكتب رقم موبايلك أو إيميلك');
    if(pw.length<6)return bad('كلمة السر 6 حروف على الأقل');
    if(phv&&!/^01\d{9}$/.test(phv))return bad('رقم الموبايل لازم 11 رقم ويبدأ بـ 01');
    db.disabled=true;const lbl=db.textContent;db.textContent='جاري الإنشاء…';
    const res=await appSignup(u,pw,nm,phv,adv);
    db.disabled=false;db.textContent=lbl;
    if(!res||res.error)bad(res&&res.error?res.error:'مش قادرين ننشئ الحساب دلوقتي · جرّب تاني');
  };
})();
/* دخول موحّد: اسم المستخدم (موبايل أو إيميل) + كلمة السر — والدور بيتحدد من الحساب */
$('#cLogin').onclick=()=>{
  const u=$('#cUser').value.trim(), pw=$('#cPass').value;
  if(u.length<3){toast('اكتب اسم المستخدم');return;}
  if(!pw){toast('اكتب كلمة السر');return;}
  appLogin('customer',u,pw,true);
};
$('#kLogin').onclick=()=>{
  const u=$('#kUser').value.trim(), pw=$('#kPass').value;
  if(u.length<3){toast('اكتب اسم المستخدم');return;}
  if(!pw){toast('اكتب كلمة السر');return;}
  appLogin('courier',u,pw,false);
};
$('#doLogin').onclick=()=>{
  const em=$('#aEmail').value.trim().toLowerCase(), pw=$('#aPass').value;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast('اكتب البريد الإلكتروني');return;}
  if(pw.length<6){toast('كلمة السر 6 حروف على الأقل');return;}
  appLogin('admin',em,pw,false);
};
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>goto(t.dataset.view));
$('#q').oninput=e=>{st.q=e.target.value.trim();renderProducts();};
$('#locBtn').onclick=()=>{st.zone=(st.zone+1)%ZONES.length;$('#locName').textContent=ZONES[st.zone].n;toast('منطقتك: '+ZONES[st.zone].n+' · التوصيل '+ZONES[st.zone].f+' ج.م');};
$('#openCart').onclick=openSheet;
{const ob=document.getElementById('openBar');if(ob)ob.onclick=openSheet;}
$('#closeCart').onclick=closeSheet;
{const b=document.getElementById('myOrdersBtn');if(b)b.onclick=()=>openMyOrders();}
{const b=document.getElementById('moBack');if(b)b.onclick=()=>goto('customer');}
document.querySelectorAll('.roleseg .rs').forEach(b=>b.onclick=()=>show(b.dataset.go));
{const sh=document.getElementById('sheet');sh.addEventListener('cancel',function(){closeSheet();});sh.addEventListener('click',function(e){if(e.target===sh)closeSheet();});}
const h0=location.hash;
const isWelcome=false;
const cartDemo=(h0==='#cart');
const doneDemo=(h0==='#done');
const menuDemo=(h0==='#menu');
if(cartDemo||doneDemo){st.cart={1:1,2:1,6:1};}
if(menuDemo){st.rest='مطعم البرنس';}
/* رسالة ترحيب مؤقتة فوق شاشة الدخول، مش بتمنع أي تفاعل تحتها */
(function(){
  const w=document.getElementById('welcomeNote');
  if(!w)return;
  w.hidden=false;
  requestAnimationFrame(()=>w.classList.add('on'));
  setTimeout(()=>{w.classList.remove('on');setTimeout(()=>{w.hidden=true;},700);},5000);
})();
renderRestaurants();renderCats();renderProducts();renderMenuHead();renderCartBar();renderCourier();if(typeof renderAdmin==='function')renderAdmin();
goto((cartDemo||doneDemo||menuDemo)?'customer':(h0?h0.slice(1):'clogin'));
if(cartDemo||doneDemo){renderCartBar();renderProducts();openSheet();}
if(doneDemo){st.confirmed={no:'1058',total:465,courier:'أحمد سمير',pay:'cash'};renderSheet();}

/* logout */
async function logout(role){
  try{closeSheet();}catch(e){}
  try{closeModal&&closeModal();}catch(e){}
  try{if(typeof authSignOut==='function')await authSignOut();}catch(e){}
  auth[role]=false;
  if(typeof st!=='undefined')st.confirmed=null;
  show(role==='courier'?'klogin':'clogin');
  toast('تم تسجيل الخروج');
}
function bindLogout(){
  const m={cLogout:'customer',kLogout:'courier',aLogout:'admin'};
  Object.keys(m).forEach(id=>{const b=document.getElementById(id);if(b)b.onclick=()=>logout(m[id]);});
}
bindLogout();


/* ===== طلباتي (العميل) ===== */
const CSTL={new:'تم استلام طلبك',assigned:'تم قبول الطلب',onway:'مع المندوب',done:'تم التسليم',cancel:'ملغي',rej:'ملغي',late:'متأخر'};
function fmtWhen(ts){try{return new Date(ts||Date.now()).toLocaleString('ar-EG',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}}
function payLbl(v){return (v==='كاش'||v==='cash')?'كاش عند الاستلام':'مدفوع أونلاين';}
function myOrders(){
  if(typeof ME==='undefined'||!ME)return [];
  /* صاحب الأوردر = نفس الحساب (user_id)، أو نفس رقم الموبايل، أو رقمه متسجل في ملاحظات الأوردر */
  const ph=ME.phone||'',uid=ME.uid||'';
  return ORDERS.filter(o=>o.st!=='done'&&((uid&&o.uid&&String(o.uid)===String(uid))
    ||(ph&&o.ph===ph)
    ||(ph&&(o.nt||'').indexOf(ph)>=0))).slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
}
function activeMyOrder(){
  const l=myOrders();
  return l.find(o=>o.st==='onway')||l.find(o=>o.st==='assigned')||null;
}
let MOM=null,MOK=null,MOCK=null,MOKEY='';
function renderMyTrack(){
  const box=$('#myTrack');if(!box)return;
  const o=activeMyOrder();
  if(!o||!o.cr){box.hidden=true;box.innerHTML='';MOM=null;MOK=null;MOCK=null;MOKEY='';return;}
  const key=String(o.id)+'|'+o.cr;
  const loc=LOCS.find(l=>l.courier===o.cr);
  const fresh=!!(loc&&(Date.now()-new Date(loc.updated_at||0).getTime())<10*60000);
  const cou=(typeof COURIERS!=='undefined'?COURIERS:[]).find(c=>c.n===o.cr)||{};
  if(key!==MOKEY){
    box.hidden=false;
    box.innerHTML='<div class="trackbox">'
      +'<div class="tb-h"><b>🛵 المندوب في الطريق ليك</b><span>أوردر #'+esc(String(o.id))+'</span></div>'
      +'<div id="moTrackMap" class="tb-map"></div>'
      +'<div class="tb-f"><span>المندوب: <b>'+esc(o.cr)+'</b></span>'
      +(cou.ph?'<a class="callbtn" href="tel:'+esc(cou.ph)+'">📞 '+esc(cou.ph)+'</a>':'<span class="tb-s">📞 رقم المندوب في تطبيق المندوب</span>')
      +'</div>'
      +'<div class="tb-n" id="moTrackNote">'+(fresh?'بيتحرك ناحيتك · بيتحدّث تلقائي':'لسه بيحدّد موقعه')+'</div>'
      +'</div>';
    MOKEY=key;MOK=null;MOCK=null;MOM=null;
    if(window.L)MOM=mkMap('moTrackMap');
  }else{
    const n=$('#moTrackNote');if(n)n.textContent=fresh?'بيتحرك ناحيتك · بيتحدّث تلقائي':'لسه بيحدّد موقعه';
  }
  if(!window.L||!MOM)return;
  setTimeout(function(){try{MOM.invalidateSize();}catch(e){}},60);
  if(!fresh)return;
  const ll=[loc.lat,loc.lng];
  if(!MOK)MOK=L.marker(ll,{icon:mk()}).addTo(MOM).bindTooltip(o.cr);
  else MOK.setLatLng(ll);
  const home=(o.lat!=null&&o.lng!=null)?[+o.lat,+o.lng]:window.MYPOS;
  if(home){
    if(!MOCK)MOCK=L.marker(home,{icon:mkHome()}).addTo(MOM).bindTooltip('انت هنا');
    else MOCK.setLatLng(home);
  }
  if(!MOM._fit){
    const pts=[ll].concat(home?[home]:[]);
    try{MOM.fitBounds(pts,{maxZoom:16,padding:[40,40]});}catch(e){MOM.setView(ll,15);}
    MOM._fit=1;
  }
}
const mkHome=()=>window.L&&L.divIcon({className:'mkh',html:'🏠',iconSize:[30,30],iconAnchor:[15,15]});
function renderMyOrders(){
  const el=$('#myOrders');if(!el)return;
  const list=myOrders();
  if(!list.length){el.innerHTML='<div class="empty">لسه مفيش طلبات. اطلب من الصفحة الرئيسية.</div>';renderMyTrack();return;}
  el.innerHTML=list.map(function(o){
    const st=o.st||'new';
    return '<div class="moc" data-mo="1">'
      +'<div class="moc-h"><b>طلب رقم '+esc(String(o.id))+'</b><span class="cst st-'+esc(st)+'">'+(CSTL[st]||'تم استلام طلبك')+'</span></div>'
      +'<div class="moc-m">'+fmtWhen(o.ts)+' · '+money(o.amt)+' · '+payLbl(o.pay)+'</div>'
      +'<div class="moc-d">'+esc(o.r||'')+' · '+esc(o.a||'')+'</div>'
      +'<div class="moc-x" hidden>'
      +'<div><span>الاسم</span><b>'+esc(o.n||'')+'</b></div>'
      +'<div><span>الموبايل</span><b>'+esc(o.ph||'')+'</b></div>'
      +'<div><span>العنوان</span><b>'+esc(o.a||'')+'</b></div>'
      +'<div><span>الشحن</span><b>'+money(o.fee||0)+'</b></div>'
      +'<div><span>الإجمالي</span><b>'+money(o.amt)+'</b></div>'
      +'<div><span>المندوب</span><b>'+esc(o.cr||'لسه بيتوزّع')+'</b></div>'
      +(o.nt?'<div><span>ملاحظات</span><b>'+esc(o.nt)+'</b></div>':'')
      +'</div></div>';
  }).join('');
  el.querySelectorAll('[data-mo]').forEach(function(c){c.onclick=function(){const x=c.querySelector('.moc-x');if(x)x.hidden=!x.hidden;};});
  renderMyTrack();
}
function askMyPos(){
  try{
    if(window.MYPOS||!navigator.geolocation)return;
    navigator.geolocation.getCurrentPosition(function(p){
      window.MYPOS=[p.coords.latitude,p.coords.longitude];renderMyTrack();
    },function(){},{enableHighAccuracy:false,timeout:8000,maximumAge:60000});
  }catch(e){}
}
function openMyOrders(){renderMyOrders();show('myorders');askMyPos();if(typeof syncLoad==='function')syncLoad().then(renderMyOrders).catch(function(){});}
let MYORD_CH=null,MYORD_T=null;
function watchMyOrders(){
  if(typeof DB==='undefined'||!DB||typeof ME==='undefined'||!ME)return;
  const refresh=function(){if(typeof syncLoad==='function')syncLoad().then(function(){renderMyOrders();if(st.confirmed)renderSheet();}).catch(function(){});};
  try{if(!MYORD_CH){MYORD_CH=DB.channel('w-myord').on('postgres_changes',{event:'*',schema:'public',table:'orders'},refresh).subscribe();}}catch(e){}
  if(!MYORD_T){MYORD_T=setInterval(function(){if(typeof ME==='undefined'||!ME||ME.role!=='customer')return;refresh();},20000);}
}

/* ===== اختيار الموقع (اختياري) ===== */
let PMAP=null, PMARK=null;
function locLabelFrom(lat,lng){ return lat.toFixed(5)+','+lng.toFixed(5); }
function openPickMap(){
  const box=$('#locBox'); if(!box) return;
  box.hidden=false;
  if(!window.L){ $('#locTxt').textContent='الخريطة محتاجة اتصال بالإنترنت'; return; }
  if(!PMAP){
    PMAP=L.map('pickMap',{zoomControl:true,attributionControl:true}).setView([31.0409,31.3785],13);
    L.tileLayer(TILE,{maxZoom:19,attribution:TILE_ATTR}).addTo(PMAP);
    PMAP.on('click',function(e){ setPick(e.latlng.lat,e.latlng.lng); });
  }
  setTimeout(function(){try{PMAP.invalidateSize();}catch(e){}},80);
  if(st.form.lat!=null){ setPick(st.form.lat,st.form.lng,true); }
}
function setPick(lat,lng,quiet){
  st.form.lat=+lat; st.form.lng=+lng;
  st.form.lbl=locLabelFrom(+lat,+lng);
  if(window.L&&PMAP){
    if(!PMARK) PMARK=L.marker([lat,lng],{icon:mkHome(),draggable:true}).addTo(PMAP);
    else PMARK.setLatLng([lat,lng]);
    PMARK.off('dragend');
    PMARK.on('dragend',function(){const p=PMARK.getLatLng();setPick(p.lat,p.lng,true);});
    PMAP.setView([lat,lng],16);
  }
  const t=$('#locTxt'); if(t) t.textContent='الموقع اتحدد: '+st.form.lbl;
  if(!quiet) toast('الموقع اتحدد ✓');
}
function clearPick(){
  st.form.lat=null; st.form.lng=null; st.form.lbl='';
  if(PMARK&&PMAP){PMAP.removeLayer(PMARK);PMARK=null;}
  const t=$('#locTxt'); if(t) t.textContent='دوس على الخريطة تحدّد مكانك';
  renderSheet();
}

/* ===== تنبيه الأوردر الجديد (ديسكتوب + موبايل) ===== */
let KNOWN_IDS=null, UNREAD=0;
function pushBanner(o){
  let host=document.getElementById('pushHost');
  if(!host){host=document.createElement('div');host.id='pushHost';document.body.appendChild(host);}
  const el=document.createElement('div');
  el.className='pushcard';
  el.innerHTML='<div class="pc-ic">🔔</div><div class="pc-tx"><b>أوردر جديد · '+esc(String(o.id))+'</b>'
    +'<span>'+esc(o.n||'')+' · '+money(o.amt)+' · '+(o.z?esc(o.z):'')+'</span></div>'
    +'<button class="pc-x">✕</button>';
  el.querySelector('.pc-x').onclick=function(){el.remove();};
  host.appendChild(el);
  setTimeout(function(){try{el.remove();}catch(e){}},9000);
}
let _notifAudio=null;
function playNotifSound(){
  try{
    if(!_notifAudio){_notifAudio=new Audio('./sound/notify.mp3');_notifAudio.preload='auto';_notifAudio.volume=0.9;}
    _notifAudio.currentTime=0;
    const p=_notifAudio.play();
    if(p&&p.catch)p.catch(function(){try{if(typeof beep==='function')beep();}catch(e){}});
  }catch(e){try{if(typeof beep==='function')beep();}catch(e2){}}
}
function updateUnread(){
  const tab=document.querySelector('[data-atab="orders"]');
  if(tab){
    let b=tab.querySelector('.unread');
    if(UNREAD>0){ if(!b){b=document.createElement('i');b.className='unread';tab.appendChild(b);} b.textContent=UNREAD; }
    else if(b) b.remove();
  }
  const chip=document.getElementById('cOpen');
  if(chip&&UNREAD>0){ /* الكارت بيتحدّث لوحده */ }
}
function clearUnread(){UNREAD=0;updateUnread();}
function checkNewOrders(){
  if(typeof ME==='undefined'||!ME)return;
  if(ME.role==='customer')return;
  const list=(ME.role==='courier')?ORDERS.filter(o=>o.cr===ME.courier):ORDERS;
  const ids=new Set(list.map(o=>String(o.id)));
  if(KNOWN_IDS){
    const fresh=list.filter(o=>!KNOWN_IDS.has(String(o.id)));
    if(fresh.length){
      fresh.sort(function(a,b){return (b.ts||0)-(a.ts||0);});
      fresh.slice(0,3).forEach(function(o){
        pushBanner(o);
        playNotifSound();
        try{if(document.hidden&&window.Notification&&Notification.permission==='granted')new Notification('أوردر جديد · '+String(o.id),{body:(o.n||'')+' · '+money(o.amt)});}catch(e){}
      });
      UNREAD+=fresh.length;updateUnread();
    }
  }
  KNOWN_IDS=ids;
}

document.addEventListener('click',function(ev){
  const t=ev.target&&ev.target.closest?ev.target.closest('[data-atab="orders"]'):null;
  if(t){try{clearUnread();}catch(e){}}
},true);


/* ===== Pull to refresh: اسحب لتحت وانت في أول الشاشة ===== */
(function pullToRefresh(){
  let sy=null,pull=0,active=false,busy=false,ind=null;
  function scrollerEl(t){let e=t;while(e&&e!==document.body&&e!==document.documentElement){try{const st=getComputedStyle(e);if(/(auto|scroll)/.test(st.overflowY)&&e.scrollHeight>e.clientHeight+4)return e;}catch(_){}e=e.parentElement;}return null;}
  function atTop(el){return el?el.scrollTop<=0:((window.scrollY||document.documentElement.scrollTop||0)<=0);}
  function indicator(){
    if(!ind){ind=document.createElement('div');ind.id='ptrInd';ind.className='ptr';
      ind.innerHTML='<i></i><span>اسحب للتحديث</span>';document.body.appendChild(ind);}
    return ind;
  }
  async function run(){
    if(busy)return;busy=true;
    const el=indicator();el.classList.add('on','busy');el.querySelector('span').textContent='جاري التحديث…';
    try{
      if(typeof syncLoad==='function'&&typeof ME!=='undefined'&&ME)await syncLoad();
      else if(typeof loadCatalog==='function')await loadCatalog();
      if(typeof renderAllViews==='function')renderAllViews();
    }catch(e){}
    el.querySelector('span').textContent='اتحدّث';
    setTimeout(()=>{el.classList.remove('on','busy');busy=false;},700);
  }
  document.addEventListener('touchstart',e=>{
    if(busy||e.touches.length!==1){sy=null;return;}
    const el=scrollerEl(e.target);
    if(!atTop(el)){sy=null;return;}
    sy=e.touches[0].clientY;pull=0;active=true;
  },{passive:true});
  document.addEventListener('touchmove',e=>{
    if(!active||sy==null||busy)return;
    pull=e.touches[0].clientY-sy;
    if(pull<=0)return;
    const el=scrollerEl(e.target);
    if(!atTop(el)){active=false;sy=null;return;}
    if(pull>6){
      try{e.preventDefault();}catch(_){}
      const i=indicator();i.classList.add('on');
      i.style.transform='translate(-50%,'+Math.min(52,pull*0.45)+'px)';
      i.querySelector('span').textContent=pull>70?'سيب للتحديث':'اسحب للتحديث';
    }
  },{passive:false});
  document.addEventListener('touchend',()=>{
    if(!active)return;
    active=false;sy=null;
    const i=indicator();i.style.transform='';
    if(pull>70)run();else i.classList.remove('on');
    pull=0;
  },{passive:true});
})();


/* شبكة أمان: لو ربط زرار «متاح/مش متاح» ماحصلش لأي سبب، الزرار يفضل شغال ويطلّع رسالة */
document.addEventListener('click',function(e){
  try{
    var b=e.target&&e.target.closest?e.target.closest('#kOnline'):null;
    if(!b||b.dataset.bound==='1')return;
    if(typeof setOnline!=='function'){if(typeof toast==='function')toast('الشاشة لسه بتحمّل · جرّب تاني');return;}
    var row=(typeof myCourierRow==='function')?myCourierRow():null;
    setOnline(!(row&&row.on));
  }catch(err){}
},true);
