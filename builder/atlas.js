// ---------- The world: countries, money, regional styles and city profiles ----------
// A city is a short profile (style, land, prices, names). Its streets, districts and houses are generated from it,
// always the same way for the same city. What players build is stored apart from this, so cities can be added or changed freely
const CUR={inr:null,usd:['$',.1],eur:['€',.1],gbp:['£',.1],cad:['C$',.1],aud:['A$',.1],nzd:['NZ$',.1],sgd:['S$',.1],hkd:['HK$',1],chf:['CHF ',.1],aed:['AED ',.4],sar:['SAR ',.4],qar:['QAR ',.4],kwd:['KD ',.04],jpy:['¥',10],cny:['¥',1],krw:['₩',100],twd:['NT$',2],thb:['฿',4],idr:['Rp ',1000],myr:['RM ',.4],php:['₱',4],vnd:['₫',1000],bdt:['৳',2],pkr:['Rs ',4],lkr:['Rs ',4],npr:['Rs ',2],brl:['R$',.4],mxn:['MX$',2],ars:['AR$',100],clp:['CLP ',100],cop:['COL$',400],pen:['S/',.4],zar:['R',2],ngn:['₦',100],kes:['KSh ',10],egp:['E£',4],mad:['MAD ',1],ghs:['GH₵',1],etb:['Br ',10],try:['₺',4],ils:['₪',.4],rub:['₽',10],uah:['₴',4],pln:['zł ',.4],czk:['Kč ',2],huf:['Ft ',40],ron:['lei ',.4],sek:['kr ',1],nok:['kr ',1],dkk:['kr ',1],irr:['IRR ',4000]};
// code, name, style, money, price level
const LANDS=Object.fromEntries(`in|India|india|inr|1
us|United States|na|usd|3
ca|Canada|na|cad|2.6
mx|Mexico|latam|mxn|1.2
gb|United Kingdom|brit|gbp|3
ie|Ireland|brit|eur|2.6
fr|France|euro|eur|2.6
de|Germany|euro|eur|2.4
nl|Netherlands|brit|eur|2.6
be|Belgium|euro|eur|2.1
at|Austria|euro|eur|2.3
ch|Switzerland|euro|chf|3.6
es|Spain|med|eur|1.8
pt|Portugal|med|eur|1.7
it|Italy|med|eur|1.9
gr|Greece|med|eur|1.5
hr|Croatia|med|eur|1.4
tr|Turkey|med|try|1.2
se|Sweden|nordic|sek|2.4
no|Norway|nordic|nok|2.8
dk|Denmark|nordic|dkk|2.6
fi|Finland|nordic|eur|2.2
pl|Poland|euro|pln|1.5
cz|Czech Republic|euro|czk|1.7
hu|Hungary|euro|huf|1.4
ro|Romania|euro|ron|1.2
ua|Ukraine|nordic|uah|1
ru|Russia|nordic|rub|1.4
ae|United Arab Emirates|gulf|aed|2.2
sa|Saudi Arabia|gulf|sar|1.7
qa|Qatar|gulf|qar|2.1
kw|Kuwait|gulf|kwd|1.9
om|Oman|gulf|usd|1.4
bh|Bahrain|gulf|usd|1.5
jo|Jordan|gulf|usd|1.3
il|Israel|med|ils|2.6
ir|Iran|gulf|irr|1.1
eg|Egypt|nafrica|egp|.9
ma|Morocco|nafrica|mad|1.1
tn|Tunisia|nafrica|usd|.9
dz|Algeria|nafrica|usd|.9
ng|Nigeria|africa|ngn|1
gh|Ghana|africa|ghs|.9
ke|Kenya|africa|kes|1
et|Ethiopia|africa|etb|.8
tz|Tanzania|africa|usd|.8
ug|Uganda|africa|usd|.8
za|South Africa|africa|zar|1.4
cn|China|china|cny|2.4
hk|Hong Kong|china|hkd|4.5
tw|Taiwan|china|twd|2.4
jp|Japan|japan|jpy|2.8
kr|South Korea|china|krw|2.7
sg|Singapore|sea|sgd|4
my|Malaysia|sea|myr|1.4
th|Thailand|sea|thb|1.4
id|Indonesia|sea|idr|1.2
ph|Philippines|sea|php|1.3
vn|Vietnam|sea|vnd|1.4
kh|Cambodia|sea|usd|1
bd|Bangladesh|india|bdt|1
pk|Pakistan|india|pkr|.9
lk|Sri Lanka|sea|lkr|1
np|Nepal|india|npr|1
au|Australia|oceania|aud|2.8
nz|New Zealand|oceania|nzd|2.5
br|Brazil|latam|brl|1.3
ar|Argentina|latam|ars|1.3
cl|Chile|latam|clp|1.5
co|Colombia|latam|cop|1.2
pe|Peru|latam|pen|1.1
uy|Uruguay|latam|usd|1.5
ec|Ecuador|latam|usd|1.1
cu|Cuba|latam|usd|.9
jm|Jamaica|latam|usd|1.3`.split('\n').map(l=>{const q=l.split('|');return[q[0],{n:q[1],r:q[2],cur:q[3],m:+q[4]}]}));
// roof 1 is pitched. bend: how winding the streets are. sky: towers in the middle (0 none to 4 everywhere)
const STYLES={
india:{n:'South Asian',roof:0,pal:['#e8b48a','#e79a80','#f0d4b0','#f6e6d0','#d9b27c','#c9a6a0','#e5b060','#f3d8a8','#a9c6b0','#fff2e0','#c98a6a'],gnd:['#7f9a4c',['#6a8c3c','#a3a45c','#5c8238','#b0a266']],tone:['#ffeccb','#ddd6c2','#aed2f4','#a39a62'],bend:.18,wave:13,sky:1,bloom:.36,flow:[3,1,2,0]},
brit:{n:'British',roof:1,rc:['#4a4d55','#6d4a3c'],pal:['#a2553f','#b5674a','#8f4a38','#d9c9a8','#c98f6a','#e8e0cc','#9a5a44','#efe9da','#b87a58','#a86048'],gnd:['#5f9440',['#4d8034','#74a552','#42732e','#86a860']],tone:['#fff2dc','#c4ccd2','#b4cbe0','#84a060'],bend:.3,wave:16,sky:1,bloom:.1,flow:[4,1],lane:1,tall:.8,k:['deco','glass']},
euro:{n:'Central European',roof:1,rc:['#5b5f68','#8a5a48'],pal:['#efe3c8','#e8d3a8','#f3ead8','#dcc6a0','#d9b98c','#f7f1e2','#c9d0c0','#e9c9a0','#d8cfc0','#e6b98c'],gnd:['#6d9a48',['#59863a','#84a858','#4c7a32','#9aa862']],tone:['#fff0d4','#ccd2d4','#b2d0ec','#8ea062'],bend:.28,wave:15,sky:1,bloom:.12,flow:[4,2],tall:1.25,k:['deco','deco','glass']},
nordic:{n:'Northern European',roof:1,rc:['#3b3f46','#7a3b30'],pal:['#c9574a','#e0b04c','#d98a4c','#f1ece0','#8fa9b8','#b5473c','#e9d6a8','#6f8f8a','#f7f3ea','#c98f5a'],gnd:['#5a8f4e',['#487c40','#6f9f60','#3f6f3a','#88a070']],tone:['#fff4e2','#c2d0dc','#b8d4ee','#7f9c74'],bend:.2,wave:14,sky:1,bloom:.06,flow:[4],tall:1.05,k:['slab','deco','glass']},
med:{n:'Mediterranean',roof:1,rc:['#c4693f','#b55a36'],pal:['#f3dcb4','#efc59a','#f7ead2','#e6a878','#f2b890','#fff6e4','#e9cf9a','#dc9a72','#f5e2c4','#eab8a0'],gnd:['#8a9a4e',['#748a40','#a3a45e','#667f38','#b8a868']],tone:['#ffecc6','#dcdcd0','#9fcdf6','#a89c62'],bend:.32,wave:16,sky:0,bloom:.3,flow:[2,3,0],tall:1.15,k:['deco','slab']},
na:{n:'North American',roof:1,rc:['#6a625a','#4e5560'],pal:['#e9e4da','#cdd6dc','#d9c7a8','#b8c4b0','#f4f0e6','#c4a890','#dfe3e6','#a9b8c4','#efe0c4','#c98f78'],gnd:['#6a9c44',['#568836','#80ac56','#4a7a30','#98ac62']],tone:['#fff3dc','#ccd6de','#a8d2fa','#90a462'],bend:.02,wave:0,sky:3,bloom:.12,flow:[4,1],lo:1,k:['glass','step','glass','round']},
latam:{n:'Latin American',roof:.5,rc:['#b5603c','#a04f34'],pal:['#e8665a','#f2b632','#5fb3af','#e78a4c','#f7e2c8','#7fae5a','#e2788a','#f3d0a0','#6f9fd0','#fff2e0','#d98a4c'],gnd:['#6f9a48',['#5c8839','#8aa858','#4e7a32','#a8a462']],tone:['#ffeccc','#d8dad0','#a8d4f8','#98a062'],bend:.16,wave:12,sky:2,bloom:.4,flow:[1,3,2],k:['slab','glass','slab']},
gulf:{n:'Gulf',roof:0,pal:['#f1e6d0','#e6d3b0','#f7f0e2','#dcc49a','#efe0c4','#e9d8bc','#fbf6ec','#d8c0a0','#f3e8d8','#e2cba8'],gnd:['#c9b382',['#bfa674','#d6c294','#b39a68','#a8a868']],tone:['#ffeac4','#e6dcc8','#b4daf8','#c4ac78'],bend:.1,wave:8,sky:4,bloom:.14,flow:[3,1],dry:1,k:['glass','step','round','glass']},
nafrica:{n:'North African',roof:0,pal:['#e6c89a','#dcb585','#f1dcb8','#d2a476','#efd0a4','#f7ead0','#c99a70','#e9c090','#f3e0c4','#d8b088'],gnd:['#b8a46a',['#a89458','#c8b47c','#8f9a50','#b09c60']],tone:['#ffe6ba','#e4d8c0','#b0d6f4','#bca26a'],bend:.3,wave:16,sky:1,bloom:.2,flow:[3,0],dry:1,k:['deco','slab']},
africa:{n:'African',roof:1,rc:['#a8583c','#8a8f94'],pal:['#e9cfa0','#d99a6a','#f3e0c0','#c97f5a','#efd8b0','#b8c49a','#f7ecd8','#dcae7c','#a9c0c4','#e6b88a'],gnd:['#9a9a4e',['#84893e','#b0a65e','#6f8a3c','#b88a58']],tone:['#ffe8c0','#dcd6c4','#a8d4f6','#ac9a5e'],bend:.2,wave:13,sky:1,bloom:.5,flow:[2,1,3],k:['slab','glass','deco']},
china:{n:'East Asian',roof:0,pal:['#e9e4da','#d8d0c4','#c9c4bc','#efe6d4','#d4b8a0','#dfe0dc','#c4a894','#f1ece2','#b8bcbc','#e2cdb4'],gnd:['#649048',['#527e3a','#7aa056','#467034','#92a062']],tone:['#fff0da','#ced4d6','#b0d0ea','#8ea066'],bend:.08,wave:7,sky:4,bloom:.3,flow:[1,1,4],tall:1.4,k:['slab','slab','glass','step']},
japan:{n:'Japanese',roof:1,rc:['#3f4852','#5a6470'],pal:['#efece4','#e2dccf','#d2cabc','#f6f3ec','#c4b8a4','#dfe2e2','#b89c80','#e9e0d0','#cfd4d4','#f1e8dc'],gnd:['#5f9246',['#4c7e36','#76a356','#407030','#8ea262']],tone:['#fff3e0','#ccd6da','#acd2f2','#88a064'],bend:.12,wave:10,sky:3,bloom:.55,flow:[1,1],k:['slab','glass','step']},
sea:{n:'South-East Asian',roof:.6,rc:['#c0653c','#8c4a34'],pal:['#f3e2c0','#e9c08c','#c9dcd0','#f7f0de','#e6a880','#d8e0c4','#f1d0a8','#b8d0d4','#fff6e6','#dcb890'],gnd:['#4f9242',['#3f7e34','#66a450','#356e2c','#84a858']],tone:['#fff2d8','#ced8d2','#a6d4f4','#7fa058'],bend:.18,wave:13,sky:3,bloom:.45,flow:[2,3,1],k:['glass','slab','round']},
oceania:{n:'Australian',roof:1,rc:['#a8563c','#6a7078'],pal:['#efe6d4','#d9b898','#c98a6c','#f6f0e4','#b8a894','#dfd6c8','#e9d2b0','#a86a50','#cfd6d4','#f1e2ca'],gnd:['#7a9a4c',['#66873c','#94a85a','#5a7c36','#aaa864']],tone:['#fff0d2','#d2dade','#9ed0fc','#9ca262'],bend:.12,wave:11,sky:3,bloom:.35,flow:[2,4],lo:1,k:['glass','round','glass']}};
// id|name|country|price|land to the north|landmark|towers|six districts: families, growing edge, old commercial, open land, upscale, centre
const TOWNS=`newyork|New York|us|4.4|river|needle|4|Queens;Jersey City;Brooklyn Navy Yard;Yonkers;Upper East Side;Midtown
losangeles|Los Angeles|us|3.6|hills||2|Glendale;Anaheim;Arts District;Santa Clarita;Beverly Hills;Downtown
chicago|Chicago|us|2.6|sea|needle|4|Lincoln Square;Naperville;Fulton Market;Joliet;Lincoln Park;The Loop
miami|Miami|us|3|sea||3|Hialeah;Doral;Wynwood;Homestead;Coral Gables;Brickell
houston|Houston|us|2|low||3|Bellaire;Katy;East End;Conroe;River Oaks;Downtown
sanfrancisco|San Francisco|us|4.2|sea|needle|3|Sunset District;San Mateo;Dogpatch;Livermore;Pacific Heights;Financial District
toronto|Toronto|ca|3|sea|needle|3|Scarborough;Markham;Liberty Village;Milton;Rosedale;Bay Street
vancouver|Vancouver|ca|3.3|hills||3|Burnaby;Surrey;Railtown;Langley;Kitsilano;Coal Harbour
mexicocity|Mexico City|mx|1.4|hills|obelisk|2|Coyoacan;Santa Fe;Doctores;Toluca;Polanco;Reforma
london|London|gb|4|river|clock|2|Walthamstow;Croydon;Stratford;Harlow;Hampstead;Westminster
manchester|Manchester|gb|2|low|clock|2|Chorlton;Salford;Ancoats;Bolton;Didsbury;Deansgate
edinburgh|Edinburgh|gb|2.4|hills|clock|0|Leith;Livingston;Granton;Dalkeith;Morningside;New Town
dublin|Dublin|ie|2.8|sea||1|Drumcondra;Swords;The Liberties;Naas;Ballsbridge;Grafton Street
paris|Paris|fr|3.8|river|lattice|1|Montreuil;Saint-Denis;Bercy;Versailles;Passy;Le Marais
lyon|Lyon|fr|2|river||1|Villeurbanne;Bron;Gerland;Vienne;Croix-Rousse;Bellecour
berlin|Berlin|de|2.6|low|arch|1|Neukolln;Marzahn;Kreuzberg;Potsdam;Charlottenburg;Mitte
munich|Munich|de|3|hills||1|Sendling;Garching;Werksviertel;Dachau;Bogenhausen;Marienplatz
amsterdam|Amsterdam|nl|3|river||1|Watergraafsmeer;Almere;Noord;Haarlem;Oud-Zuid;Dam Square
vienna|Vienna|at|2.5|river|basilica|1|Favoriten;Donaustadt;Simmering;Baden;Dobling;Innere Stadt
zurich|Zurich|ch|3.9|low||1|Oerlikon;Dubendorf;Zurich West;Winterthur;Seefeld;Bahnhofstrasse
madrid|Madrid|es|2.2|hills||2|Carabanchel;Alcobendas;Delicias;Alcala;Salamanca;Gran Via
barcelona|Barcelona|es|2.4|sea|basilica|1|Gracia;Badalona;Poblenou;Sabadell;Sarria;Eixample
lisbon|Lisbon|pt|2|river||0|Benfica;Amadora;Marvila;Sintra;Estrela;Baixa
rome|Rome|it|2.3|hills|arena|0|Garbatella;Ostia;Ostiense;Tivoli;Parioli;Centro
milan|Milan|it|2.7|low|basilica|2|Lambrate;Sesto;Bovisa;Monza;Brera;Duomo
athens|Athens|gr|1.7|hills|acropolis|0|Pagrati;Marousi;Gazi;Marathon;Kolonaki;Syntagma
istanbul|Istanbul|tr|1.5|sea|mosque|2|Uskudar;Esenyurt;Karakoy;Silivri;Bebek;Taksim
stockholm|Stockholm|se|2.7|river||1|Sodermalm;Solna;Hammarby;Uppsala;Ostermalm;Norrmalm
oslo|Oslo|no|2.9|hills||1|Grunerlokka;Lillestrom;Bjorvika;Drammen;Frogner;Sentrum
copenhagen|Copenhagen|dk|2.8|sea||1|Valby;Orestad;Refshaleoen;Roskilde;Frederiksberg;Indre By
warsaw|Warsaw|pl|1.8|river|clock|2|Mokotow;Wilanow;Praga;Pruszkow;Zoliborz;Srodmiescie
prague|Prague|cz|2.1|river|clock|0|Vrsovice;Letnany;Holesovice;Kladno;Dejvice;Old Town
moscow|Moscow|ru|2|river|basilica|3|Izmaylovo;Khimki;Zil;Podolsk;Arbat;Moscow City
dubai|Dubai|ae|2.8|sea|needle|4|Deira;Dubai South;Al Quoz;Al Ain Road;Jumeirah;Downtown
abudhabi|Abu Dhabi|ae|2.4|sea|mosque|3|Khalifa City;Masdar;Mina Zayed;Al Shamkha;Al Bateen;Corniche
riyadh|Riyadh|sa|2|low|needle|3|Al Malaz;Al Narjis;Old Industrial City;Diriyah;Al Nakheel;Olaya
doha|Doha|qa|2.3|sea||4|Al Sadd;Lusail;Musheireb;Al Khor;The Pearl;West Bay
cairo|Cairo|eg|1.1|river|pyramid|1|Shubra;New Cairo;Bulaq;Sixth of October;Zamalek;Tahrir
casablanca|Casablanca|ma|1.3|sea|mosque|1|Maarif;Bouskoura;Sidi Belyout;Mohammedia;Anfa;Centre Ville
lagos|Lagos|ng|1.3|sea||2|Surulere;Ajah;Yaba;Epe;Ikoyi;Victoria Island
accra|Accra|gh|1.1|sea|arch|1|Osu;Tema;Jamestown;Kasoa;East Legon;Airport City
nairobi|Nairobi|ke|1.2|low||2|South B;Ruiru;Industrial Area;Athi River;Karen;Upper Hill
capetown|Cape Town|za|1.8|hills||1|Observatory;Bellville;Woodstock;Stellenbosch;Camps Bay;Foreshore
johannesburg|Johannesburg|za|1.4|low||3|Melville;Midrand;Maboneng;Lanseria;Rosebank;Sandton
beijing|Beijing|cn|3.2|hills|pagoda|3|Fengtai;Yizhuang;Dongba;Changping;Chaoyang;Wangfujing
shanghai|Shanghai|cn|3.4|river|needle|4|Yangpu;Songjiang;West Bund;Jiading;Xuhui;Lujiazui
hongkong|Hong Kong|hk|5|sea||4|Sham Shui Po;Tung Chung;Kwun Tong;Yuen Long;The Peak;Central
taipei|Taipei|tw|2.8|hills|needle|2|Songshan;Linkou;Nangang;Taoyuan;Tianmu;Xinyi
tokyo|Tokyo|jp|3.6|sea|lattice|4|Nakano;Toyosu;Shinagawa;Hachioji;Daikanyama;Ginza
osaka|Osaka|jp|2.4|river|pagoda|3|Tennoji;Sakai;Taisho;Nara;Ashiya;Umeda
seoul|Seoul|kr|3.4|river|needle|4|Mapo;Songdo;Seongsu;Paju;Hannam;Gangnam
singapore|Singapore|sg|4.6|sea||4|Ang Mo Kio;Punggol;Tanjong Pagar;Tengah;Bukit Timah;Marina Bay
kualalumpur|Kuala Lumpur|my|1.7|hills|needle|4|Cheras;Cyberjaya;Sentul;Rawang;Bangsar;Bukit Bintang
bangkok|Bangkok|th|1.7|river|pagoda|3|Bang Kapi;Bang Na;Khlong Toei;Ayutthaya Road;Thong Lo;Silom
jakarta|Jakarta|id|1.5|sea|obelisk|3|Tebet;Bekasi;Kota;Bogor;Menteng;Sudirman
manila|Manila|ph|1.6|sea||3|Quezon City;Alabang;Escolta;Cavite;Forbes Park;Makati
hochiminh|Ho Chi Minh City|vn|1.6|river|needle|2|Tan Binh;Thu Duc;District 4;Long An;Thao Dien;District 1
dhaka|Dhaka|bd|1.3|river||1|Mirpur;Uttara;Tejgaon;Gazipur;Gulshan;Motijheel
karachi|Karachi|pk|1.1|sea|memorial|1|Gulshan;Malir;SITE Town;Hyderabad Road;Clifton;Saddar
colombo|Colombo|lk|1.3|sea|needle|2|Nugegoda;Malabe;Maradana;Negombo;Cinnamon Gardens;Fort
kathmandu|Kathmandu|np|1.2|hills|pagoda|0|Baneshwor;Bhaktapur;Balaju;Banepa;Lazimpat;Thamel
sydney|Sydney|au|3.6|sea|sails|3|Marrickville;Parramatta;Pyrmont;Penrith;Mosman;Circular Quay
melbourne|Melbourne|au|3|river|arena|3|Brunswick;Clayton;Docklands;Geelong Road;Toorak;Collins Street
auckland|Auckland|nz|2.8|sea|needle|2|Mount Eden;Albany;Wynyard;Pukekohe;Remuera;Queen Street
saopaulo|Sao Paulo|br|1.6|low||4|Mooca;Osasco;Barra Funda;Jundiai;Jardins;Paulista
riodejaneiro|Rio de Janeiro|br|1.7|sea||2|Tijuca;Barra;Porto Maravilha;Niteroi;Ipanema;Centro
buenosaires|Buenos Aires|ar|1.5|river|obelisk|2|Caballito;Tigre;Barracas;Pilar;Recoleta;Microcentro
santiago|Santiago|cl|1.6|hills||3|Nunoa;Maipu;Franklin;Colina;Vitacura;Sanhattan
bogota|Bogota|co|1.3|hills||2|Suba;Chia;Puente Aranda;Zipaquira;Rosales;Chapinero
lima|Lima|pe|1.3|sea||1|Lince;Ate;Barranco;Lurin;San Isidro;Miraflores`.split('\n').map(l=>{const q=l.split('|');return{id:q[0],n:q[1],cc:q[2],m:+q[3],north:q[4],lm:q[5]||null,sky:+q[6],d:q[7].split(';')}}),TOWN=Object.fromEntries(TOWNS.map(t=>[t.id,t]));
const CC0={jaipur:'in',bengaluru:'in',delhi:'in',mumbai:'in',hyderabad:'in',chennai:'in',kolkata:'in',pune:'in',ahmedabad:'in'},ANYD=['Station Road','Riverside','Old Mill','North Fields','Park Hill','City Centre'];
const PD={mansa:'Busy streets and buyers looking for their first home.',jagat:'Growing fast. Young buyers want smart flats near work.',tonk:'Old workshops and shops. The empty building here has to come down first.',ajmer:'Open land on the edge of the city, big enough for a whole township.',vaishali:'Settled, green and short of good homes. The old house here is empty.',cscheme:'The best address in the city. Buyers expect the best.'};
const ORIG=Object.fromEntries(Object.keys(CITIES).map(k=>[k,{m:CITIES[k].m,fee:CITIES[k].fee,worth:CITIES[k].worth}]));
const seedOf=s=>{let a=2166136261;for(const c of s)a=Math.imul(a^c.charCodeAt(0),16777619);return(a>>>0)%2147483646+1};
// ---------- Turning a profile into streets ----------
function makeTown(t){const L=LANDS[t.cc],R=STYLES[L.r];let q=seedOf(t.id+t.n);for(let i=0;i<5;i++)q=q*16807%2147483647;const f=(a,b)=>{q=q*16807%2147483647;return a+(b-a)*(q/2147483647)},r=(a,b)=>Math.round(f(a,b)),pick=a=>a[Math.min(a.length-1,f(0,a.length)|0)],D=(x0,z0,x1,z1,k,h,g,w)=>({x0,z0,x1,z1,k,h,g,f:w}),lo=(x0,z0,x1,z1,drop,h)=>({x0,z0,x1,z1,drop,h});
 const sea=t.north==='sea',riv=t.north==='river',a=r(-152,-137),b=r(-71,-57),c=b+r(88,99),d=c+r(84,92),e=d+r(78,88),z2=sea?r(-78,-73):r(-66,-53),z1=z2-r(68,76),z4=r(100,111),z5=z4+r(70,78),top=sea?-160:-205,wb=f(0,1)<.5?12:8,wc=20-wb,wd=f(0,1)<.5?12:8,we=20-wd,w2=f(0,1)<.4?12:8,w4=f(0,1)<.35?12:8,w5=f(0,1)<.6?12:8;
 const V=(x,w,A,B)=>({n:'v'+x,w,p:[[x,A],[x,B]]}),Hz=(z,w,A=-420,B=420)=>({n:'h'+z,w,p:[[A,z],[B,z]]}),roads=[Hz(27.5,12),V(b,wb,top,300),V(c,wc,top,300),V(a,8,top,300),V(d,wd,top,300),V(e,we,top,300),Hz(z2,w2,a),Hz(z4,w4),Hz(z5,w5)];
 if(sea){const w=r(3,6);roads.splice(1,0,{n:'shore',w:12,p:[[-420,-166],[-190,-166+w],[-60,-167],[70,-167+w],[190,-168],[420,-165]]})}else roads.push(Hz(z1,8));
 const xs=[a,b,c,d,e],zs=sea?[-158,z2,27.5,z4,z5]:[-205,z1,z2,27.5,z4,z5],X=[-300,...xs,300],Z=[...zs,300],colony=[];for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++)colony.push([X[i],Z[j],X[i+1],Z[j+1],R.bend<.05?1:(i*3+j*5+i*j+(q%2))%2]);
 const cen=f(0,1)<.5?c:d,rb=[[cen,27.5,17],[b,z4,w4>8||wb>8?16:15],[d,z2,14],[cen===c?d:c,z5,16]],mx=(b+c)/2,lz=sea?(-158+z2)/2:(z1+z2)/2,K=R.k||['glass','slab','step'],H=n=>n.map(v=>Math.round(v*(t.big||1))),hi=[],los=[];
 const s=t.sky??R.sky,top0=sea?-154:z1,add=(g,n,x0,z0,x1,z1,k,h,g2,w)=>{if(s>=n)hi.push(D(x0,z0,x1,z1,k,h,g2,w))};
 add(0,1,c,z2,d,27.5,K,H([[8,12],[12,24],[18,36],[26,52],[34,70]][s]),20,[11,15]);add(0,2,b,27.5,c,z4,K,H([0,0,[12,26],[20,42],[28,60]][s]||[8,10]),20,[11,15]);add(0,2,c,27.5,d,z4,K,H([0,0,[10,22],[16,34],[26,50]][s]||[8,10]),20,[10,14]);add(0,3,d,27.5,e,z5,K,H([0,0,0,[14,28],[24,46]][s]||[8,10]),22,[11,15]);add(0,3,c,top0,d,z2,K,H([0,0,0,[12,24],[22,44]][s]||[8,10]),20,[10,14]);add(0,2,c,z5,e,300,['slab','campus','glass'],H([0,0,[9,18],[12,24],[20,40]][s]||[8,10]),25,[11,16]);add(0,4,a,z4,b,z5,['slab'],H([20,34]),20,[9,14]);add(0,4,b,z5,c,300,['slab','slab','glass'],H([20,38]),23,[9,14]);add(0,4,e,sea?-150:-120,300,300,['slab'],H([18,34]),26,[10,14]);
 const ld=R.lo?.62:.45;los.push(lo(-300,zs[0],a,300,ld,.75),lo(a,zs[0],b,z2,ld-.08,.8));if(R.lo||s<2)los.push(lo(e,zs[0],300,300,ld,.75));if(R.lo)los.push(lo(b,z5,c,300,.5,.8));
 const o=(w,base)=>base+(w>8?2:0),pl=(k,at,i)=>({n:(t.d||ANYD)[i],at:at.map(v=>+v.toFixed(1)),d:PD[k]}),bd=R.bend,sg=()=>f(0,1)<.5?-1:1;
 return{gen:1,cc:t.cc,st:L.r,roof:R.roof,rc:R.rc,tallH:R.tall||1,n:t.n,north:t.north,tall:0,bloom:R.bloom,flow:R.flow,gnd:R.gnd,tone:R.tone,pal:R.pal,dry:R.dry,d:`${LANDS[t.cc].n}. ${R.n} streets${{sea:' by the sea',river:' along the river',hills:' below the hills',low:''}[t.north]||''}.`,
  bend:{at:[r(-20,40),r(-25,35)],k:[[sg()*f(.3,1)*bd,sg()*f(.4,1)*bd],[sg()*f(.2,.6)*bd,sg()*f(.1,.6)*bd]],wave:R.wave?[[sg()*R.wave,r(58,74),f(0,2),0],[sg()*(R.wave-2),r(58,72),f(0,2),1]]:[],edge:[r(0,20),r(20,42),r(222,246),r(46,66),+f(.95,1.15).toFixed(2),+f(.5,6).toFixed(1)]},
  old:null,lake:!sea&&!riv&&f(0,1)<.3?[d+20,-168]:null,landmark:t.lm,lm:t.lm?[mx,lz]:null,park:[mx,lz,c-b-22,(sea?z2+158:z2-z1)-16],lo:los,hi,roads,rb,colony,
  plots:{mansa:pl('mansa',[(a+b)/2,z4-o(w4,20.6)],0),jagat:pl('jagat',[(c+d)/2,z5-o(w5,19.9)],1),tonk:pl('tonk',[mx,z4-o(w4,20.6)],2),ajmer:pl('ajmer',[a-76,-28.5],3),vaishali:pl('vaishali',[(a+b)/2,z2-o(w2,21.7)],4),cscheme:pl('cscheme',[mx,4.7],5)}}}
