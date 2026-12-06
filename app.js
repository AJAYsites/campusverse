import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "campusverse_v1";
const defaultState = { xp: 0, quizzes: 0, name: "Student", email: "", photo: "", notes: 3 };
let state = { ...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
let firebaseAuth = null;
let currentUser = null;
let quizIndex = 0, correctCount = 0, answered = false;

const notes = [
  {subject:"Java", title:"OOP concepts", body:"Object-oriented programming organizes code using classes and objects. Four key ideas are encapsulation, inheritance, polymorphism and abstraction."},
  {subject:"DBMS", title:"Database basics", body:"A database is an organized collection of data. A DBMS helps create, store, retrieve, update and manage data efficiently."},
  {subject:"ADS", title:"Data structures", body:"A data structure organizes data for efficient use. Common examples include arrays, linked lists, stacks, queues, trees and graphs."},
  {subject:"Java", title:"What is a class?", body:"A class is a blueprint for creating objects. It defines fields (data) and methods (behaviour) that its objects can use."},
  {subject:"DBMS", title:"Primary key", body:"A primary key is a field or set of fields that uniquely identifies each row in a table. It must be unique and not null."},
  {subject:"ADS", title:"Time complexity", body:"Time complexity describes how an algorithm's running time grows as the input size increases. Big-O notation expresses an upper bound."}
];
const questions = [
  {q:"Which Java concept allows one class to acquire another class's properties?",a:["Encapsulation","Inheritance","Compilation","Iteration"],correct:1,why:"Inheritance lets a class reuse and extend another class."},
  {q:"Which data structure follows FIFO?",a:["Stack","Tree","Queue","Graph"],correct:2,why:"A queue follows First In, First Out."},
  {q:"Which SQL command retrieves data?",a:["SELECT","DELETE","UPDATE","INSERT"],correct:0,why:"SELECT is used to retrieve rows from a database."},
  {q:"What does CPU stand for?",a:["Central Processing Unit","Computer Personal Utility","Core Program Unit","Central Print Utility"],correct:0,why:"CPU stands for Central Processing Unit."},
  {q:"Which is used to style a web page?",a:["HTML","CSS","SQL","Java"],correct:1,why:"CSS controls the visual presentation of web pages."}
];

function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));renderStats();}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
function renderStats(){
  const level=Math.floor(state.xp/100)+1;
  ["xpTop","xpValue","profileXP"].forEach(id=>$(id).textContent=state.xp);
  ["quizValue","profileQuizzes"].forEach(id=>$(id).textContent=state.quizzes);
  $("notesValue").textContent=notes.length;
  $("levelValue").textContent=level;$("profileLevel").textContent=level;
  $("welcomeName").textContent=(state.name||"Student")+" 👋";
  $("profileName").textContent=state.name||"Student";
  $("profileEmail").textContent=state.email||"Guest account";
  $("profileAvatar").textContent=(state.name||"S").charAt(0).toUpperCase();
  $("bigAvatar").textContent=(state.name||"S").charAt(0).toUpperCase();
}
function go(page){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===page));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("profileAvatar").addEventListener("click",()=>go("profile"));

function renderNotes(filter="all"){
  const list=$("notesList");list.innerHTML="";
  notes.filter(n=>filter==="all"||n.subject===filter).forEach(n=>{
    const card=document.createElement("article");card.className="note-card";
    const subject=document.createElement("span");subject.className="subject";subject.textContent=n.subject;
    const title=document.createElement("h3");title.textContent=n.title;
    const body=document.createElement("p");body.textContent=n.body;
    const btn=document.createElement("button");btn.textContent="Mark revised ✓";btn.addEventListener("click",()=>{state.xp+=5;save();toast("Nice revision! +5 XP");});
    card.append(subject,title,body,btn);list.append(card);
  });
}
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{
  document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderNotes(b.dataset.subject);
}));

