import { useState, useEffect } from "react";

const INITIAL_PHASES = [
  { id: 1, label: "NIYYAH", theme: "Purify the Why", weeks: [
    { id: 1,  title: "Who Are You Building For?",                  tag: "NIYYAH",    ayah: "Actions are by intentions." },
    { id: 2,  title: "The Trap of Dunya-Driven Success",           tag: "NIYYAH",    ayah: "Know that the life of this world is but amusement." },
    { id: 3,  title: "Renewing Intention in the Grind",            tag: "NIYYAH",    ayah: "Allah looks at your hearts and actions." },
    { id: 4,  title: "Phase Review — Niyyah Audit",                tag: "REVIEW",    ayah: "Whoever's two days are equal has suffered a loss." },
  ]},
  { id: 2, label: "TAWAKKUL", theme: "Release & Trust", weeks: [
    { id: 5,  title: "The Difference Between Effort & Control",    tag: "TAWAKKUL",  ayah: "Put your trust in Allah if you are truly believers." },
    { id: 6,  title: "When Plans Fail: Finding Allah in Setbacks", tag: "TAWAKKUL",  ayah: "Perhaps you dislike something which is good for you." },
    { id: 7,  title: "Tawakkul in Negotiation & Decision-Making",  tag: "TAWAKKUL",  ayah: "Tie your camel, then put your trust in Allah." },
    { id: 8,  title: "Phase Review — Building Your Tawakkul Practice", tag: "REVIEW", ayah: "Whoever relies upon Allah — He is sufficient for him." },
  ]},
  { id: 3, label: "AMANAH", theme: "Lead with Integrity", weeks: [
    { id: 9,  title: "Wealth as Amanah, Not Ownership",            tag: "AMANAH",     ayah: "Spend from that in which He has made you trustees." },
    { id: 10, title: "People as Amanah — Leading with Trust",      tag: "AMANAH",     ayah: "Each of you is a shepherd, responsible for his flock." },
    { id: 11, title: "Business Ethics as Worship",                 tag: "AMANAH",     ayah: "The trustworthy merchant will be with the prophets." },
    { id: 12, title: "Graduation — The Integrated Man",            tag: "COMPLETION", ayah: "The most noble of you in the sight of Allah is the most righteous." },
  ]},
];

const DEFAULT_WEEK_DATA = () => ({ status: "pending", attended: false, commitmentDone: false, reflectionScore: 0, notes: "", commitmentNote: "" });
const STATUS_LABELS = { pending: "Not Started", "in-progress": "In Progress", complete: "Complete" };
const STATUS_COLORS = { pending: "#8A96A8", "in-progress": "#C9A84C", complete: "#2ECC71" };
const STORAGE_KEY = "qp_tracker_v2";

async function loadData() {
  try { const r = await window.storage.get(STORAGE_KEY); return r ? JSON.parse(r.value) : null; } catch { return null; }
}
async function saveData(d) {
  try { await window.storage.set(STORAGE_KEY, JSON.stringify(d)); } catch {}
}
function calcProgress(wd) { return Math.round(Object.values(wd).filter(w => w.status === "complete").length / 12 * 100); }
function phaseProgress(wd, phaseId, phases) {
  const p = phases.find(p => p.id === phaseId);
  return { done: p.weeks.filter(w => wd[w.id]?.status === "complete").length, total: p.weeks.length };
}

function Stars({ value, onChange, readonly }) {
  return <div style={{ display:"flex", gap:3 }}>{[1,2,3,4,5].map(n => (
    <span key={n} onClick={() => !readonly && onChange(n===value?0:n)}
      style={{ fontSize:15, cursor:readonly?"default":"pointer", color:n<=value?"#C9A84C":"#2C3E50", transition:"color 0.15s" }}>★</span>
  ))}</div>;
}