// ---------- Home: the country you start in sets the money, the words and the price of everywhere else ----------
let HOME={id:'jaipur',cc:'in',m:1},towns={};const townOf=id=>TOWN[id]||towns[id],ccOf=id=>id==='my'||id?.startsWith('v_')?HOME.cc:CC0[id]||townOf(id)?.cc||'in',mOf=id=>ORIG[id]?.m??townOf(id)?.m??1;
// Entry costs and price levels, seen from your home city
function terms(id){const C=CITIES[id];if(id==='my'||id.startsWith('v_'))return C;if(HOME.cc==='in'&&ORIG[id]&&HOME.id==='jaipur')return Object.assign(C,ORIG[id]);if(id===HOME.id)return Object.assign(C,{m:1,fee:0,worth:0});const rel=mOf(id)/HOME.m,near=ccOf(id)===HOME.cc;C.m=+Math.max(.6,Math.min(4.5,rel*(HOME.cc==='in'&&!near?.9:1))).toFixed(2);C.fee=+Math.max(2,(near?2:6)*C.m).toFixed(0);C.worth=+Math.max(near?22:70,(near?55:120)*C.m).toFixed(0);return C}
function ensure(id){if(CITIES[id])return CITIES[id];if(id==='my')return S.my?CITIES.my=myCity():null;if(id.startsWith('v_')){const q=S.vis?.[id];return q?.P?CITIES[id]=myCity(q.P,q.by):null}const t=townOf(id);if(!t)return null;CITIES[id]=makeTown(t);return terms(id)}
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
// A town that is not on the list, played with its country's style
function ownTown(name,cc){const n=name.trim().replace(/[<>"'`&]/g,'').replace(/\s+/g,' ').slice(0,24),f=seedOf(slug(n)+cc),L=LANDS[cc],id='u'+cc+f.toString(36);let q=f;const g=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<4;i++)g();return{id,n:n[0].toUpperCase()+n.slice(1),cc,m:+(L.m*(.6+g()*.3)).toFixed(2),north:['low','low','hills','river','sea','low'][g()*6|0],lm:null,sky:Math.max(0,STYLES[L.r].sky-1),d:null}}
let DEFCO='Aravalli Estates';const nmFit=n=>HOME.cc==='in'?n:n.replace('Gulmohar Residency','Maple Court').replace('Gulmohar','Maple').replace('Aravalli','Highland').replace('Johari','Market').replace('Jaipur','City');
const SUR={brit:'Ashworth,Whitmore,Hartley,Pembroke,Calder,Langford,Thornbury,Kingsley,Harrow,Aldgate,Fairfax',na:'Lakeshore,Redwood,Summit,Hudson,Liberty,Copper Ridge,Evergreen,Pioneer,Bluewater,Granite,Cascade',oceania:'Banksia,Southern Cross,Harbour,Wattle,Coral,Ironbark,Bondi,Kauri,Silver Fern,Outback,Tasman',euro:'Lindemann,Moreau,Novak,Bellerose,Hofmann,Laurent,Kaiser,Dubois,Weiss,Kovar,Sterling',nordic:'Nordlys,Bergstrom,Fjord,Lindqvist,Birch,Aurora,Haldorsen,Northgate,Volkov,Solberg,Baltic',med:'Bellini,Costa,Olive Grove,Ferrante,Alvarez,Marino,Azure,Castello,Demir,Romano,Vega',latam:'Del Sol,Mendoza,Andes,Rivera,Palmeira,Costa Verde,Santos,Aguila,Plata,Horizonte,Moreno',gulf:'Al Noor,Falcon,Pearl,Oasis,Dune,Crescent,Al Waha,Desert Rose,Dhow,Saffron,Palm',nafrica:'Atlas,Nile,Sahara,Andalus,Cedar,Al Fajr,Medina,Sirocco,Lotus,Oued,Cobalt',africa:'Baobab,Savanna,Kilima,Sunbird,Ubuntu,Golden Coast,Acacia,Zuri,Mosaic,Rift,Amani',china:'Golden Harbour,Jade,Red Lantern,Great River,Orient,Lucky Star,Dragon Gate,Silk Road,Pearl River,Hanok,Eastern Sun',japan:'Sakura,Fuji View,Hoshino,Kawabe,Asahi,Mizuki,Tsubaki,Hayashi,Rising Sun,Midori,Aozora',sea:'Orchid,Merlion,Lotus,Bamboo,Emerald Bay,Garuda,Coral Sea,Mekong,Rainforest,Sampan,Banyan'},SUF=['Homes','Developments','Estates','Group','Builders','Properties','Realty'];
// Names of rival companies, buyers and flats that fit the country
function applyHome(h,T){towns=T||{};HOME={id:h,cc:ccOf(h),m:mOf(h)};for(const k in ORIG)terms(k);for(const k in towns)ensure(k);ensure(h);for(const k in CITIES)terms(k);GOALS.find(g=>g[0]==='top')[1]='Become the biggest builder in the country';
 if(HOME.cc==='in')return;const st=LANDS[HOME.cc].r;
 for(const[k,n]of[['r2','2 bed'],['r3','3 bed'],['r4','4 bed']])USE[k].n=n;BUYERS.joint.n='Big families';BUYERS.joint.a='A big family';BUYERS.joint.like={...BUYERS.joint.like,r_puja:0,temple:.02,garden:0};AMEN.temple.n='Prayer hall';WISH.temple='a prayer hall';WISH.arch='arched windows';WISH.r_puja='a quiet room';WISH.chhatri='rooftop pavilions';WIN.arch.n='Arched';BSHAPE.jharokha.n='Bay window';SHADE.slope.n='Sloped';ROOF.chhatri.n='Pavilions';SKIN.jaali.n='Screen wall';RAIL.jaali.n='Screen';SITE.M={...SITE.M,n:'Chapel',l:'Chapel'};EVENTS.rain.t='Weeks of heavy rain';
 for(const k in NIDEA)NIDEA[k]=NIDEA[k].map(nmFit);if(st==='india')return;const S0=SUR[st].split(','),mine=TOWNS.filter(t=>t.cc===HOME.cc).map(t=>t.id),hub=[HOME.id,...mine.filter(i=>i!==HOME.id)],far=TOWNS.filter(t=>t.cc!==HOME.cc).map(t=>t.id);
 RCO.forEach((c,i)=>{c.n=S0[i%S0.length]+' '+SUF[(i*3+(i/S0.length|0))%SUF.length];c.city=i<7?hub[0]:i<18&&hub.length>1?hub[1+(i-7)%(hub.length-1)]:far[(i*7)%far.length]});
 if(S.setup&&S.co==='Aravalli Estates'){const q=['Keystone','Bluestone','Northstar','Cornerstone','Fairway','Skyline'],n=DEFCO=q[(HOME.id.length*7+HOME.id.charCodeAt(1))%q.length]+' Estates';S.co=n}
 GOALS.find(g=>g[0]==='rank5')[1]='Overtake '+RCO[1].n;GOALS.find(g=>g[0]==='big')[1]='Overtake '+RCO[3].n;
 for(let i=0;i<OWNER.length;i++)OWNER[i]='ABCDEFGHJKLMNPRSTVW'[i%19]+'. '+S0[(i*5)%S0.length].split(' ')[0]}
// ---------- Money ----------
const big3=x=>x>=100?Math.round(x).toString():x>=10?x.toFixed(1).replace('.0',''):x.toFixed(2).replace(/\.?0+$/,''),short=v=>v>=999.5e12?big3(v/1e15)+'Q':v>=999.5e9?big3(v/1e12)+'T':v>=999.5e6?big3(v/1e9)+'B':v>=999.5e3?big3(v/1e6)+'M':v>=9995?big3(v/1e3)+'K':Math.round(v).toLocaleString('en-US');
const curOf=()=>CUR[LANDS[HOME.cc].cur],cash1=(cr,sm)=>{const c=curOf(),v=Math.abs(cr)*1e7*c[1];return(cr<0&&v>=1?'−':'')+c[0]+short(v)},rate1=r=>{const c=curOf(),v=r*c[1];return c[0]+(v>=100?Math.round(v).toLocaleString('en-US'):+v.toFixed(v<10?1:0))};
// ---------- Choosing where to start ----------
const TZ={'Asia/Kolkata':'in','Asia/Calcutta':'in','Europe/London':'gb','Europe/Dublin':'ie','Europe/Paris':'fr','Europe/Berlin':'de','Europe/Amsterdam':'nl','Europe/Vienna':'at','Europe/Zurich':'ch','Europe/Madrid':'es','Europe/Lisbon':'pt','Europe/Rome':'it','Europe/Athens':'gr','Europe/Istanbul':'tr','Europe/Stockholm':'se','Europe/Oslo':'no','Europe/Copenhagen':'dk','Europe/Warsaw':'pl','Europe/Prague':'cz','Europe/Moscow':'ru','America/New_York':'us','America/Chicago':'us','America/Denver':'us','America/Los_Angeles':'us','America/Phoenix':'us','America/Toronto':'ca','America/Vancouver':'ca','America/Mexico_City':'mx','America/Sao_Paulo':'br','America/Argentina/Buenos_Aires':'ar','America/Santiago':'cl','America/Bogota':'co','America/Lima':'pe','Asia/Dubai':'ae','Asia/Riyadh':'sa','Asia/Qatar':'qa','Africa/Cairo':'eg','Africa/Casablanca':'ma','Africa/Lagos':'ng','Africa/Accra':'gh','Africa/Nairobi':'ke','Africa/Johannesburg':'za','Asia/Shanghai':'cn','Asia/Hong_Kong':'hk','Asia/Taipei':'tw','Asia/Tokyo':'jp','Asia/Seoul':'kr','Asia/Singapore':'sg','Asia/Kuala_Lumpur':'my','Asia/Bangkok':'th','Asia/Jakarta':'id','Asia/Manila':'ph','Asia/Ho_Chi_Minh':'vn','Asia/Saigon':'vn','Asia/Dhaka':'bd','Asia/Karachi':'pk','Asia/Colombo':'lk','Asia/Kathmandu':'np','Asia/Katmandu':'np','Australia/Sydney':'au','Australia/Melbourne':'au','Australia/Brisbane':'au','Pacific/Auckland':'nz'};
const hereCc=()=>{try{return TZ[Intl.DateTimeFormat().resolvedOptions().timeZone]||''}catch{return''}},ALLT=()=>[...Object.keys(ORIG).map(id=>({id,n:CITIES[id].n,cc:'in'})),...TOWNS],picOf=id=>`city/${ORIG[id]||TOWN[id]?id:'r-'+LANDS[ccOf(id)].r}.jpg`,flat0=s=>slug(s);
let wq='',wc='';const wMatch=()=>{const q=flat0(wq);if(!q)return[];return ALLT().map(t=>{const a=flat0(t.n),b=flat0(LANDS[t.cc].n);return[t,a.startsWith(q)?0:a.includes(q)?1:b.startsWith(q)?2:9]}).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]).slice(0,12).map(x=>x[0])};
const wCard=t=>`<button class="wc" data-home0="${t.id}" id="wc-${t.id}"><i style="background-image:url(${picOf(t.id)})"></i><span><b>${t.n}</b><small>${LANDS[t.cc].n}</small></span></button>`;
function wList(){const M=wMatch(),cc=wc||hereCc()||'in',ex=M.some(t=>flat0(t.n)===flat0(wq)),own=wq.trim().length>1&&!ex;const near=ALLT().filter(t=>t.cc===cc),more=near.splice(6),pop=['london','newyork','dubai','tokyo','jaipur','paris','sydney','capetown','singapore','saopaulo'].map(id=>ALLT().find(t=>t.id===id)).filter(t=>t.cc!==cc);
 if(!wq.trim())return(near.length?`<h2>Near you</h2><div class="wg">${near.map(wCard).join('')}</div>`:'')+`<h2>Around the world</h2><div class="wg">${pop.map(wCard).join('')}</div>${more.length?`<h2>More in ${LANDS[cc].n}</h2><div class="wg">${more.map(wCard).join('')}</div>`:''}<p class="note">Search for any of ${ALLT().length} cities, or type the name of your own town.</p>`;
 return(M.length?`<div class="wg" style="margin-top:12px">${M.map(wCard).join('')}</div>`:'')+(own?`<div class="join" style="margin-top:12px"><b>Build in ${esc(cap1(wq))}</b><p class="note">We make a town with the streets and buildings of its region.</p><label class="nfl">Country<select id="wcc">${Object.entries(LANDS).sort((a,b)=>a[1].n<b[1].n?-1:1).map(([k,L])=>`<option value="${k}" ${k===cc?'selected':''}>${L.n}</option>`).join('')}</select></label><button class="btn g wide" data-owntown="1" id="wown">Start here</button></div>`:'')}
const cap1=q=>{q=q.trim().slice(0,24);return q[0].toUpperCase()+q.slice(1)},homeUi=()=>`<div class="ph su"><div><h1>Where do you want to build?</h1><small>This is your home city. You can open offices in other cities later.</small></div></div><div class="pg sup"><input type="search" id="wsq" class="gsq" maxlength="28" placeholder="City or town" aria-label="Search for a city or town" autocomplete="off" value="${esc(wq)}"><div id="wls">${wList()}</div></div>`;
function pickHome(id){if(!S.setup||S.home)return;S.home=id;S.cityId=id;SFX.stamp();save();wq='';location.reload()}
addEventListener('input',e=>{if(e.target.id==='wsq'){wq=e.target.value;$('wls').innerHTML=wList()}if(e.target.id==='ctq'){wq=e.target.value;const y=$('ctl');if(y)y.innerHTML=ctList()}if(e.target.id==='wcc')wc=e.target.value});
addEventListener('click',e=>{const b=e.target.closest?.('[data-home0],[data-owntown]');if(!b)return;if(b.dataset.home0)return pickHome(b.dataset.home0);const t=ownTown(wq,$('wcc').value);if(S.setup&&!S.home){(S.towns??={})[t.id]=t;pickHome(t.id)}else{(S.towns??={})[t.id]=t;towns=S.towns;ensure(t.id);wq='';SFX.tap();save();render()}});
// The Cities page: your country first, then the rest of the world
const ctCard=t=>{const k=t.id,C=ensure(k),here=k===S.cityId,open=S.world[k]||here,w=worthNow(),lock=!open&&w<C.worth,poor=!open&&S.cash<C.fee,o=S.world[k];return`<div class="ct"><div class="ci" style="background-image:url(${picOf(k)})"></div><div class="cb2"><h1>${C.n}</h1><p>${C.d}</p><small>${here?'You are here':open?`${o.fin||0} buildings, ${lk(o.rent||0)} rent a month`:`Prices about ${C.m.toFixed(1)}× ${CITIES[HOME.id].n}`}</small>${here?'':`<button class="btn ${open||!lock&&!poor?'':'w'} wide" data-city="${k}" id="ct-${k}" ${lock||poor?'disabled':''}>${open?'Fly to '+C.n:lock?`Needs a net worth of ${cr(C.worth)}`:`Open an office, ${cr(C.fee)}`}</button>`}</div></div>`};
function ctList(){const A=[...ALLT(),...Object.values(S.towns||{})],q=wq.trim();if(q){const M=wMatch(),own=Object.values(S.towns||{}).filter(t=>flat0(t.n).includes(flat0(q)));return[...own,...M].map(ctCard).join('')||`<div class="join"><b>Add ${esc(cap1(q))}</b><p class="note">It is not on the map yet. Add it with the style of its country.</p><label class="nfl">Country<select id="wcc">${Object.entries(LANDS).sort((a,b)=>a[1].n<b[1].n?-1:1).map(([k,L])=>`<option value="${k}" ${k===(wc||HOME.cc)?'selected':''}>${L.n}</option>`).join('')}</select></label><button class="btn g wide" data-owntown="1">Add this town</button></div>`}
 const open=A.filter(t=>S.world[t.id]||t.id===S.cityId),near=A.filter(t=>t.cc===HOME.cc&&!open.includes(t)).sort((a,b)=>ensure(a.id).worth-ensure(b.id).worth),far=A.filter(t=>t.cc!==HOME.cc&&!open.includes(t)&&['london','newyork','dubai','singapore','tokyo','paris','jaipur','mumbai','sydney','barcelona','bangkok','saopaulo'].includes(t.id)).sort((a,b)=>ensure(a.id).worth-ensure(b.id).worth);return(MYCITY?myCt():'')+`<h2>Your cities</h2>${open.map(ctCard).join('')}${near.length?`<h2>${LANDS[HOME.cc].n}</h2>${near.map(ctCard).join('')}`:''}<h2>Around the world</h2>${far.map(ctCard).join('')}`}
