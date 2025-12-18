const state = {
  mood:null, cry:null, social:null,
  health:null, weather:null, symptoms:[]
};

function classifyCryReason(t="") {
  t = t.toLowerCase();
  if (/exam|work|stress|deadline/.test(t)) return "Stress";
  if (/friend|family|relationship/.test(t)) return "Relationships";
  if (/alone|lonely/.test(t)) return "Loneliness";
  if (/pain|period|sick/.test(t)) return "Health";
  if (/tired|burnout/.test(t)) return "Overwhelm";
  return "Unknown";
}

function setup(group,key){
  document.querySelectorAll(`#${group} button`).forEach(b=>{
    b.onclick=()=>{
      document.querySelectorAll(`#${group} button`)
        .forEach(x=>x.classList.remove("active"));
      b.classList.add("active");
      state[key]=b.textContent;

      if(key==="cry")
        document.getElementById("cryReason")
          .classList.toggle("hidden",b.textContent==="No");

      if(key==="health")
        document.getElementById("symptoms")
          .classList.toggle("hidden",b.textContent!=="Not okay");
    };
  });
}

["mood","cry","social","health","weather"].forEach(k=>setup(k,k));

document.querySelectorAll(".chips button").forEach(b=>{
  b.onclick=()=>{
    b.classList.toggle("active");
    state.symptoms.includes(b.textContent)
      ? state.symptoms = state.symptoms.filter(x=>x!==b.textContent)
      : state.symptoms.push(b.textContent);
  };
});

function saveDay(){
  const date = document.getElementById("date").value;
  if(!date) return alert("Pick a date");

  const cryReason = document.getElementById("cryReason").value;

  const entry = {
    date,
    ...state,
    cryReason,
    cryCategory: state.cry==="Yes"
      ? classifyCryReason(cryReason)
      : null,
    reflection: document.getElementById("reflection").value
  };

  const data = JSON.parse(localStorage.getItem("notedData"))||{};
  data[date]=entry;
  localStorage.setItem("notedData",JSON.stringify(data));
  alert("Day noted ✨");
}

/* STATS + WRAPPED */
function renderStats(){
  const data = Object.values(
    JSON.parse(localStorage.getItem("notedData"))||{}
  );
  const count=k=>data.reduce((a,e)=>{
    if(e[k]) a[e[k]]=(a[e[k]]||0)+1;
    return a;
  },{});

  document.getElementById("summaryText").innerHTML =
    `Days: <b>${data.length}</b>`;

  draw("moodChart",count("mood"));
  draw("cryChart",{
    Cry:data.filter(e=>e.cry==="Yes").length,
    No:data.filter(e=>e.cry==="No").length
  });
  draw("socialChart",count("social"));

  const reasons={};
  data.forEach(e=>{
    if(e.cryCategory)
      reasons[e.cryCategory]=(reasons[e.cryCategory]||0)+1;
  });
  draw("cryReasonChart",reasons);
}

function draw(id,obj){
  if(!document.getElementById(id)) return;
  new Chart(document.getElementById(id),{
    type:"doughnut",
    data:{labels:Object.keys(obj),
      datasets:[{data:Object.values(obj)}]}
  });
}

function renderWrapped(){
  const data = Object.values(
    JSON.parse(localStorage.getItem("notedData"))||{}
  );
  const count=k=>data.reduce((a,e)=>{
    if(e[k]) a[e[k]]=(a[e[k]]||0)+1;
    return a;
  },{});
  const top=o=>Object.keys(o)
    .reduce((a,b)=>o[a]>o[b]?a:b);

  document.getElementById("daysLogged").innerHTML =
    `You showed up on <b>${data.length}</b> days.`;

  document.getElementById("topMood").innerHTML =
    `Mostly <b>${top(count("mood"))}</b>.`;

  const cry=data.filter(e=>e.cry==="Yes").length;
  document.getElementById("cryStats").innerHTML =
    `You cried on <b>${cry}</b> days.`;

  document.getElementById("cryReason").innerHTML =
    `<b>${top(count("cryCategory"))}</b> came up most.`;
}
