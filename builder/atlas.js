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
// ---------- A different street plan for every company ----------
// The city keeps its looks, areas, landmark and prices. Main roads, blocks, parks, towers and plots are laid out again from a number.
// The same city and number always give the same map, so friends in a shared city see one plan
function replan(C,sd){let q=sd%2147483646+1;const n01=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<6;i++)n01();const f=(a,b)=>a+(b-a)*n01(),r=(a,b)=>Math.round(f(a,b)),sg=()=>n01()<.5?-1:1,pick=a=>a[Math.min(a.length-1,n01()*a.length|0)],sea=C.north==='sea',top=sea?-158:-205;
 const avg=D=>(D.h[0]+D.h[1])/2,HI=(C.hi||[]).filter(D=>!D.keep&&(!sea||D.z0>-157||D.z1>-120)).sort((a,b)=>avg(b)-avg(a));
 for(let go=0;go<600;go++){const roads=[],W=(x)=>n01()<x?12:8;let id=0;const V=(x,w,a,b)=>roads.push({n:'v'+x+'_'+id++,w,p:[[x,a],[x,b]]}),Hz=(z,w,a,b)=>roads.push({n:'h'+z+'_'+id++,w,p:[[a,z],[b,z]]});
  const a=-r(134,166),e=r(140,188),zs=r(168,218),zt=sea?-158:C.lake?-r(132,137):-r(128,160),c1=r(-46,62),c2=n01()<.35?c1:r(-52,66);if(c1!==c2&&Math.abs(c1-c2)<26)continue;
  Hz(27.5,12,-420,420);if(sea){const w=r(3,6);roads.push({n:'shore',w:12,p:[[-420,-166],[-190,-166+w],[-60,-167],[70,-167+w],[190,-168],[420,-165]]})}
  const up=sea?-164:-420;V(a,W(.4),sea?-164:n01()<.6?-420:zt,300);V(e,W(.4),sea?-164:n01()<.6?-420:zt,300);const wc=12;if(c1===c2)V(c1,wc,C.truss||C.arches?-420:up,300);else{V(c1,wc,C.truss||C.arches?-420:up,27.5);V(c2,W(.6),27.5,300)}Hz(zs,W(.6),-420,420);if(!sea)Hz(zt,W(.35),n01()<.6?-420:a,n01()<.6?420:e);
  // inner quarters are cut again and again, each time from road to road, so streets meet in T-junctions instead of one big grid
  const G=f(84,122),L=[],cut=(x0,z0,x1,z1,d,o)=>{const w=x1-x0,h=z1-z0,m=Math.max(w,h);if(m>G*1.3||m>G*.98&&n01()<.5){const vx=w/h>1.15?1:h/w>1.15?0:n01()<.5?1:0,l=vx?w:h,t=Math.round((vx?x0:z0)+l*f(.36,.64)),A=t-(vx?x0:z0);if(A>=58&&l-A>=58){const wd=d===0&&n01()<.3?12:8;if(vx){V(t,wd,z0,z1);cut(x0,z0,t,z1,d+1,o);cut(t,z0,x1,z1,d+1,o)}else{Hz(t,wd,x0,x1);cut(x0,z0,x1,t,d+1,o);cut(x0,t,x1,z1,d+1,o)}return}}L.push({x0,z0,x1,z1,o,w,h})};
  // the walled old city needs one large block, taken before the rest is cut
  let OL=null;const N=[[a,zt,c1,27.5],[c1,zt,e,27.5]];if(C.old){const k=N[0][2]-N[0][0]>=170?0:N[1][2]-N[1][0]>=112?1:N[0][2]-N[0][0]>=112?0:-1;if(k<0)continue;let[x0,z0,x1,z1]=N[k];const lf=n01()<.5;if(x1-x0>106+58){const t=lf?x0+107:x1-107;V(t,8,z0,z1);if(lf){cut(t,z0,x1,z1,1);x1=t}else{cut(x0,z0,t,z1,1);x0=t}}if(z1-z0>100+44){const t=z0+100;Hz(t,8,x0,x1);cut(x0,t,x1,z1,1);z1=t}OL={x0,z0,x1,z1};N.splice(k,1)}
  for(const c of N)cut(...c,0);cut(a,27.5,c2,zs,0);cut(c2,27.5,e,zs,0);const inn=L.slice();
  const west=[[-300,sea?-158:zt,a,27.5],[-300,27.5,a,zs]],tw=n01()<.6?0:1,T=west[tw],tz=tw?r(27.5+58,Math.max(86,zs-54)):Math.round((Math.max(T[1],-150)+27.5)/2-n01()*8);if(T[3]-T[1]<112)continue;
  for(const c of[...west,[e,sea?-158:zt,300,27.5],[e,27.5,300,zs],[-300,zs,a,300],[a,zs,c2,300],[c2,zs,e,300],[e,zs,300,300],...(sea?[]:[[-300,-205,a,zt],[a,-205,c1,zt],[c1,-205,e,zt],[e,-205,300,zt]])])L.push({x0:c[0],z0:c[1],x1:c[2],z1:c[3],o:1,w:c[2]-c[0],h:c[3]-c[1]});
  const used=new Set(),take=(ok,s)=>{const o=inn.filter(b=>!used.has(b)&&ok(b)).sort((x,y)=>s(x)-s(y))[0];if(o)used.add(o);return o},mx=b=>(b.x0+b.x1)/2,mz=b=>(b.z0+b.z1)/2,out={};
  if(C.ring){const b=take(b=>b.w>=84&&b.h>=84,b=>Math.hypot(mx(b)-c1,mz(b)-20));if(!b)continue;out.ring=[mx(b),mz(b)];const v=n01()<.5;if(v){V(mx(b),8,b.z0,mz(b)-29);V(mx(b),8,mz(b)+29,b.z1)}else{Hz(mz(b),8,b.x0,mx(b)-29);Hz(mz(b),8,mx(b)+29,b.x1)}}
  if(C.park){const b=take(b=>b.w>=86&&b.h>=(C.park[3]>70?88:74),b=>(b.z0<0?0:90)+f(0,80));if(!b)continue;const w=Math.min(b.w-22,104),h=Math.min(b.h-20,96);out.park=[mx(b),mz(b),w,h];if(C.lm&&C.landmark!=='gateway')out.lm=[mx(b),mz(b)]}
  let lake=null;if(C.lake){const g=[[a,c1],[c1,e]].sort((x,y)=>(y[1]-y[0])-(x[1]-x[0]))[0];if(g[1]-g[0]<118)continue;lake=[(g[0]+g[1])/2,-180]}
  // the six areas: each main plot stands on the north side of a road, well away from the others
  const P={},off={mansa:20.6,jagat:19.9,tonk:20.6,vaishali:21.7,cscheme:20.8},sw=b=>{for(const R of roads)if(R.p.length===2&&R.p[0][1]===R.p[1][1]&&R.p[0][1]===b.z1&&R.p[0][0]<=b.x0&&R.p[1][0]>=b.x1)return R.w;return 0},pts=[];let bad=0;
  for(const k of['cscheme','tonk','jagat','vaishali','mansa']){const b=take(b=>b.w>=60&&b.h>=46&&sw(b)&&(k!=='cscheme'||b.z1===27.5||b.z0===27.5)&&pts.every(p=>Math.hypot(p[0]-mx(b),p[1]-b.z1+20)>66),b=>k==='cscheme'?Math.abs(mx(b)-c1):k==='jagat'?-b.z1+f(0,90):f(0,100));if(!b){bad=1;break}const m=b.w>84?34:b.w/2-2,x=r(b.x0+m,b.x1-m),z=b.z1-off[k]-(sw(b)>8?2:0);P[k]=[x,+z.toFixed(1)];b.pl=k;pts.push([x,z])}if(bad)continue;P.ajmer=[a-76,tz];
  // roundabouts on some of the big crossings
  const X=[[a,27.5],[e,27.5],[c1,27.5],[c2,27.5],[a,zs],[e,zs],[c2,zs],...(sea?[]:[[c1,zt],[a,zt]])],rb=[],nr=r(1,4);for(let i=0;i<20&&rb.length<nr;i++){const p=pick(X);if(rb.some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<110)||OL&&p[0]>OL.x0-14&&p[0]<OL.x1+14&&p[1]>OL.z0-14&&p[1]<OL.z1+14||pts.some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<36)||lake&&p[1]===zt)continue;rb.push([p[0],p[1],roads.some(R=>R.w>8&&(R.p[0][0]===p[0]&&R.p[1][0]===p[0]))?17:15])}
  // towers gather round the centre and thin out from there
  const cx=(c1+c2)/2,area=HI.reduce((s,D)=>s+(D.x1-D.x0)*(D.z1-D.z0),0)*f(.75,1.05),hi=[];let got=0;const free=L.filter(b=>!out.park||!(Math.abs(mx(b)-out.park[0])<1&&Math.abs(mz(b)-out.park[1])<1)).filter(b=>!out.ring||!(Math.abs(mx(b)-out.ring[0])<1&&Math.abs(mz(b)-out.ring[1])<1)).filter(b=>!(b.x1===a&&b.z0===T[1])&&!(lake&&b.z1===zt)&&!b.pl).map(b=>[b,Math.hypot(mx(b)-cx,mz(b)-15)+(b.o?70:0)+f(0,46)]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
  for(let i=0;i<free.length&&got<area&&HI.length;i++){const b=free[i];if(!b.o&&inn.filter(x=>x.hi).length>=inn.length*.42)continue;const D=HI[Math.min(HI.length-1,Math.floor(got/area*HI.length))];hi.push({...D,sd:0,x0:b.x0,z0:b.z0,x1:b.x1,z1:b.z1});b.hi=1;got+=b.w*b.h}if(sea)for(const D of C.hi||[])if(D.keep||!HI.includes(D))hi.push(D);
  const lo=L.filter(b=>!b.hi&&(b.o?n01()<.6:n01()<.16)).map(b=>({x0:b.x0,z0:b.z0,x1:b.x1,z1:b.z1,drop:.4,h:.8}));
  const skip=b=>out.ring&&Math.abs(mx(b)-out.ring[0])<1&&Math.abs(mz(b)-out.ring[1])<1&&0,colony=L.filter(b=>!skip(b)).map(b=>[b.x0,b.z0,b.x1,b.z1,b.w>b.h*1.25?0:b.h>b.w*1.25?1:n01()<.5?1:0]);
  // left and right swap in half of the maps
  const F=n01()<.5?-1:1;if(F<0){for(const R of roads){R.p=R.p.map(p=>[-p[0],p[1]]).reverse()}for(const k in P)P[k][0]*=-1;for(const o of rb)o[0]*=-1;for(const k of['ring','park','lm'])if(out[k])out[k][0]*=-1;if(lake)lake[0]*=-1;for(const D of[...hi,...lo])if(!(C.hi||[]).includes(D))[D.x0,D.x1]=[-D.x1,-D.x0];for(const c of colony)[c[0],c[2]]=[-c[2],-c[0]];if(OL)[OL.x0,OL.x1]=[-OL.x1,-OL.x0]}
  const B0=C.bend||{k:[[.1,.1]],wave:[],edge:[10,30,234,54,1.05,2]},B=Math.max(.08,...B0.k.map(k=>Math.hypot(...k))),kind=n01(),m=B*(kind<.2?.25:kind<.6?f(.5,.9):f(.9,1.12)),A=f(0,6.283),A2=f(0,6.283),w0=B0.wave?.length?Math.abs(B0.wave[0][0]):kind>.8?8:0,wv=w0*f(.6,1.15);
  const bend={at:[r(-30,40),r(-30,40)],k:[[Math.cos(A)*m,Math.sin(A)*m],[Math.cos(A2)*m*.42,Math.sin(A2)*m*.42]],wave:wv>3?[[sg()*wv,r(58,78),f(0,6),0],[sg()*wv*.9,r(58,78),f(0,6),1]]:[],turn:(sea?.1:C.north==='river'?.16:.42)*f(-1,1),edge:[r(-10,20),r(24,42),r(224,246),r(46,66),+f(.95,1.15).toFixed(2),+f(.5,6).toFixed(1)]};
  const plots={};for(const k in P)plots[k]={...C.plots?.[k],at:P[k]};const cc=F*c1;
  return{...C,seed:sd,roads,rb,colony,hi,lo,plots,bend,lake,old:OL?[(OL.x0+OL.x1)/2,(OL.z0+OL.z1)/2]:null,park:out.park||null,...(out.ring?{ring:out.ring}:{}),...(out.lm?{lm:out.lm}:{}),...(C.truss?{truss:[cc,...C.truss.slice(1)]}:{}),...(C.arches?{arches:[cc,...C.arches.slice(1)]}:{})}}
 return C}
