/* NAVBAR SCROLL EFFECT */
window.addEventListener("scroll",()=>{
const nav=document.querySelector(".navbar");
if(!nav) return;
if(window.scrollY>60){
nav.style.background="linear-gradient(90deg,#c71d31,#ff4d4d)";
}else{
nav.style.background="linear-gradient(90deg,#e5243b,#ff6b6b)";
}
});



/* ---------- REGISTER (SEND TO FLASK SERVER) ---------- */

const registerForm = document.getElementById("registerForm");

if(registerForm){
registerForm.addEventListener("submit", async (e)=>{
e.preventDefault();

const workerData = {
    name: document.getElementById("name").value,
    age: document.getElementById("age").value,
    skill: document.getElementById("skill").value,
    location: document.getElementById("location").value,
    phone: document.getElementById("phone").value
};

try{

const response = await fetch("http://127.0.0.1:5000/register",{
    method:"POST",
    headers:{
        "Content-Type":"application/json"
    },
    body: JSON.stringify(workerData)
});

const result = await response.json();

if(result.status === "success"){
    alert("Registration Successful!");
    window.location.href="login.html";
}else{
    alert("Worker already registered!");
}

}catch(error){
    alert("Server not running! Start backend first.");
}

});
}



/* ---------- LOGIN (CHECK FROM DATABASE) ---------- */

const loginForm = document.getElementById("loginForm");

if(loginForm){
loginForm.addEventListener("submit", async (e)=>{
e.preventDefault();

const phone = document.getElementById("loginPhone").value;

try{

const response = await fetch("http://127.0.0.1:5000/login",{
    method:"POST",
    headers:{
        "Content-Type":"application/json"
    },
    body: JSON.stringify({phone:phone})
});

const result = await response.json();

if(result.status === "success"){
    localStorage.setItem("cei_loggedin",phone);
    window.location.href="dashboard.html";
}else{
    alert("User not found. Please register first.");
}

}catch(error){
    alert("Backend server not running.");
}

});
}



/* ---------- PROTECT PAGES ---------- */
function checkLogin(){
if(!localStorage.getItem("cei_loggedin")){
alert("Please login first!");
window.location.href="login.html";
}
}

if(location.pathname.includes("dashboard.html") || location.pathname.includes("postjob.html")){
checkLogin();
}


/* ---------- LOGOUT ---------- */
function logout(){
localStorage.removeItem("cei_loggedin");
window.location.href="index.html";
}


/* ---------- POST JOB ---------- */
const jobForm=document.getElementById("jobForm");

if(jobForm){
jobForm.addEventListener("submit",(e)=>{
e.preventDefault();

const job={
title:document.getElementById("jobtitle").value,
location:document.getElementById("joblocation").value,
wage:document.getElementById("wage").value,
contact:document.getElementById("contact").value
};

let jobs=JSON.parse(localStorage.getItem("cei_jobs"))||[];
jobs.push(job);
localStorage.setItem("cei_jobs",JSON.stringify(jobs));

alert("Job posted successfully!");
window.location.href="jobs.html";
});
}


/* ---------- LOAD JOBS WITH BUTTON ---------- */

const jobList = document.getElementById("jobList");

if(jobList){

let jobs = JSON.parse(localStorage.getItem("cei_jobs")) || [];

if(jobs.length === 0){
jobList.innerHTML = "<h3>No jobs posted yet.</h3>";
}

jobs.forEach((job, index)=>{

const card = document.createElement("div");
card.className="card";

card.innerHTML=`
<h2>${job.title}</h2>
<p><b>Location:</b> ${job.location}</p>
<p><b>Wage:</b> ₹${job.wage}</p>

<button class="btn primary viewBtn" data-id="${index}">
View Details
</button>
`;

jobList.appendChild(card);
});


/* Button click event */
document.querySelectorAll(".viewBtn").forEach(btn=>{
btn.addEventListener("click", function(){

const id = this.getAttribute("data-id");
localStorage.setItem("selectedJob", id);

window.location.href="job_details.html";

});
});
}



/* ---------- SHOW USER PHONE ---------- */

const welcome = document.getElementById("welcomeUser");

if(welcome){
const phone = localStorage.getItem("cei_loggedin");
if(phone){
welcome.innerText = "Logged in Worker: " + phone;
}
}
/* ---------- SHOW JOB DETAILS PAGE ---------- */

const jobTitle = document.getElementById("jobTitle");

if(jobTitle){

let jobs = JSON.parse(localStorage.getItem("cei_jobs")) || [];
let selected = localStorage.getItem("selectedJob");

if(selected !== null && jobs[selected]){

let job = jobs[selected];

document.getElementById("jobTitle").innerText = job.title;
document.getElementById("jobLocation").innerText = job.location;
document.getElementById("jobWage").innerText = job.wage;
document.getElementById("jobContact").innerText = job.contact;

document.getElementById("callBtn").href = "tel:" + job.contact;

}
}
/* ---------- Income Range Display ---------- */

const incomeRange = document.getElementById("incomeRange");

if(incomeRange){
incomeRange.addEventListener("input", function(){
document.getElementById("rangeValue").innerText = this.value;
document.getElementById("incomeInput").value = this.value;
});
}


/* ---------- Scheme Recommendation ---------- */

async function checkSchemes(){

const income=document.getElementById("incomeInput").value;
const employment=document.getElementById("employment").value;
const location=document.getElementById("locationType").value;

const response=await fetch("http://127.0.0.1:5000/recommend_scheme",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
income:income,
employment:employment,
location:location
})
});

const data=await response.json();

const results=document.getElementById("schemeResults");
results.innerHTML="";

data.forEach(s=>{
const card=document.createElement("div");
card.className="card";

card.innerHTML=`
<h2>${s.name}</h2>
<p>${s.benefit}</p>
<p><b>Match Score:</b> ${s.score}%</p>
<a href="${s.link}" target="_blank" class="btn primary">Apply</a>
`;

results.appendChild(card);
});
}

/* ---------- Scheme Details Page ---------- */

const schemeName=document.getElementById("schemeName");

if(schemeName){

const id=localStorage.getItem("selectedScheme");

const data={
mgnrega:{
name:"MGNREGA",
desc:"Provides 100 days guaranteed wage employment.",
benefit:"Daily wage payment directly to bank account.",
eligibility:"Rural households with low income.",
link:"https://nrega.nic.in"
},
awas:{
name:"PM Awas Yojana",
desc:"Housing support for poor families.",
benefit:"Up to ₹1.2 lakh subsidy.",
eligibility:"Low income families without permanent house.",
link:"https://pmaymis.gov.in"
},
svanidhi:{
name:"PM SVANidhi",
desc:"Micro credit loan for vendors.",
benefit:"₹10,000 working capital loan.",
eligibility:"Street vendors.",
link:"https://pmsvanidhi.mohua.gov.in"
},
mudra:{
name:"Mudra Loan",
desc:"Small business financial assistance.",
benefit:"Loan up to ₹10 lakh.",
eligibility:"Small entrepreneurs.",
link:"https://mudra.org.in"
}
};

if(data[id]){
schemeName.innerText=data[id].name;
document.getElementById("schemeDesc").innerText=data[id].desc;
document.getElementById("schemeBenefit").innerText="Benefit: "+data[id].benefit;
document.getElementById("schemeEligibility").innerText="Eligibility: "+data[id].eligibility;
document.getElementById("applyLink").href=data[id].link;
}
}