function showQuestion(){
  const q=questions[quizIndex];answered=false;
  $("questionCount").textContent=`QUESTION ${quizIndex+1}/${questions.length}`;
  $("quizScore").textContent=`${correctCount} correct`;
  $("quizProgress").style.width=`${(quizIndex+1)/questions.length*100}%`;
  $("questionText").textContent=q.q;$("answerFeedback").textContent="";
  $("nextQuestion").classList.add("hidden");$("answerOptions").innerHTML="";
  q.a.forEach((answer,i)=>{
    const btn=document.createElement("button");btn.className="answer-option";btn.textContent=answer;
    btn.addEventListener("click",()=>chooseAnswer(i,btn));$("answerOptions").append(btn);
  });
}
function chooseAnswer(index,button){
  if(answered)return;answered=true;
  const q=questions[quizIndex];const buttons=[...$("answerOptions").children];
  buttons.forEach((b,i)=>{b.disabled=true;if(i===q.correct)b.classList.add("correct");});
  if(index===q.correct){correctCount++;state.xp+=10;save();$("answerFeedback").textContent="Correct! +10 XP. "+q.why;}
  else{$("answerFeedback").textContent="Not quite. "+q.why;button.classList.add("wrong");}
  $("quizScore").textContent=`${correctCount} correct`;$("nextQuestion").classList.remove("hidden");
  $("nextQuestion").textContent=quizIndex===questions.length-1?"See results":"Next question →";
}
$("startQuiz").addEventListener("click",()=>{quizIndex=0;correctCount=0;$("quizPanel").classList.remove("hidden");showQuestion();$("quizPanel").scrollIntoView({behavior:"smooth",block:"start"});});
$("nextQuestion").addEventListener("click",()=>{
  if(quizIndex<questions.length-1){quizIndex++;showQuestion();}
  else{state.quizzes++;save();$("questionText").textContent=`Quiz complete! You got ${correctCount}/${questions.length}.`; $("answerOptions").innerHTML="";$("answerFeedback").textContent=`You earned ${correctCount*10} XP. Great effort!`;$("nextQuestion").classList.add("hidden");$("questionCount").textContent="RESULT";toast("Quiz completed!");}
});

$("resetBtn").addEventListener("click",()=>{
  if(confirm("Reset XP and quiz progress on this device?")){state={...defaultState};save();renderStats();toast("Local progress reset.");}
});

$("googleBtn").addEventListener("click",async()=>{
  if(!isFirebaseConfigured){$("authMessage").textContent="Google sign-in is not connected yet. Follow the Firebase setup guide in README.md, then add your config to firebase-config.js.";toast("Firebase setup needed first.");return;}
  try {
  const provider = new GoogleAuthProvider();
  await signInWithRedirect(firebaseAuth, provider);
} catch (error) {
  $("authMessage").textContent =
    "Sign-in error: " + error.message;
});
$("signOutBtn").addEventListener("click",async()=>{
  if(firebaseAuth){await signOut(firebaseAuth);currentUser=null;state.email="";state.photo="";save();$("signOutBtn").classList.add("hidden");$("authMessage").textContent="Signed out. Your XP remains saved on this device.";}
});
function applyUser(user){
  state.name=user.displayName||"Student";state.email=user.email||"";state.photo=user.photoURL||"";save();
  $("authMessage").textContent="Signed in as "+state.email;$("signOutBtn").classList.remove("hidden");toast("Welcome to CAMPUSVERSE!");
}
if(isFirebaseConfigured){
  try{const app=initializeApp(firebaseConfig);firebaseAuth=getAuth(app);onAuthStateChanged(firebaseAuth,user=>{if(user){currentUser=user;applyUser(user);}});getRedirectResult(firebaseAuth).catch(error => {
  $("authMessage").textContent =
    "Sign-in error: " + error.message;
});}
  catch(e){$("authMessage").textContent="Firebase setup error: "+e.message;}
}

renderStats();renderNotes();
if("serviceWorker" in navigator && location.protocol.startsWith("http")){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}