// Real cities are not boxes. This plan has a river with bridges, forest, a highway around the town, avenues that run across the blocks
// from the centre, and districts that each sit at their own angle. Jaipur and Delhi follow their real maps
function replan3(C0,sd){let q=(sd-4e9)%2147483646+1;const pf=C0.n==='Jaipur'?'j':C0.n==='Delhi'?'d':'',C=pf==='d'?{...C0,north:'plain'}:C0;const n01=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<6;i++)n01();const f=(a,b)=>a+(b-a)*n01(),r=(a,b)=>Math.round(f(a,b)),sg=()=>n01()<.5?-1:1,pick=a=>a[Math.min(a.length-1,n01()*a.length|0)],sea=C.north==='sea',top=sea?-158:-205,V4=sd>=8e9;
 const avg=D=>(D.h[0]+D.h[1])/2,HI=(C.hi||[]).filter(D=>!D.keep&&(!sea||D.z0>-157||D.z1>-120)).sort((a,b)=>avg(b)-avg(a));
 for(let go=0;go<600;go++){const roads=[],W=(x)=>n01()<x?12:8;let id=0;const V=(x,w,a,b)=>roads.push({n:'v'+x+'_'+id++,w,p:[[x,a],[x,b]]}),Hz=(z,w,a,b)=>roads.push({n:'h'+z+'_'+id++,w,p:[[a,z],[b,z]]});
  const rv=C.north==='river'?'':pf==='j'?'mid':pf==='d'?'east':n01()<(sea?.35:.6)?(n01()<.6?'mid':'east'):'',rw=pf==='d'?26:rv==='east'?22:15,B1=rw/2+9.5,a=-r(rv==='mid'?166:138,178),e=r(rv==='east'?128:146,rv==='east'?150:186),zs=r(168,214),zt=sea?-158:C.lake?-r(132,137):-r(128,160),xr=rv==='mid'?a+r(76,84):rv==='east'?e+r(40,48):null,c1=r(rv==='mid'?-14:-46,pf==='j'?16:58),c2=n01()<.35?c1:r(rv==='mid'?-14:-52,60);if(rv==='mid'&&Math.min(c1,c2)-xr<54+B1)continue;const wet=L=>xr==null?L:L.flatMap(c=>c[0]<xr-8&&c[2]>xr+8?[[c[0],c[1],xr-B1,c[3]],[xr+B1,c[1],c[2],c[3]]]:[c]);if(c1!==c2&&Math.abs(c1-c2)<26)continue;
  Hz(27.5,12,-420,420);if(sea){const w=r(3,6);roads.push({n:'shore',w:12,p:[[-420,-166],[-190,-166+w],[-60,-167],[70,-167+w],[190,-168],[420,-165]]})}
  const up=sea?-164:-420;V(a,W(.4),sea?-164:n01()<.6?-420:zt,300);V(e,W(.4),sea?-164:n01()<.6?-420:zt,300);const wc=12;if(c1===c2)V(c1,wc,C.truss||C.arches?-420:up,300);else{V(c1,wc,C.truss||C.arches?-420:up,27.5);V(c2,W(.6),27.5,300)}Hz(zs,W(.6),-420,420);if(!sea)Hz(zt,W(.35),n01()<.6?-420:a,n01()<.6?420:e);
  // a road on both banks. Streets end on it, only the main roads have a bridge
  if(rv){if(rv==='mid')V(xr-B1,8,sea?-164:zt,zs);V(xr+B1,8,sea?-164:zt,zs)}
  // inner quarters are cut again and again, each time from road to road, so streets meet in T-junctions instead of one big grid
  let G=100;const L=[],cut=(x0,z0,x1,z1,d,o)=>{const w=x1-x0,h=z1-z0,m=Math.max(w,h);if(m>G*1.3||m>G*.98&&n01()<.5){const vx=w/h>1.15?1:h/w>1.15?0:n01()<.5?1:0,l=vx?w:h,t=Math.round((vx?x0:z0)+l*f(.36,.64)),A=t-(vx?x0:z0);if(A>=52&&l-A>=52){const wd=d===0&&n01()<.3?12:8;if(vx){V(t,wd,z0,z1);cut(x0,z0,t,z1,d+1,o);cut(t,z0,x1,z1,d+1,o)}else{Hz(t,wd,x0,x1);cut(x0,z0,x1,t,d+1,o);cut(x0,t,x1,z1,d+1,o)}return}}L.push({x0,z0,x1,z1,o,w,h})};
  // the walled old city needs one large block, taken before the rest is cut
  let OL=null;const N=wet([[a,zt,c1,27.5],[c1,zt,e,27.5]]);if(C.old){let k=-1;for(let i=0;i<N.length;i++)if(N[i][2]-N[i][0]>=108&&(k<0||pf!=='d'||n01()<.5))k=i;if(k<0)continue;let[x0,z0,x1,z1]=N[k];const lf=pf==='j'?false:n01()<.5;if(x1-x0>106+58){const t=lf?x0+107:x1-107;V(t,8,z0,z1);if(lf){cut(t,z0,x1,z1,1);x1=t}else{cut(x0,z0,t,z1,1);x0=t}}if(z1-z0>100+44){const t=z0+100;Hz(t,8,x0,x1);cut(x0,t,x1,z1,1);z1=t}OL={x0,z0,x1,z1};N.splice(k,1)}
  for(const c of[...N,...wet([[a,27.5,c2,zs],[c2,27.5,e,zs]])]){G=f(66,124);cut(...c,0)}const inn=L.slice();
  const west=[[-300,sea?-158:zt,a,27.5],[-300,27.5,a,zs]],tw=n01()<.6?0:1,T=west[tw],tz=tw?r(27.5+58,Math.max(86,zs-54)):Math.round((Math.max(T[1],-150)+27.5)/2-n01()*8);if(T[3]-T[1]<112)continue;
  const GR=[],gs=pf==='j'?'e':pf==='d'?'w':pick(['e','w','es','','ws']);for(const c of wet([...west,[e,sea?-158:zt,300,27.5],[e,27.5,300,zs],[-300,zs,a,300],[a,zs,c2,300],[c2,zs,e,300],[e,zs,300,300],...(sea?[]:[[-300,-205,a,zt],[a,-205,c1,zt],[c1,-205,e,zt],[e,-205,300,zt]])])){const tn=c[0]===T[0]&&c[1]===T[1];if(!tn&&(rv==='east'&&c[0]===e&&c[2]===xr-B1||gs[0]==='e'&&c[0]>=e||gs[0]==='w'&&c[2]<=a||gs[1]==='s'&&c[1]===zs&&n01()<.5)){GR.push(c);continue}L.push({x0:c[0],z0:c[1],x1:c[2],z1:c[3],o:1,w:c[2]-c[0],h:c[3]-c[1]})}
  const used=new Set(),take=(ok,s)=>{const o=inn.filter(b=>!used.has(b)&&ok(b)).sort((x,y)=>s(x)-s(y))[0];if(o)used.add(o);return o},mx=b=>(b.x0+b.x1)/2,mz=b=>(b.z0+b.z1)/2,out={};
  if(C.ring){const b=take(b=>b.w>=92&&b.h>=92,b=>Math.hypot(mx(b)-c1,mz(b)-20));if(!b)continue;out.ring=[mx(b),mz(b)];const v=n01()<.5;if(v){V(mx(b),8,b.z0,mz(b)-29);V(mx(b),8,mz(b)+29,b.z1)}else{Hz(mz(b),8,b.x0,mx(b)-29);Hz(mz(b),8,mx(b)+29,b.x1)}out.rb=b}
  if(C.park){const b=take(b=>b.w>=86&&b.h>=(C.park[3]>70?88:74),b=>(b.z0<0?0:90)+f(0,80));if(!b)continue;const w=Math.min(b.w-22,104),h=Math.min(b.h-20,96);out.park=[mx(b),mz(b),w,h];if(C.lm&&C.landmark!=='gateway')out.lm=[mx(b),mz(b)]}
  let lake=null;if(C.lake){const g=wet([[a,0,c1,1],[c1,0,e,1]]).map(c=>[c[0],c[2]]).sort((x,y)=>(y[1]-y[0])-(x[1]-x[0]))[0];if(g[1]-g[0]<118)continue;lake=[(g[0]+g[1])/2,-180]}
  // the six areas: each main plot stands on the north side of a road, well away from the others
  const P={},off={mansa:20.6,jagat:19.9,tonk:20.6,vaishali:21.7,cscheme:20.8},sw=b=>{for(const R of roads)if(R.p.length===2&&R.p[0][1]===R.p[1][1]&&R.p[0][1]===b.z1&&R.p[0][0]<=b.x0&&R.p[1][0]>=b.x1)return R.w;return 0},pts=[];let bad=0;
  for(const k of['cscheme','tonk','jagat','vaishali','mansa']){const b=take(b=>b.w>=60&&b.h>=46&&sw(b)&&(k!=='cscheme'||b.z1===27.5||b.z0===27.5)&&pts.every(p=>Math.hypot(p[0]-mx(b),p[1]-b.z1+20)>66),b=>k==='cscheme'?Math.abs(mx(b)-c1):k==='jagat'?-b.z1+f(0,90):f(0,100));if(!b){bad=1;break}const m=b.w>84?34:b.w/2-2,x=r(b.x0+m,b.x1-m),z=b.z1-off[k]-(sw(b)>8?2:0);P[k]=[x,+z.toFixed(1)];b.pl=k;pts.push([x,z])}if(bad)continue;P.ajmer=[a-76,tz];
  // avenues straight across the blocks, from the centre outwards
  const dg=(p,q,w=8,dry=0)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),sd2=(x,z)=>{const u=q[0]-p[0],v=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*u+(z-p[1])*v)/(l*l)));return Math.hypot(x-p[0]-t*u,z-p[1]-t*v)},box=(x,z,w,h)=>{for(let i=0;i<=8;i++)for(let j=0;j<=8;j++)if(sd2(x+(i/8-.5)*w,z+(j/8-.5)*h)<w0)return true;return false},w0=w/2+3;if(l<60||pts.some(o=>sd2(o[0],o[1])<w/2+20))return false;if(sd2(P.ajmer[0],P.ajmer[1])<90)return false;if(OL&&box((OL.x0+OL.x1)/2,(OL.z0+OL.z1)/2,96,88))return false;if(out.park&&box(...out.park))return false;if(lake&&sd2(...lake)<54)return false;if(dry)return true;roads.push({n:'d'+Math.round(p[0])+'_'+id++,w,p:[p,q]});return true},hub=[c1,27.5],ends=[[a,zt],[e,zt],[a,zs],[e,zs],[c2,zs],[(c1+e)/2|0,zt]];let nd=0;
  // plans from 2027: an avenue leaves from a roundabout and turns to meet the last street squarely, so no crossing is a wide patch of tar
  const hubOk=!(xr!=null&&Math.abs(hub[0]-xr)<30)&&!(OL&&hub[0]>OL.x0-14&&hub[0]<OL.x1+14&&hub[1]>OL.z0-14&&hub[1]<OL.z1+14)&&!pts.some(o=>Math.hypot(o[0]-hub[0],o[1]-hub[1])<36);
  if(V4&&hubOk){for(let i=ends.length;i--;){const j=n01()*(i+1)|0;[ends[i],ends[j]]=[ends[j],ends[i]]}const gx=[];for(const A of roads)for(const B of roads){const[a1,a2]=A.p,[b1,b2]=B.p;if(A.p.length>2||B.p.length>2||a1[0]!==a2[0]||b1[1]!==b2[1])continue;if(a1[0]>=b1[0]-1&&a1[0]<=b2[0]+1&&b1[1]>=Math.min(a1[1],a2[1])-1&&b1[1]<=Math.max(a1[1],a2[1])+1)gx.push([a1[0],b1[1]])}const near4=(p,q)=>gx.some(o=>{if(Math.hypot(o[0]-p[0],o[1]-p[1])<20)return false;const u=q[0]-p[0],v=q[1]-p[1],t=Math.max(0,Math.min(1,((o[0]-p[0])*u+(o[1]-p[1])*v)/(u*u+v*v)));return Math.hypot(o[0]-p[0]-t*u,o[1]-p[1]-t*v)<23});const ang=[];for(const t of ends){if(nd>=3)break;const dx=t[0]-hub[0],dz=t[1]-hub[1],X=Math.abs(dx),Y=Math.abs(dz);if(Math.min(X,Y)<Math.max(X,Y)*.46)continue;const A0=Math.atan2(dz,dx);if(ang.some(q=>Math.abs(Math.atan2(Math.sin(q-A0),Math.cos(q-A0)))<.7))continue;const J=X<Y?[t[0]-Math.sign(dx)*38,t[1]]:[t[0],t[1]-Math.sign(dz)*38],M=X<Y?[J[0],J[1]-Math.sign(dz)*30]:[J[0]-Math.sign(dx)*30,J[1]];if(xr!=null&&(Math.abs(M[0]-xr)<26||Math.abs(J[0]-xr)<26))continue;if(Math.min(Math.abs(M[0]-hub[0]),Math.abs(M[1]-hub[1]))<22)continue;if(near4(hub,M)||!dg(hub,M,8,1)||Math.hypot(M[0]-J[0],M[1]-J[1])<20||pts.some(o=>Math.hypot(o[0]-J[0],o[1]-J[1])<26||Math.hypot(o[0]-M[0],o[1]-M[1])<28))continue;roads.push({n:'d'+Math.round(t[0])+'_'+id++,w:8,p:[hub,M,J]});ang.push(A0);nd++}}
  else if(V4);else if(out.rb){const b=out.rb,o=out.ring;for(const c of[[b.x0,b.z0],[b.x1,b.z0],[b.x0,b.z1],[b.x1,b.z1]]){const l=Math.hypot(c[0]-o[0],c[1]-o[1]);dg([o[0]+(c[0]-o[0])*31/l,o[1]+(c[1]-o[1])*31/l],c)}for(const[c,t]of[[[b.x0,b.z0],[a,zt]],[[b.x1,b.z0],[e,zt]],[[b.x0,b.z1],[a,zs]],[[b.x1,b.z1],[e,zs]]])if(nd<3&&Math.abs(c[0]-t[0])>40&&Math.abs(c[1]-t[1])>40&&dg(c,t))nd++}
  if(!V4)for(let i=ends.length;i--;){const j=n01()*(i+1)|0;[ends[i],ends[j]]=[ends[j],ends[i]]}if(!V4)for(const t of ends){if(nd>=5)break;const h=t[1]>27.5?[c2,27.5]:hub;if(Math.abs(t[0]-h[0])>52&&dg(h,t,nd?8:12))nd++}if(nd<(V4?(go<260?1:0):go<260?3:go<420?2:0))continue;
  // roundabouts on some of the big crossings
  const X=[[a,27.5],[e,27.5],[c1,27.5],[c2,27.5],[a,zs],[e,zs],[c2,zs],...(sea?[]:[[c1,zt],[a,zt]])],rb=[],nr=r(1,4);for(let i=0;i<24&&rb.length<Math.max(2,nr);i++){const p=i?pick(X):hub;if(xr!=null&&Math.abs(p[0]-xr)<30)continue;if(rb.some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<110)||OL&&p[0]>OL.x0-14&&p[0]<OL.x1+14&&p[1]>OL.z0-14&&p[1]<OL.z1+14||pts.some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<36)||lake&&p[1]===zt)continue;rb.push([p[0],p[1],roads.some(R=>R.w>8&&(R.p[0][0]===p[0]&&R.p[1][0]===p[0]))?17:15])}
  // towers gather round the centre and thin out from there
  const cx=(c1+c2)/2,area=HI.reduce((s,D)=>s+(D.x1-D.x0)*(D.z1-D.z0),0)*f(.75,1.05),hi=[];let got=0;const free=L.filter(b=>!out.park||!(Math.abs(mx(b)-out.park[0])<1&&Math.abs(mz(b)-out.park[1])<1)).filter(b=>!out.ring||!(Math.abs(mx(b)-out.ring[0])<1&&Math.abs(mz(b)-out.ring[1])<1)).filter(b=>!(b.x1===a&&b.z0===T[1])&&!(lake&&b.z1===zt)&&!b.pl).map(b=>[b,Math.hypot(mx(b)-cx,mz(b)-15)+(b.o?70:0)+f(0,46)]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
  for(let i=0;i<free.length&&got<area&&HI.length;i++){const b=free[i];if(!b.o&&inn.filter(x=>x.hi).length>=inn.length*.42)continue;const D=HI[Math.min(HI.length-1,Math.floor(got/area*HI.length))];hi.push({...D,sd:0,x0:b.x0,z0:b.z0,x1:b.x1,z1:b.z1});b.hi=1;got+=b.w*b.h}if(sea)for(const D of C.hi||[])if(D.keep||!HI.includes(D))hi.push(D);
  const lo=L.filter(b=>!b.hi&&(b.o?n01()<.6:n01()<.16)).map(b=>({x0:b.x0,z0:b.z0,x1:b.x1,z1:b.z1,drop:.4,h:.8}));
  const skip=b=>out.ring&&Math.abs(mx(b)-out.ring[0])<1&&Math.abs(mz(b)-out.ring[1])<1&&0,colony=L.filter(b=>!skip(b)).map(b=>[b.x0,b.z0,b.x1,b.z1,b.w>b.h*1.25?0:b.h>b.w*1.25?1:n01()<.5?1:0]);
  // left and right swap in half of the maps
  const F=pf?1:n01()<.5?-1:1;if(F<0){for(const R of roads){R.p=R.p.map(p=>[-p[0],p[1]]).reverse()}for(const k in P)P[k][0]*=-1;for(const o of rb)o[0]*=-1;for(const k of['ring','park','lm'])if(out[k])out[k][0]*=-1;if(lake)lake[0]*=-1;for(const D of[...hi,...lo])if(!(C.hi||[]).includes(D))[D.x0,D.x1]=[-D.x1,-D.x0];for(const c of[...colony,...GR])[c[0],c[2]]=[-c[2],-c[0]];if(OL)[OL.x0,OL.x1]=[-OL.x1,-OL.x0]}
  // the shape on the map: bulging rings, one sweeping curve, and districts turned a little each their own way
  const K=[1,.95,.9,.8].map(v=>{const t=f(0,6.283),l=v*f(.5,1);return[Math.cos(t)*l,Math.sin(t)*l]}),top3=(()=>{let b=0;for(let i=0;i<48;i++)for(const R of[.35,.6,.78]){const x=Math.cos(i*.1309)*R,y=Math.sin(i*.1309)*R;let u=0,v=0,pr=1,pi=0;K.forEach((k,n)=>{const t=pr*x-pi*y;pi=pr*y+pi*x;pr=t;u+=(n+2)*(k[0]*pr-k[1]*pi);v+=(n+2)*(k[0]*pi+k[1]*pr)});b=Math.max(b,Math.hypot(u,v))}return b})(),gain=(sea?.3:C.north==='river'?.32:f(.4,.47))/top3;const fx=[out.ring,...rb.map(b=>[b[0],b[1]]),...pts,OL&&[(OL.x0+OL.x1)/2*1,(OL.z0+OL.z1)/2]].filter(Boolean),tq=fx.reduce((L,p)=>L.some(t=>Math.hypot(t[0]-p[0],t[1]-p[1])<78)?L:[...L,[p[0],p[1],r(66,84),sg()*f(.3,.62)]],[]),nt=tq.length+3;for(let i=0;i<60&&tq.length<nt;i++){const p=[r(-210,210),r(sea?-90:-170,240)],R=f(62,96);if(tq.some(t=>Math.hypot(t[0]-p[0],t[1]-p[1])<(t[2]+R)*.8))continue;tq.push([p[0],p[1],R,sg()*f(.32,.62)*(sea&&p[1]<-40?.4:1)])}
  const bend={at:[r(-20,25),r(20,50)],reach:246,k:K.map(k=>[k[0]*gain,k[1]*gain]),wave:[[sg()*f(10,15),r(50,72),f(0,6),0],[sg()*f(9,14),r(50,72),f(0,6),1]],bar:f(.12,.3),tw:tq,keep:pts.map(p=>[p[0],p[1]]),turn:(sea?.1:C.north==='river'?.14:pf?.08:.4)*f(-1,1),edge:[r(-6,14),r(30,42),r(232,250),r(36,54),+f(1,1.15).toFixed(2),+f(.5,6).toFixed(1)]};
  const river=xr==null?null:{x:F*xr,w:rw,z0:sea?-172:-420,z1:420},forest=GR;
  const plots={};for(const k in P)plots[k]={...C.plots?.[k],at:P[k]};const cc=F*c1;
  return{...C,seed:sd,v4:V4?1:0,river,forest,roads,rb,colony,hi,lo,plots,bend,lake,old:OL?[(OL.x0+OL.x1)/2,(OL.z0+OL.z1)/2]:null,park:out.park||null,...(out.ring?{ring:out.ring}:{}),...(out.lm?{lm:out.lm}:{}),...(C.truss?{truss:[cc,...C.truss.slice(1)]}:{}),...(C.arches?{arches:[cc,...C.arches.slice(1)]}:{})}}
 return C}
