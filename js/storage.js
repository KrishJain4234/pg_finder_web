const keys= {
  users:'pgf_users',properties:'pgf_properties',favourites:'pgf_favourites',comparison:'pgf_comparison',enquiries:'pgf_enquiries',bookings:'pgf_bookings',negotiations:'pgf_negotiations',messages:'pgf_messages',notifications:'pgf_notifications',session:'pgf_session'
};

const seedImages=['https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?auto=format&fit=crop&w=1000&q=80','https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80','https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80'];

const seedProps=[['Urban Nest Coliving','Koramangala','₹18,500','Girls','Double sharing',12,['Wi-Fi','Food included','Laundry','AC']],['The Hive Residency','HSR Layout','₹14,000','Co-ed','Triple sharing',18,['Wi-Fi','Attached bathroom','Food included']],['Bluebell Homes','Whitefield','₹16,500','Boys','Single sharing',8,['Wi-Fi','AC','Parking','Laundry']],['Casa Living','Marathahalli','₹12,500','Co-ed','Double sharing',14,['Food included','Wi-Fi','Power backup']],['Mango Tree PG','BTM Layout','₹10,000','Girls','Triple sharing',22,['Wi-Fi','Laundry','Housekeeping']],['Green View Stays','Electronic City','₹9,500','Boys','Four sharing',26,['Food included','Wi-Fi','Parking']],['Oak & Ivy Living','Indiranagar','₹21,000','Co-ed','Single sharing',5,['AC','Wi-Fi','Gym','Laundry']],['Lakeview Comforts','Bellandur','₹15,000','Girls','Double sharing',9,['Attached bathroom','Food included','Wi-Fi']],['Skyline Homes','Hebbal','₹11,500','Boys','Triple sharing',16,['Wi-Fi','Power backup','Laundry']],['Serene Spaces','Jayanagar','₹17,000','Co-ed','Double sharing',7,['AC','Wi-Fi','Food included']]].map((p,i)=>( {
  id:'pg-'+(i+1),name:p[0],area:p[1],rent:p[2],gender:p[3],sharing:p[4],beds:p[5],amenities:p[6],deposit:'₹25,000',address:`${12+i}, 2nd Main Road, ${p[1]}, Bengaluru, Karnataka 5600${10+i}`,description:`A thoughtfully managed, move-in ready PG in ${p[1]} designed for comfortable city living. Enjoy bright common spaces, reliable utilities and a friendly resident community.`,rules:'No smoking indoors · Visitors until 10 PM · Quiet hours after 11 PM',food:p[6].includes('Food included')?'Breakfast and dinner included':'Food available at an additional monthly charge',images:[seedImages[i%3],seedImages[(i+1)%3],seedImages[(i+2)%3]],operatorId:'op-demo',operatorName:'Arjun Mehta',operatorPhone:'+919876543210',createdAt:Date.now()-i*86400000,active:true
}));

function read(k, fallback=[]) {
  try {
    return JSON.parse(localStorage.getItem(keys[k]))??fallback
  }catch {
    return fallback
  }
}
function write(k,v) {
  localStorage.setItem(keys[k],JSON.stringify(v));
  return v
}
function uid(prefix='id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,7)}`
}
function initStore() {
  if(!localStorage.getItem(keys.users))write('users',[ {
    id:'student-demo',name:'Aarav Sharma',email:'student@pgfinder.test',password:'student123',role:'student'
  }, {
    id:'op-demo',name:'Arjun Mehta',email:'operator@pgfinder.test',password:'operator123',role:'operator'
  }]);
  if(!localStorage.getItem(keys.properties))write('properties',seedProps);
  for(const k of ['favourites','comparison','enquiries','bookings','negotiations','messages','notifications'])if(!localStorage.getItem(keys[k]))write(k,[])
}
function currentUser() {
  const id=localStorage.getItem(keys.session);
  return read('users',[]).find(u=>u.id===id)||null
}
function setSession(id) {
  localStorage.setItem(keys.session,id)
}
function clearSession() {
  localStorage.removeItem(keys.session)
}
function getProp(id) {
  return read('properties',[]).find(p=>p.id===id)
}
function notify(userId,title,text,type='info') {
  const n=read('notifications');
  n.unshift( {
    id:uid('note'),userId,title,text,type,read:false,createdAt:Date.now()
  });
  write('notifications',n)
}
export {
  keys,read,write,uid,initStore as init,currentUser,setSession,clearSession,getProp as prop,notify
};