function TagBadge({ label }) {
  const cols = { NIYYAH:"#1A3A5C", TAWAKKUL:"#0F2540", AMANAH:"#12202F", REVIEW:"#3D2B00", COMPLETION:"#0F3020" };
  return <span style={{ background:cols[label]||"#222", color:"#C9A84C", fontSize:8, fontWeight:700, letterSpacing:1.5, padding:"2px 8px", borderRadius:2, border:"1px solid #C9A84C33", fontFamily:"Helvetica, sans-serif" }}>{label}</span>;
}

export default function MentoringTracker() {
  const [phases, setPhases] = useState(INITIAL_PHASES);
  const [weekData, setWeekData] = useState(() => {
    const d = {}; INITIAL_PHASES.flatMap(p=>p.weeks).forEach(w => { d[w.id]=DEFAULT_WEEK_DATA(); }); return d;
  });
  const [view, setView] = useState("dashboard");
  const [activeWeek, setActiveWeek] = useState(null);
  const [menteeName, setMenteeName] = useState("Ramsheed");
  const [editingName, setEditingName] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [editingWeek, setEditingWeek] = useState(null);
  const [editVal, setEditVal] = useState("");

  const allWeeks = phases.flatMap(p => p.weeks.map(w => ({ ...w, phase:p.id, phaseLabel:p.label })));

  useEffect(() => { loadData().then(saved => { if (saved) { if (saved.weekData) setWeekData(saved.weekData); if (saved.menteeName) setMenteeName(saved.menteeName); if (saved.phases) setPhases(saved.phases); } setLoaded(true); }); }, []);
  useEffect(() => { if (!loaded) return; saveData({ weekData, menteeName, phases }); }, [weekData, menteeName, phases, loaded]);

  function updateWeek(id, field, val) { setWeekData(prev => ({ ...prev, [id]: { ...prev[id], [field]:val } })); }
  function startEdit(wid, field, cur) { setEditingWeek({ weekId:wid, field }); setEditVal(cur); }
  function commitEdit() {
    if (!editingWeek) return;
    const { weekId, field } = editingWeek;
    setPhases(prev => prev.map(p => ({ ...p, weeks: p.weeks.map(w => w.id===weekId ? { ...w, [field]:editVal } : w) })));
    setEditingWeek(null); setEditVal("");
  }

  const progress = calcProgress(weekData);
  const currentWeek = allWeeks.find(w => weekData[w.id]?.status==="in-progress") || allWeeks.find(w => weekData[w.id]?.status==="pending") || allWeeks[11];
  const NAVY="#0A1628", NAVY2="#0F2040", GOLD="#C9A84C", GOLD_L="#E8D5A3", GOLD_D="#8A6E2F", CREAM="#F5F0E8", WHITE="#FFFFFF", GREY="#8A96A8";

  // ── WEEK DETAIL ─────────────────────────────────────────────────────────────
  if (view==="week" && activeWeek) {
    const wk = allWeeks.find(w=>w.id===activeWeek);
    const wd = weekData[activeWeek];
    const phase = phases.find(p=>p.id===wk.phase);
    const iET = editingWeek?.weekId===activeWeek && editingWeek?.field==="title";
    const iEA = editingWeek?.weekId===activeWeek && editingWeek?.field==="ayah";
    return (
      <div style={{ background:CREAM, minHeight:"100vh", fontFamily:"Georgia, serif" }}>
        <div style={{ background:NAVY, padding:"14px 20px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <button onClick={()=>{ setEditingWeek(null); setView("dashboard"); }} style={{ background:"none", border:"none", color:GOLD, cursor:"pointer", fontSize:11, fontFamily:"Helvetica, sans-serif", letterSpacing:2, fontWeight:700 }}>← BACK</button>
          <span style={{ color:GREY, fontFamily:"Helvetica, sans-serif", fontSize:9, letterSpacing:2 }}>WEEK {wk.id} OF 12</span>
          <TagBadge label={wk.tag} />
        </div>
        <div style={{ maxWidth:600, margin:"0 auto", padding:"28px 20px" }}>
          <p style={{ margin:"0 0 6px", fontFamily:"Helvetica, sans-serif", fontSize:8, color:GOLD, letterSpacing:3, fontWeight:700 }}>PHASE {phase.id} · {phase.label}</p>
          {iET ? <input value={editVal} onChange={e=>setEditVal(e.target.value)} onBlur={commitEdit} onKeyDown={e=>e.key==="Enter"&&commitEdit()} autoFocus style={{ width:"100%", fontSize:20, fontFamily:"Georgia, serif", color:NAVY, border:"none", borderBottom:`2px solid ${GOLD}`, background:"transparent", outline:"none", padding:"4px 0", boxSizing:"border-box", marginBottom:10 }} />
          : <h2 onClick={()=>startEdit(wk.id,"title",wk.title)} style={{ margin:"0 0 10px", fontSize:22, color:NAVY, lineHeight:1.3, fontWeight:"normal", cursor:"text", display:"flex", alignItems:"center", gap:8 }}>{wk.title}<span style={{ fontSize:11, color:GREY, fontFamily:"Helvetica, sans-serif" }}>✎</span></h2>}
          {iEA ? <input value={editVal} onChange={e=>setEditVal(e.target.value)} onBlur={commitEdit} onKeyDown={e=>e.key==="Enter"&&commitEdit()} autoFocus style={{ width:"100%", fontSize:11, fontFamily:"Georgia, serif", color:GOLD, border:"none", borderBottom:`1px solid ${GOLD}`, background:"transparent", outline:"none", padding:"4px 0", boxSizing:"border-box", fontStyle:"italic", marginBottom:20 }} />
          : <p onClick={()=>startEdit(wk.id,"ayah",wk.ayah)} style={{ margin:"0 0 22px", fontStyle:"italic", color:GOLD, fontSize:11, lineHeight:1.7, borderLeft:`3px solid ${GOLD}`, paddingLeft:14, cursor:"text", display:"flex", alignItems:"flex-start", gap:8 }}>"{wk.ayah}"<span style={{ fontSize:10, color:GREY, fontStyle:"normal", fontFamily:"Helvetica, sans-serif", flexShrink:0, marginTop:1 }}>✎</span></p>}
          <div style={{ background:WHITE, borderRadius:10, padding:18, marginBottom:14, border:"1px solid #E8E0D0" }}>
            <p style={{ margin:"0 0 12px", fontFamily:"Helvetica, sans-serif", fontSize:9, letterSpacing:2, color:GREY, fontWeight:700 }}>SESSION STATUS</p>
            <div style={{ display:"flex", gap:8 }}>
              {["pending","in-progress","complete"].map(s=>(
                <button key={s} onClick={()=>updateWeek(activeWeek,"status",s)} style={{ flex:1, padding:"9px 4px", borderRadius:6, border:`1.5px solid ${wd.status===s?STATUS_COLORS[s]:"#D4C9B0"}`, background:wd.status===s?STATUS_COLORS[s]+"20":"transparent", color:wd.status===s?STATUS_COLORS[s]:GREY, fontFamily:"Helvetica, sans-serif", fontSize:9, fontWeight:700, cursor:"pointer", letterSpacing:0.8, transition:"all 0.2s" }}>{STATUS_LABELS[s].toUpperCase()}</button>
              ))}
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:14 }}>
            <div style={{ background:WHITE, borderRadius:10, padding:16, border:"1px solid #E8E0D0" }}>
              <p style={{ margin:"0 0 12px", fontFamily:"Helvetica, sans-serif", fontSize:9, letterSpacing:2, color:GREY, fontWeight:700 }}>SESSION HELD</p>
              <button onClick={()=>updateWeek(activeWeek,"attended",!wd.attended)} style={{ width:"100%", padding:"9px 0", borderRadius:6, border:`1.5px solid ${wd.attended?"#2ECC71":"#D4C9B0"}`, background:wd.attended?"#2ECC7118":"transparent", color:wd.attended?"#2ECC71":GREY, fontFamily:"Helvetica, sans-serif", fontSize:10, fontWeight:700, cursor:"pointer" }}>{wd.attended?"✓  YES":"NOT YET"}</button>
            </div>
            <div style={{ background:WHITE, borderRadius:10, padding:16, border:"1px solid #E8E0D0" }}>
              <p style={{ margin:"0 0 12px", fontFamily:"Helvetica, sans-serif", fontSize:9, letterSpacing:2, color:GREY, fontWeight:700 }}>REFLECTION DEPTH</p>
              <Stars value={wd.reflectionScore} onChange={v=>updateWeek(activeWeek,"reflectionScore",v)} />
            </div>
          </div>
          <div style={{ background:WHITE, borderRadius:10, padding:18, marginBottom:14, border:"1px solid #E8E0D0" }}>
            <p style={{ margin:"0 0 12px", fontFamily:"Helvetica, sans-serif", fontSize:9, letterSpacing:2, color:GREY, fontWeight:700 }}>WEEKLY COMMITMENT</p>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
              <button onClick={()=>updateWeek(activeWeek,"commitmentDone",!wd.commitmentDone)} style={{ width:26, height:26, borderRadius:4, flexShrink:0, border:`2px solid ${wd.commitmentDone?GOLD:"#D4C9B0"}`, background:wd.commitmentDone?GOLD:"transparent", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, color:NAVY }}>{wd.commitmentDone?"✓":""}</button>
              <span style={{ fontFamily:"Helvetica, sans-serif", fontSize:11, color:wd.commitmentDone?"#2ECC71":GREY }}>{wd.commitmentDone?"Commitment fulfilled":"Mark as fulfilled"}</span>
            </div>
            <textarea value={wd.commitmentNote} onChange={e=>updateWeek(activeWeek,"commitmentNote",e.target.value)} placeholder="Notes on the commitment outcome..." rows={2} style={{ width:"100%", border:"1px solid #D4C9B0", borderRadius:6, padding:"10px 12px", fontFamily:"Georgia, serif", fontSize:11, color:NAVY, background:CREAM, resize:"vertical", boxSizing:"border-box", outline:"none" }} />
          </div>
          <div style={{ background:WHITE, borderRadius:10, padding:18, marginBottom:24, border:"1px solid #E8E0D0" }}>
            <p style={{ margin:"0 0 12px", fontFamily:"Helvetica, sans-serif", fontSize:9, letterSpacing:2, color:GREY, fontWeight:700 }}>MENTOR NOTES</p>
            <textarea value={wd.notes} onChange={e=>updateWeek(activeWeek,"notes",e.target.value)} placeholder="Key observations, breakthrough moments, follow-ups..." rows={4} style={{ width:"100%", border:"1px solid #D4C9B0", borderRadius:6, padding:"10px 12px", fontFamily:"Georgia, serif", fontSize:11, color:NAVY, background:CREAM, resize:"vertical", boxSizing:"border-box", outline:"none" }} />
          </div>
          <div style={{ display:"flex", justifyContent:"space-between" }}>
            {activeWeek>1 && <button onClick={()=>setActiveWeek(activeWeek-1)} style={{ padding:"10px 22px", background:NAVY, color:GOLD, border:"none", borderRadius:6, cursor:"pointer", fontFamily:"Helvetica, sans-serif", fontSize:10, letterSpacing:1.5, fontWeight:700 }}>← WEEK {activeWeek-1}</button>}
            <div />
            {activeWeek<12 && <button onClick={()=>setActiveWeek(activeWeek+1)} style={{ padding:"10px 22px", background:NAVY, color:GOLD, border:"none", borderRadius:6, cursor:"pointer", fontFamily:"Helvetica, sans-serif", fontSize:10, letterSpacing:1.5, fontWeight:700 }}>WEEK {activeWeek+1} →</button>}
          </div>
        </div>
      </div>
    );
  }

  // ── SUMMARY ─────────────────────────────────────────────────────────────────
  if (view==="summary") {
    const tS=allWeeks.filter(w=>weekData[w.id]?.attended).length;
    const tC=allWeeks.filter(w=>weekData[w.id]?.commitmentDone).length;
    const sc=allWeeks.map(w=>weekData[w.id]?.reflectionScore||0).filter(s=>s>0);
    const avg=sc.length?(sc.reduce((a,b)=>a+b,0)/sc.length).toFixed(1):"—";
    return (
      <div style={{ background:CREAM, minHeight:"100vh", fontFamily:"Georgia, serif" }}>
        <div style={{ background:NAVY, padding:"14px 20px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <button onClick={()=>setView("dashboard")} style={{ background:"none", border:"none", color:GOLD, cursor:"pointer", fontSize:11, fontFamily:"Helvetica, sans-serif", letterSpacing:2, fontWeight:700 }}>← BACK</button>
          <span style={{ color:GOLD, fontFamily:"Helvetica, sans-serif", fontSize:9, letterSpacing:2, fontWeight:700 }}>PROGRESS SUMMARY</span>
          <span style={{ width:60 }} />
        </div>
        <div style={{ maxWidth:600, margin:"0 auto", padding:"28px 20px" }}>
          <h2 style={{ margin:"0 0 2px", color:NAVY, fontSize:26, fontWeight:"normal" }}>{menteeName}</h2>
          <p style={{ margin:"0 0 24px", color:GREY, fontFamily:"Helvetica, sans-serif", fontSize:9, letterSpacing:2 }}>12-WEEK SPIRITUAL MENTORING · Q-PLANETS</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:24 }}>
            {[{label:"SESSIONS HELD",value:`${tS}/12`},{label:"COMMITMENTS",value:`${tC}/12`},{label:"AVG REFLECTION",value:avg!=="—"?`${avg} ★`:"—"}].map(s=>(
              <div key={s.label} style={{ background:NAVY, borderRadius:10, padding:"18px 12px", textAlign:"center" }}>
                <p style={{ margin:"0 0 6px", fontFamily:"Helvetica, sans-serif", fontSize:8, letterSpacing:1.5, color:GREY }}>{s.label}</p>
                <p style={{ margin:0, fontSize:24, color:GOLD, fontWeight:"bold", fontFamily:"Helvetica, sans-serif" }}>{s.value}</p>
              </div>
            ))}
          </div>
          {phases.map(phase => { const {done,total}=phaseProgress(weekData,phase.id,phases); return (
            <div key={phase.id} style={{ background:WHITE, borderRadius:10, padding:18, marginBottom:12, border:"1px solid #E8E0D0" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                <div>
                  <p style={{ margin:"0 0 3px", fontFamily:"Helvetica, sans-serif", fontSize:8, letterSpacing:2, color:GOLD, fontWeight:700 }}>PHASE {phase.id} · {phase.label}</p>
                  <p style={{ margin:0, fontSize:13, color:NAVY }}>{phase.theme}</p>
                </div>
                <span style={{ fontFamily:"Helvetica, sans-serif", fontSize:12, color:done===total?"#2ECC71":GREY, fontWeight:700 }}>{done}/{total}</span>
              </div>
              <div style={{ height:4, background:"#E8E0D0", borderRadius:2, overflow:"hidden", marginBottom:12 }}>
                <div style={{ height:"100%", width:`${(done/total)*100}%`, background:GOLD, borderRadius:2, transition:"width 0.4s" }} />
              </div>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                {phase.weeks.map(w => { const st=weekData[w.id]?.status||"pending"; return (
                  <button key={w.id} onClick={()=>{setActiveWeek(w.id);setView("week");}} style={{ padding:"4px 10px", borderRadius:4, border:`1px solid ${STATUS_COLORS[st]}`, background:STATUS_COLORS[st]+"18", color:STATUS_COLORS[st], fontFamily:"Helvetica, sans-serif", fontSize:9, fontWeight:700, cursor:"pointer" }}>W{w.id}</button>
                );})}
              </div>
            </div>
          );})}
          <div style={{ background:WHITE, borderRadius:10, padding:18, border:"1px solid #E8E0D0" }}>
            <p style={{ margin:"0 0 14px", fontFamily:"Helvetica, sans-serif", fontSize:9, letterSpacing:2, color:GREY, fontWeight:700 }}>ALL MENTOR NOTES</p>
            {allWeeks.filter(w=>weekData[w.id]?.notes?.trim()).map(w=>(
              <div key={w.id} style={{ marginBottom:14, paddingBottom:14, borderBottom:"1px solid #E8E0D0" }}>
                <p style={{ margin:"0 0 4px", fontFamily:"Helvetica, sans-serif", fontSize:9, color:GOLD, fontWeight:700, letterSpacing:1 }}>WEEK {w.id} · {w.title}</p>
                <p style={{ margin:0, fontSize:11, color:NAVY, lineHeight:1.7 }}>{weekData[w.id].notes}</p>
              </div>
            ))}
            {!allWeeks.some(w=>weekData[w.id]?.notes?.trim()) && <p style={{ margin:0, color:GREY, fontStyle:"italic", fontSize:11 }}>No notes yet.</p>}
          </div>
        </div>
      </div>
    );
  }

  // ── DASHBOARD ────────────────────────────────────────────────────────────────
  return (
    <div style={{ background:CREAM, minHeight:"100vh", fontFamily:"Georgia, serif" }}>
      <div style={{ background:`linear-gradient(160deg,#0A1628 0%,#0F2540 60%,#162D50 100%)`, padding:"24px 24px 20px", borderBottom:`3px solid ${GOLD}` }}>
        <div style={{ maxWidth:700, margin:"0 auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 }}>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                <div style={{ width:3, height:16, background:GOLD, borderRadius:2 }} />
                <span style={{ fontFamily:"Helvetica, sans-serif", fontSize:9, letterSpacing:3, color:GOLD, fontWeight:700 }}>Q-PLANETS · SHAMSHAD</span>
              </div>
              {editingName
                ? <input autoFocus value={menteeName} onChange={e=>setMenteeName(e.target.value)} onBlur={()=>setEditingName(false)} onKeyDown={e=>e.key==="Enter"&&setEditingName(false)} style={{ background:"transparent", border:"none", borderBottom:`1px solid ${GOLD}`, color:WHITE, fontSize:26, fontFamily:"Georgia, serif", outline:"none", padding:"2px 0", width:240 }} />
                : <h1 onClick={()=>setEditingName(true)} style={{ margin:"0 0 4px", fontSize:26, color:WHITE, cursor:"text", fontWeight:"normal", display:"flex", alignItems:"center", gap:10 }}>{menteeName}<span style={{ fontSize:12, color:GREY, fontFamily:"Helvetica, sans-serif" }}>✎</span></h1>}
              <p style={{ margin:0, fontStyle:"italic", color:GOLD_L, fontSize:11, letterSpacing:0.5 }}>Niyyah · Tawakkul · Amanah</p>
            </div>
            <button onClick={()=>setView("summary")} style={{ padding:"9px 18px", background:"transparent", border:`1px solid ${GOLD}`, color:GOLD, borderRadius:6, cursor:"pointer", fontFamily:"Helvetica, sans-serif", fontSize:9, letterSpacing:2, fontWeight:700, marginTop:6 }}>SUMMARY ↗</button>
          </div>
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
              <span style={{ fontFamily:"Helvetica, sans-serif", fontSize:8, color:GREY, letterSpacing:2 }}>OVERALL PROGRESS</span>
              <span style={{ fontFamily:"Helvetica, sans-serif", fontSize:10, color:GOLD, fontWeight:700 }}>{progress}%</span>
            </div>
            <div style={{ height:5, background:"#1A3A5C", borderRadius:3, overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${progress}%`, background:`linear-gradient(90deg,${GOLD_D},${GOLD})`, borderRadius:3, transition:"width 0.6s" }} />
            </div>
          </div>
        </div>
      </div>

      <div style={{ background:"#0D1F38", borderLeft:`4px solid ${GOLD}` }}>
        <div style={{ maxWidth:700, margin:"0 auto", padding:"12px 24px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <p style={{ margin:0, fontFamily:"Helvetica, sans-serif", fontSize:8, letterSpacing:2.5, color:GREY }}>CURRENT FOCUS</p>
            <p style={{ margin:"3px 0 0", fontSize:13, color:WHITE }}>Week {currentWeek.id} · {currentWeek.title}</p>
          </div>
          <button onClick={()=>{setActiveWeek(currentWeek.id);setView("week");}} style={{ padding:"9px 18px", background:GOLD, color:NAVY, border:"none", borderRadius:6, cursor:"pointer", fontFamily:"Helvetica, sans-serif", fontSize:9, fontWeight:700, letterSpacing:2 }}>OPEN →</button>
        </div>
      </div>

      <div style={{ maxWidth:700, margin:"0 auto", padding:"24px 20px 0" }}>
        {phases.map(phase => {
          const {done,total}=phaseProgress(weekData,phase.id,phases);
          const pct=Math.round((done/total)*100);
          return (
            <div key={phase.id} style={{ marginBottom:22 }}>
              <div style={{ background:`linear-gradient(90deg,${NAVY} 0%,#162D50 100%)`, borderRadius:"10px 10px 0 0", padding:"14px 20px", display:"flex", justifyContent:"space-between", alignItems:"center", borderTop:`2px solid ${GOLD}33` }}>
                <div>
                  <p style={{ margin:"0 0 4px", fontFamily:"Helvetica, sans-serif", fontSize:8, letterSpacing:3, color:GREY }}>PHASE {phase.id}</p>
                  <div style={{ display:"flex", alignItems:"baseline", gap:10 }}>
                    <span style={{ color:GOLD, fontSize:17, fontWeight:"bold", fontFamily:"Helvetica, sans-serif", letterSpacing:1 }}>{phase.label}</span>
                    <span style={{ color:GREY, fontSize:10, fontFamily:"Helvetica, sans-serif" }}>· {phase.theme}</span>
                  </div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:18, color:done===total?"#2ECC71":GOLD, fontFamily:"Helvetica, sans-serif", fontWeight:700 }}>{pct}%</div>
                  <p style={{ margin:0, color:GREY, fontFamily:"Helvetica, sans-serif", fontSize:8, letterSpacing:0.5 }}>{done}/{total} done</p>
                </div>
              </div>
              <div style={{ height:3, background:"#1A3A5C" }}>
                <div style={{ height:"100%", width:`${pct}%`, background:`linear-gradient(90deg,${GOLD_D},${GOLD})`, transition:"width 0.5s" }} />
              </div>
              <div style={{ background:WHITE, borderRadius:"0 0 10px 10px", border:"1px solid #E8E0D0", borderTop:"none", overflow:"hidden" }}>
                {phase.weeks.map((wk,idx) => {
                  const wd=weekData[wk.id]; const st=wd?.status||"pending"; const isLast=idx===phase.weeks.length-1;
                  return (
                    <div key={wk.id} onClick={()=>{setActiveWeek(wk.id);setView("week");}}
                      style={{ padding:"13px 18px", borderBottom:isLast?"none":"1px solid #EDE8DF", display:"flex", alignItems:"center", gap:14, cursor:"pointer", transition:"background 0.15s" }}
                      onMouseEnter={e=>e.currentTarget.style.background=CREAM}
                      onMouseLeave={e=>e.currentTarget.style.background=WHITE}>
                      <div style={{ width:36, height:36, borderRadius:6, flexShrink:0, background:st==="complete"?GOLD:st==="in-progress"?NAVY2:"#EDE8DF", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"Helvetica, sans-serif", fontWeight:700, fontSize:12, color:st==="complete"?NAVY:st==="in-progress"?GOLD:GREY, border:st==="in-progress"?`1px solid ${GOLD}44`:"none" }}>
                        {st==="complete"?"✓":wk.id}
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:3 }}>
                          <TagBadge label={wk.tag} />
                          {wd?.attended && <span style={{ fontSize:9, color:"#2ECC71", fontFamily:"Helvetica, sans-serif" }}>● held</span>}
                        </div>
                        <p style={{ margin:0, fontSize:13, color:NAVY, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{wk.title}</p>
                        <p style={{ margin:"2px 0 0", fontSize:10, color:GREY, fontStyle:"italic", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>"{wk.ayah}"</p>
                      </div>
                      <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4, flexShrink:0 }}>
                        <span style={{ fontFamily:"Helvetica, sans-serif", fontSize:8, letterSpacing:1, color:STATUS_COLORS[st], fontWeight:700 }}>{STATUS_LABELS[st].toUpperCase()}</span>
                        {wd?.reflectionScore>0 && <Stars value={wd.reflectionScore} onChange={()=>{}} readonly />}
                        {wd?.commitmentDone && <span style={{ fontSize:9, color:GOLD, fontFamily:"Helvetica, sans-serif" }}>✓ Committed</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── BRANDED FOOTER ── */}
      <div style={{ background:`linear-gradient(160deg,#0A1628 0%,#0F2540 100%)`, borderTop:`2px solid ${GOLD}`, marginTop:8, padding:"28px 24px 22px" }}>
        <div style={{ maxWidth:700, margin:"0 auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                <div style={{ width:2, height:20, background:GOLD, borderRadius:1 }} />
                <span style={{ fontFamily:"Helvetica, sans-serif", fontSize:14, fontWeight:700, color:WHITE, letterSpacing:2 }}>Q-PLANETS</span>
              </div>
              <p style={{ margin:"0 0 2px", fontFamily:"Helvetica, sans-serif", fontSize:10, color:GOLD_L, letterSpacing:0.5 }}>by Shamshad · Doha, Qatar</p>
              <p style={{ margin:0, fontFamily:"Helvetica, sans-serif", fontSize:8, color:GREY, letterSpacing:0.5, fontStyle:"italic" }}>Building movements for young men since 2022</p>
            </div>
            <div style={{ textAlign:"right" }}>
              <p style={{ margin:"0 0 4px", fontFamily:"Helvetica, sans-serif", fontSize:10, color:GOLD, fontWeight:700, letterSpacing:1 }}>@qplanets_</p>
              <p style={{ margin:"0 0 4px", fontFamily:"Helvetica, sans-serif", fontSize:9, color:GREY, letterSpacing:0.5 }}>@bahroski_</p>
              <p style={{ margin:0, fontFamily:"Helvetica, sans-serif", fontSize:8, color:GREY, letterSpacing:0.5 }}>Niyyah · Tawakkul · Amanah</p>
            </div>
          </div>
          <div style={{ height:1, background:`linear-gradient(90deg,transparent,${GOLD}66,transparent)`, margin:"16px 0 12px" }} />
          <p style={{ margin:0, fontFamily:"Helvetica, sans-serif", fontSize:8, color:GREY, letterSpacing:1.5, textAlign:"center" }}>12-WEEK SPIRITUAL MENTORING PROGRAM · STRICTLY CONFIDENTIAL · 2026</p>
        </div>
      </div>
    </div>
  );
}