const PLAN0={...CITIES};
// S.map holds the number of the street plan of every city you have been to. 0 is the plan from before cities were random
function cityPlan(id){if(id==='my'||id.startsWith('v_')||!ensure(id))return;PLAN0[id]??=CITIES[id];let sd=S.map?.[id];if(sd==null){if(S.net){if(S.net.gen==null)sd=0;else sd=S.net.gen?seedOf(S.net.code+id)%2e9+(S.net.gen>2?8e9:S.net.gen>1?4e9:0):0}else sd=8e9+Math.floor(Math.random()*2e9);if(!S.net||S.net.gen!=null)(S.map??={})[id]=sd}const c=CITIES[id];if((c.seed||0)===sd)return;const n=sd>=4e9?replan3(PLAN0[id],sd):sd?replan(PLAN0[id],sd):{...PLAN0[id]};for(const k of['m','fee','worth'])n[k]=c[k];CITIES[id]=n}

// ---------- Home: the country you start in sets the money, the words and the price of everywhere else ----------
let HOME={id:'jaipur',cc:'in',m:1},towns={};const townOf=id=>TOWN[id]||towns[id],ccOf=id=>id==='my'||id?.startsWith('v_')?HOME.cc:CC0[id]||townOf(id)?.cc||'in',mOf=id=>ORIG[id]?.m??townOf(id)?.m??1;
// Entry costs and price levels, seen from your home city
function terms(id){const C=CITIES[id];if(id==='my'||id.startsWith('v_'))return C;if(HOME.cc==='in'&&ORIG[id]&&HOME.id==='jaipur')return Object.assign(C,ORIG[id]);if(id===HOME.id)return Object.assign(C,{m:1,fee:0,worth:0});const rel=mOf(id)/HOME.m,near=ccOf(id)===HOME.cc;C.m=+Math.max(.6,Math.min(4.5,rel*(HOME.cc==='in'&&!near?.9:1))).toFixed(2);C.fee=+Math.max(2,(near?2:6)*C.m).toFixed(0);C.worth=+Math.max(near?22:70,(near?55:120)*C.m).toFixed(0);return C}
function ensure(id){if(CITIES[id])return CITIES[id];if(id==='my')return S.my?CITIES.my=myCity():null;if(id.startsWith('v_')){const q=S.vis?.[id];return q?.P?CITIES[id]=myCity(q.P,q.by):null}const t=townOf(id);if(!t)return null;CITIES[id]=makeTown(t);return terms(id)}
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
// ---------- New streets for a city you already have ----------
// Everything you own moves along: plots, buildings, houses, big projects and metro lines get a place on the new map.
// If something finds no place after a few tries, the old map comes back untouched
function moveIn(l){const T={...l,at:[0,0]},P=()=>{delete T.fr;return V3.rect(T)};let q=null;const A=V3.avenues();for(const R of A){const[x0,z0]=R.p[0],[x1,z1]=R.p.at(-1),L=Math.hypot(x1-x0,z1-z0);if(R.p.length>2)continue;const u=(x1-x0)/L,v=(z1-z0)/L;for(let t=24;t<L-24;t+=6)for(const e of[-1,1]){const x=x0+u*t,z=z0+v*t;if(Math.abs(x)>170||z>235||z<-140)continue;for(const sd of[l.h*1.6,l.h*1.2+3]){T.at=[+(x-v*e*(R.w/2+4+sd/2)).toFixed(1),+(z+u*e*(R.w/2+4+sd/2)).toFixed(1)];const b=P(),s=Math.hypot(b.x-(BASE0[l.base]?.[0]??0),b.z-(BASE0[l.base]?.[1]??0));if(q&&s>=q[1]||!V3.freeLand(b,S)||V3.roadShare(T)>0)continue;q=[T.at,s]}}}return q?.[0]}
// The picture you see while a city is being drawn. The bar moves by itself, so it keeps going while the phone is busy
const nap=ms=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,ms)));
async function cityLoad(id,job){let e=$('cload');if(!e){e=document.createElement('div');e.id='cload';$('load').after(e)}const t0=Date.now(),say=t=>{const p=e.querySelector('p');if(p)p.textContent=t};
 e.innerHTML=`<i class="bg" style="background-image:url(${picOf(id)})"></i><div><h1>${esc(CITIES[id]?.n||ensure(id)?.n||'')}</h1><span class="lbar"><i></i></span><p>Drawing the roads</p></div>`;e.className='on';await nap(120);const V=window.V3,p0=V?.paused;if(V)V.paused=true;
 try{return await job(say)}finally{if(V)V.paused=p0;say('Almost ready');await nap(30);await V?.settle?.();await nap(Math.max(0,700-Date.now()+t0));e.className='bye';setTimeout(()=>{if(e.className==='bye'){e.className='';e.innerHTML=''}},450)}}
let moving=0;const newStreets=()=>{if(moving)return;moving=1;return cityLoad(S.cityId,moveCity).finally(()=>moving=0)};
async function moveCity(say){const id=S.cityId;if(!solid||S.net||id==='my'||id.startsWith('v_')||S.phase!=='plots')return;const J=k=>JSON.stringify(S[k]??null),K=['lots','own','homes','mega','metro','bots','tenders','map','eye'],back=Object.fromEntries(K.map(k=>[k,J(k)])),sites=(S.mega||[]).filter(m=>m.city===id&&!m.lost).length;let ok=false;const undo=()=>{for(const k of K)S[k]=JSON.parse(back[k])??(k==='map'?{}:k==='lots'||k==='own'||k==='homes'?{}:k==='eye'?null:k==='metro'?undefined:[])};
 for(let go=0;go<6&&!ok;go++){if(go){undo();say(['','Moving your buildings','Finding room for everything','Trying another layout','Almost there','One more try'][go]);await nap(30)}const keep=Object.entries(S.lots).filter(([k])=>S.own[k]!=null||S.done.some(r=>r.p===k&&!r.failed)||(S.jobs||[]).some(j=>j.p===k)||(S.bots||[]).some(b=>b.p===k));S.lots={};S.eye=null;S.tenders=S.tenders.filter(t=>t.city!==id);
  const M=S.mega.filter(m=>m.city===id&&!m.lost);S.mega=S.mega.filter(m=>!M.includes(m));(S.map??={})[id]=8e9+Math.floor(Math.random()*2e9);useCity();V3.city(cityOf(),1);V3.resettle(S);ok=true;
  for(const m of M.sort((a,b)=>b.site.w*b.site.d-a.site.w*a.site.d)){const q=V3.bigSite(S,m.type);if(!q){ok=false;break}m.site=q;S.mega.push(m)}if(!ok)continue;
  const bot=k=>(S.bots||[]).some(b=>b.p===k)?1:0,area=l=>l.w*l.h/((l.box||1.33)**2);for(const[k,l]of keep.sort((a,b)=>bot(a[0])-bot(b[0])||area(b[1])-area(a[1]))){delete l.fr;let at=null;if(go||keep.length>24||l.box)at=V3.tight(S,l);else if(l.box||l.house)at=moveIn(l);else for(const b of[l.base,...HOMES_BASE.filter(b=>b!==l.base&&!PLOTS[b].town)]){const L=V3.spot(S,b,l.w,l.h);if(L.length){at=L[Math.random()*L.length|0];break}}if(!at)window.MVL=[go,k,Object.keys(S.lots).length,keep.length];if(!at){if((S.bots||[]).some(b=>b.p===k)){S.bots=S.bots.filter(b=>b.p!==k);continue}ok=false;break}l.at=at;S.lots[k]=l;addLots();l.ids=V3.covered(PLOTS[k],S);l.v=l.box?3:4}if(!ok)continue;
  const L=S.metro?.[id]||[];if(L.length){const R=V3.routes();if(R.length<L.length){ok=false;continue}L.forEach((l,i)=>{const r=R[i];l.n=r.n;l.h=r.h;l.st=namesOf(r);l.ar=[...new Set(r.st.map(s=>nearArea(s[0],s[1])))]})}}
 if(!ok){undo();useCity();V3.city(cityOf());toast('Too much is built here to move it all. Your map stays as it was')}
 else{V3.finish();toast('New streets. Everything you own moved along')}
 addLots();fixLots();fixWays();restock();seedBots();refreshTenders();gv=pick=pinned=null;S.tab='map';save();V3ver();render();if(ok)SFX.win();return ok}
// Anything of yours that no street reaches moves to the nearest place that has one
function fixWays(){if(!solid||S.net||S.cityId==='my'||S.cityId.startsWith('v_')||!V3.wayOut)return;let ch=0;const far=(o,r,b)=>{const g=V3.wayOut(o,r,V3.landOf(S),46,b);return g==null||g>18},side=P=>((Math.round(-V3.frame(P).ry/(Math.PI/2))%4)+4)%4;
 for(const m of S.mega.filter(m=>m.city===S.cityId&&!m.lost&&m.type!=='airport')){if(!far(m.site,V3.faceOf(m,S)))continue;const o=m.site;S.mega=S.mega.filter(x=>x!==m);const q=V3.bigSite(S,m.type);if(q){m.site=q;ch=1}else m.site=o;S.mega.push(m)}
 for(const[k,l]of Object.entries(S.lots)){if(l.house||!PLOTS[k]||S.phase!=='plots'&&S.p===k||!far(V3.rect(PLOTS[k]),side(PLOTS[k]),1))continue;if(l.market&&S.own[k]==null&&!builtOn(k)){delete S.lots[k];addLots();ch=1;continue}const r=l.r;delete S.lots[k];addLots();const at=V3.tight(S,l);if(at){l.at=at;delete l.fr;ch=1}else if(r!=null)l.r=r;S.lots[k]=l;addLots();if(at)l.ids=V3.covered(PLOTS[k],S)}
 if(ch)save()}
// a city still on an older plan offers the new one on the map, for the first few visits
const oldMap=()=>!S.net&&S.cityId!=='my'&&!S.cityId.startsWith('v_')&&(S.map?.[S.cityId]||0)<8e9&&(S.nm4||0)<8;addEventListener('load',()=>setTimeout(()=>{try{if(oldMap()){S.nm4=(S.nm4||0)+1;save()}}catch{}},9000));let nmT=0;addEventListener('click',e=>{const b=e.target.closest?.('#newmap');if(!b)return;if(Date.now()-nmT>8000){nmT=Date.now();b.querySelector('span').lastChild.textContent='Everything you own moves along. Tap again';return}nmT=0;newStreets()});
let rdT=0;const rdBtn=()=>S.net||S.cityId==='my'||S.cityId.startsWith('v_')?'':`<button class="btn w opt" id="redraw">Give ${cityOf().n} new streets<small>A different map. Everything you own moves along</small></button>`;
addEventListener('click',e=>{const b=e.target.closest?.('#redraw');if(!b)return;if(Date.now()-rdT>4000){rdT=Date.now();b.firstChild.textContent='Tap again to change the map';return}rdT=0;newStreets()});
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
 const open=A.filter(t=>S.world[t.id]||t.id===S.cityId),near=A.filter(t=>t.cc===HOME.cc&&!open.includes(t)).sort((a,b)=>ensure(a.id).worth-ensure(b.id).worth),far=A.filter(t=>t.cc!==HOME.cc&&!open.includes(t)&&['london','newyork','dubai','singapore','tokyo','paris','jaipur','mumbai','sydney','barcelona','bangkok','saopaulo'].includes(t.id)).sort((a,b)=>ensure(a.id).worth-ensure(b.id).worth);return(MYCITY?myCt():'')+`<h2>Your cities</h2>${open.map(ctCard).join('')}${rdBtn()}${near.length?`<h2>${LANDS[HOME.cc].n}</h2>${near.map(ctCard).join('')}`:''}<h2>Around the world</h2>${far.map(ctCard).join('')}`}
