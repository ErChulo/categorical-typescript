import{u as q,r as m,j as e,ai as i,h as oe,c as B,ag as ce,N as le,aj as de,ak as Q,b as k,p as ue,al as me,x as X,a6 as pe,a8 as he,a2 as fe,am as $,an as A,ab as w,aa as be,ac as _e,ad as ge}from"./index-D7h3UR0x.js";import{E as L,a as Ee,k as xe,s as ve,c as je,j as Re}from"./theme-C7YvOaIU.js";import{h as Ne,a as Te}from"./index-BlwqqZfb.js";import{a as Ae}from"./exportFile-3Hk1iN_Q.js";const Le=`// C01 test file. All plan data is fictional. An agent wrote these tests.
//
// How to use it:
//   1. Put your code in src/index.ts. Export the names that the brief gives.
//   2. In package.json, set "type": "module".
//   3. Compile: npx tsc --ignoreConfig src/index.ts --strict --target es2022 --module nodenext --outDir dist
//   4. Save this file next to package.json as c01.test.mjs.
//   5. Run: node --test c01.test.mjs
//
// These tests sample your functions. A green result does not prove that every input is correct.
// They do not check your types: the compiler does that in step 3.
// When a test fails, read its name and find that rule in the brief.
//
// Archivo de pruebas de C01. Todos los datos del plan son ficticios. Un agente escribió estas pruebas.
//
// Cómo usarlo:
//   1. Pon tu código en src/index.ts. Exporta los nombres que da la guía.
//   2. En package.json, pon "type": "module".
//   3. Compila: npx tsc --ignoreConfig src/index.ts --strict --target es2022 --module nodenext --outDir dist
//   4. Guarda este archivo junto a package.json como c01.test.mjs.
//   5. Ejecuta: node --test c01.test.mjs
//
// Estas pruebas muestrean tus funciones. Un resultado verde no demuestra que toda entrada sea correcta.
// No comprueban tus tipos: el compilador lo hace en el paso 3.
// Cuando una prueba falla, lee su nombre y busca esa regla en la guía.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LARKSPUR_RULES,
  eligibility,
  fromCurried,
  makeEligibilityRule,
  matchEligibility,
  parseFacts,
  project,
  toCurried,
  vestingPercent,
} from './dist/index.js';

const facts = (ageYears, serviceMonths, status = 'active') =>
  Object.freeze({ ageYears, serviceMonths, status });

// A second fictional plan. It shows that your functions read the rules that they receive.
const OTHER_RULES = Object.freeze({
  normalAgeYears: 60,
  earlyAgeYears: 50,
  earlyServiceMonths: 120,
  vestingThresholdMonths: 24,
});

const errors = (raw) => {
  const result = parseFacts(raw);
  assert.equal(result.ok, false);
  return result.errors.map((error) => \`\${error.field}:\${error.code}\`);
};

test('LARKSPUR_RULES has the four values of the brief', () => {
  assert.deepEqual(LARKSPUR_RULES, {
    normalAgeYears: 65,
    earlyAgeYears: 55,
    earlyServiceMonths: 360,
    vestingThresholdMonths: 60,
  });
});

test('parseFacts accepts both inclusive bounds and both statuses', () => {
  for (const raw of [facts(0, 0, 'active'), facts(120, 600, 'terminated')]) {
    assert.deepEqual(parseFacts(raw), { ok: true, value: { ...raw } });
  }
});

test('parseFacts rejects a value that is not a plain object', () => {
  for (const raw of [null, undefined, [], 'active', 42]) {
    assert.deepEqual(errors(raw), ['$:NOT_A_RECORD']);
  }
});

test('parseFacts reports missing fields in field order', () => {
  assert.deepEqual(errors({}), [
    'ageYears:AGE_REQUIRED',
    'serviceMonths:SERVICE_REQUIRED',
    'status:STATUS_REQUIRED',
  ]);
});

test('parseFacts rejects fractions, NaN, Infinity and text', () => {
  for (const value of [1.5, Number.NaN, Number.POSITIVE_INFINITY, '40']) {
    assert.deepEqual(errors({ ...facts(40, 24), ageYears: value }), ['ageYears:AGE_NOT_INTEGER']);
    assert.deepEqual(errors({ ...facts(40, 24), serviceMonths: value }), [
      'serviceMonths:SERVICE_NOT_INTEGER',
    ]);
  }
});

test('parseFacts reports extra keys last, in ascending order', () => {
  assert.deepEqual(errors({ zeta: 1, ageYears: -1, serviceMonths: 24, alpha: 1, status: 'active' }), [
    'ageYears:AGE_OUT_OF_RANGE',
    'alpha:UNKNOWN_FIELD',
    'zeta:UNKNOWN_FIELD',
  ]);
});

test('vestingPercent changes at each threshold', () => {
  const samples = [
    [0, 0],
    [59, 0],
    [60, 20],
    [119, 20],
    [120, 40],
    [179, 40],
    [180, 60],
    [239, 60],
    [240, 80],
    [600, 100],
  ];
  for (const [months, percent] of samples) assert.equal(vestingPercent(months), percent);
});

test('vestingPercent is total: a non-finite or negative number gives 0', () => {
  for (const months of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -1]) {
    assert.equal(vestingPercent(months), 0);
  }
});

test('eligibility includes the age and service thresholds', () => {
  assert.equal(eligibility(LARKSPUR_RULES, facts(65, 60)), 'normal');
  assert.equal(eligibility(LARKSPUR_RULES, facts(65, 59)), 'not-eligible');
  assert.equal(eligibility(LARKSPUR_RULES, facts(40, 60, 'terminated')), 'deferred-vested');
  assert.equal(eligibility(LARKSPUR_RULES, facts(40, 60)), 'not-eligible');
});

test('eligibility reads the thresholds from the rules argument', () => {
  assert.equal(eligibility(OTHER_RULES, facts(60, 24)), 'normal');
  assert.equal(eligibility(OTHER_RULES, facts(50, 120, 'terminated')), 'early');
  assert.equal(eligibility(LARKSPUR_RULES, facts(60, 24)), 'not-eligible');
});

test('project gives both results for the same facts', () => {
  for (const item of [facts(66, 72), facts(30, 150, 'terminated'), facts(30, 12)]) {
    assert.deepEqual(project(LARKSPUR_RULES, item), {
      eligibility: eligibility(LARKSPUR_RULES, item),
      vestingPercent: vestingPercent(item.serviceMonths),
    });
  }
});

test('matchEligibility selects the branch of the tag', () => {
  const cases = { normal: 1, early: 2, 'deferred-vested': 3, 'not-eligible': 4 };
  for (const [tag, value] of Object.entries(cases)) assert.equal(matchEligibility(tag, cases), value);
});

test('toCurried and fromCurried are inverse on samples', () => {
  const join = (a, b) => \`\${a}-\${b}\`;
  const curried = (a) => (b) => \`\${a}-\${b}\`;
  assert.equal(fromCurried(toCurried(join))(1, 2), join(1, 2));
  assert.equal(toCurried(fromCurried(curried))(1)(2), curried(1)(2));
});

test('makeEligibilityRule configures one plan and agrees with eligibility', () => {
  for (const rules of [LARKSPUR_RULES, OTHER_RULES]) {
    const rule = makeEligibilityRule(rules);
    for (const item of [facts(60, 24), facts(52, 200), facts(20, 60, 'terminated')]) {
      assert.equal(rule(item), eligibility(rules, item));
    }
  }
});
`,Se=Object.assign({"../../../../docs/capstones/C01-brief-en.md":()=>i(()=>import("./C01-brief-en-BoWyJ6su.js"),[]).then(t=>t.default),"../../../../docs/capstones/C01-brief-es.md":()=>i(()=>import("./C01-brief-es-CUkcsnb-.js"),[]).then(t=>t.default),"../../../../docs/capstones/C02-brief-en.md":()=>i(()=>import("./C02-brief-en-B9-8Z7AF.js"),[]).then(t=>t.default),"../../../../docs/capstones/C02-brief-es.md":()=>i(()=>import("./C02-brief-es-CDToACmA.js"),[]).then(t=>t.default),"../../../../docs/capstones/C03-brief-en.md":()=>i(()=>import("./C03-brief-en-BCgd8wv9.js"),[]).then(t=>t.default),"../../../../docs/capstones/C03-brief-es.md":()=>i(()=>import("./C03-brief-es-BhA-QGSB.js"),[]).then(t=>t.default),"../../../../docs/capstones/C04-brief-en.md":()=>i(()=>import("./C04-brief-en-RMoYzNw-.js"),[]).then(t=>t.default),"../../../../docs/capstones/C04-brief-es.md":()=>i(()=>import("./C04-brief-es-C2sB-SB2.js"),[]).then(t=>t.default),"../../../../docs/capstones/C05-brief-en.md":()=>i(()=>import("./C05-brief-en-DOtF6GMk.js"),[]).then(t=>t.default),"../../../../docs/capstones/C05-brief-es.md":()=>i(()=>import("./C05-brief-es-C19RWHqp.js"),[]).then(t=>t.default),"../../../../docs/capstones/C06-brief-en.md":()=>i(()=>import("./C06-brief-en-BzpLHntY.js"),[]).then(t=>t.default),"../../../../docs/capstones/C06-brief-es.md":()=>i(()=>import("./C06-brief-es-ksA9B_Y_.js"),[]).then(t=>t.default),"../../../../docs/capstones/D01-brief-en.md":()=>i(()=>import("./D01-brief-en-DBILQF4A.js"),[]).then(t=>t.default),"../../../../docs/capstones/D01-brief-es.md":()=>i(()=>import("./D01-brief-es-saGXjwi3.js"),[]).then(t=>t.default),"../../../../docs/capstones/D02-brief-en.md":()=>i(()=>import("./D02-brief-en-BHBc92gl.js"),[]).then(t=>t.default),"../../../../docs/capstones/D02-brief-es.md":()=>i(()=>import("./D02-brief-es-Ea1I8Z0k.js"),[]).then(t=>t.default),"../../../../docs/capstones/D03-brief-en.md":()=>i(()=>import("./D03-brief-en-B3V9cFGN.js"),[]).then(t=>t.default),"../../../../docs/capstones/D03-brief-es.md":()=>i(()=>import("./D03-brief-es-D0DYLPwb.js"),[]).then(t=>t.default),"../../../../docs/capstones/D04-brief-en.md":()=>i(()=>import("./D04-brief-en-Bqs32xed.js"),[]).then(t=>t.default),"../../../../docs/capstones/D04-brief-es.md":()=>i(()=>import("./D04-brief-es-7ua7Ifzk.js"),[]).then(t=>t.default),"../../../../docs/capstones/D05-brief-en.md":()=>i(()=>import("./D05-brief-en-CIKe1dq2.js"),[]).then(t=>t.default),"../../../../docs/capstones/D05-brief-es.md":()=>i(()=>import("./D05-brief-es-DVsfxfkX.js"),[]).then(t=>t.default),"../../../../docs/capstones/D06-brief-en.md":()=>i(()=>import("./D06-brief-en-BAlcVlqW.js"),[]).then(t=>t.default),"../../../../docs/capstones/D06-brief-es.md":()=>i(()=>import("./D06-brief-es-CYBI0QvJ.js"),[]).then(t=>t.default)});function g(t){return t.split(/(``.+?``|`[^`]+`|\*\*.+?\*\*)/s).map((s,l)=>l%2===0?s:s.startsWith("``")?e.jsx("code",{children:s.slice(2,-2).trim()},l):s.startsWith("`")?e.jsx("code",{children:s.slice(1,-1)},l):e.jsx("strong",{children:g(s.slice(2,-2))},l))}const U=t=>t.replace(/^\|\s*|\s*\|$/g,"").split(/(?<!\\)\|/).map(s=>s.trim().replaceAll("\\|","|")),j=/^(\s*)(?:-|\d+\.) /;function J(t,s){const l=j.exec(t[0]??"")?.[1]?.length??0,p=[];for(const n of t)j.exec(n)?.[1]?.length===l?p.push([n.replace(j,"")]):p.at(-1)?.push(n);const d=p.map((n,o)=>{const a=n.findIndex((h,f)=>f>0&&j.test(h)),c=a===-1?n:n.slice(0,a);return e.jsxs("li",{children:[g(c.map(h=>h.trim()).join(" ")),a!==-1&&J(n.slice(a),0)]},o)}),u=/^\s*(\d+)\./.exec(t[0]??"")?.[1];return u===void 0?e.jsx("ul",{children:d},s):e.jsx("ol",{start:Number(u),children:d},s)}function ye(t,s){const[l="",,...p]=t;return e.jsx("div",{className:"table-scroll",tabIndex:0,children:e.jsxs("table",{className:"table brief-table",children:[e.jsx("thead",{children:e.jsx("tr",{children:U(l).map((d,u)=>e.jsx("th",{scope:"col",children:g(d)},u))})}),e.jsx("tbody",{children:p.map((d,u)=>e.jsx("tr",{children:U(d).map((n,o)=>e.jsx("td",{"data-label":(U(l)[o]??"").replaceAll("`",""),children:e.jsx("div",{children:g(n)})},o))},u))})]})},s)}function Ie(t){const s=/^(# .*\n)([\s\S]*?)## (?:Project brief|(?:Brief|Enunciado) del proyecto)\n\s*### (?:Title|Título)\n[\s\S]*?(### (?:Situation|Situación)\n[\s\S]*?)(?=^### )/m.exec(t);if(s===null)return t;const[l,p="",d="",u=""]=s,n=t.slice(s.index+l.length),o=n.search(/^## /m),a=o===-1?n.length:o,c=h=>h.replace(/^### /gm,"## ");return`${p}
${c(u)}${d.trim()}

${c(n.slice(0,a))}${n.slice(a)}`}function Pe({source:t}){const s=[];return t.split(/^(```[^\n]*\n[\s\S]*?^```)$/m).forEach((p,d)=>{if(d%2===1){const u=p.replace(/^```[^\n]*\n/,"").replace(/\n```$/,"");s.push(e.jsx("pre",{className:"code-block",tabIndex:0,children:e.jsx("code",{children:u})},`code-${d}`));return}p.split(/\n{2,}/).forEach((u,n)=>{const o=u.split(`
`).filter(h=>h!==""),a=o[0],c=d*1e3+n;a===void 0||a.startsWith("# ")||(a.startsWith("### ")?s.push(e.jsx("h4",{children:g(a.slice(4))},c)):a.startsWith("## ")?s.push(e.jsx("h3",{children:g(a.slice(3))},c)):a.startsWith("|")?s.push(ye(o,c)):j.test(a)?s.push(J(o,c)):s.push(e.jsx("p",{children:g(o.join(" "))},c)))})}),e.jsx(e.Fragment,{children:s})}function Ce({capstoneId:t}){const{t:s,lang:l}=q(),[p,d]=m.useState(null),[u,n]=m.useState(!1);return m.useEffect(()=>{let o=!0;d(null),n(!1);const a=Se[`../../../../docs/capstones/${t}-brief-${l}.md`];if(a===void 0){n(!0);return}return a().then(c=>{o&&d(c)},()=>{o&&n(!0)}),()=>{o=!1}},[t,l]),e.jsxs("section",{className:"brief","aria-labelledby":`${t}-brief`,children:[e.jsx("h2",{id:`${t}-brief`,children:s("capstone.brief")}),e.jsx("p",{className:"muted",children:s("capstone.briefLead")}),u?e.jsx("p",{className:"banner banner-warn",role:"alert",children:s("capstone.briefFailed")}):p===null?e.jsx("p",{className:"loading",children:"…"}):e.jsxs("details",{open:!0,children:[e.jsx("summary",{children:s("capstone.briefToggle")}),e.jsx(Pe,{source:Ie(p)})]}),t==="C01"&&e.jsxs(e.Fragment,{children:[e.jsx("p",{className:"muted",children:s("capstone.testFileLead")}),e.jsx("button",{type:"button",className:"button button-ghost",onClick:()=>Ae("c01.test.mjs",Le,"text/javascript"),children:s("capstone.testFile")})]})]})}const z=600,Oe=L.theme({"&":{backgroundColor:"transparent",fontSize:"inherit"},"&.cm-focused":{outline:"none"},".cm-content":{fontFamily:"inherit",padding:"0"},".cm-line":{padding:"0"},".cm-scroller":{fontFamily:"inherit",lineHeight:"inherit"},".cm-gutters":{display:"none"}});function Ve(){const{capstoneId:t}=oe(),{t:s,lang:l,pick:p}=q(),{record:d}=B(),u=ce.find(f=>f.id===t);if(u===void 0)return e.jsx(le,{what:"capstone"});const n=u,o=de(d,n),a=o.length>0,c=d.capstones[n.id]?.passedAt!=null,h=Q(n.id)?.status??"draft";return e.jsxs("div",{className:"stack",children:[e.jsx("nav",{className:"small",children:e.jsx(k,{to:`/${l}/curriculum`,children:s("capstone.back")})}),e.jsxs("header",{className:"page-head",children:[e.jsxs("h1",{children:[e.jsx("span",{className:"mono muted",children:n.id})," ",p(n.title)]}),e.jsxs("div",{className:"module-facts",children:[e.jsx("span",{children:n.required?s("capstone.required"):s("capstone.optional")}),e.jsxs("span",{children:[s("capstone.prerequisites"),":"," ",n.prerequisites.length===0?s("curriculum.none"):e.jsx(ue,{ids:n.prerequisites})]}),e.jsxs("span",{children:[s("capstone.review"),": ",s(`capstone.status.${h}`)]})]})]}),e.jsx(Ce,{capstoneId:n.id}),a?e.jsx("p",{className:"banner banner-warn",role:"status",children:e.jsx(me,{text:s("capstone.locked"),ids:o})}):c?e.jsx("p",{className:"banner",role:"status",children:s("capstone.passed",{capstone:n.id})}):e.jsx(De,{capstone:n})]})}function De({capstone:t}){return X().ready?e.jsx($e,{capstone:t}):e.jsx("p",{className:"loading",children:"…"})}function $e({capstone:t}){const{t:s,lang:l,pick:p}=q(),{record:d,submitCapstone:u,submitCapstoneAttempt:n,capstoneAttempts:o}=B(),{draft:a,save:c}=X(),h=Q(t.id),f=h?.status==="reviewed"?h:null,V=f!==null,R=`${t.id}.PROJECT`,N=`${t.id}.NOTES`,F=`${t.id}-notes`,M=m.useRef(null),S=m.useRef(void 0),y=m.useRef(void 0),_=m.useRef(a(R)?.text??""),I=m.useRef(_.current),b=m.useRef(a(N)?.text??""),P=m.useRef(b.current),[K,C]=m.useState("saved"),[Y,Z]=m.useState(b.current),[ee,W]=m.useState("saved"),[te,se]=m.useState(null),[H,G]=m.useState(null),x=o(t.id),O=pe(f?.parts??[]),ne=Math.max(0,...x.map(r=>he(r,O))),E=fe(x),D=x.at(-1),re=r=>{if(r.length>$){C("toolong");return}c(R,r,"typescript","code"),I.current=r,C("saved")};m.useEffect(()=>{const r=M.current;if(r===null)return;const T=new L({parent:r,state:Ee.create({doc:_.current,extensions:[Ne(),xe.of(Te),L.lineWrapping,ve(je),Oe,Re({typescript:!0}),L.updateListener.of(v=>{v.docChanged&&(_.current=v.state.doc.toString(),C("saving"),clearTimeout(S.current),S.current=setTimeout(()=>{re(_.current)},z))})]})});return()=>{clearTimeout(S.current),_.current!==I.current&&_.current.length<=$&&(c(R,_.current,"typescript","code"),I.current=_.current),T.destroy()}},[R,c]),m.useEffect(()=>()=>{clearTimeout(y.current),b.current!==P.current&&b.current.length<=A&&(c(N,b.current,"text","output"),P.current=b.current)},[N,c]);function ae(r){b.current=r,Z(r),W("saving"),clearTimeout(y.current),y.current=setTimeout(()=>{r.length<=A&&(c(N,r,"text","output"),P.current=r,W("saved"))},z)}function ie(){const r=u(t.id,b.current);if(!r.ok){G(r.error);return}G(null)}return e.jsxs(e.Fragment,{children:[e.jsx("p",{className:"banner",role:"note",children:s(V?"capstone.reviewedNotice":"capstone.draftNotice")}),e.jsx("p",{className:"banner banner-warn",role:"note",id:"capstone-runtime-note",children:s("capstone.runtimeNotice")}),e.jsxs("section",{children:[e.jsx("h2",{children:s("capstone.workspace")}),e.jsx("p",{className:"muted",children:s("capstone.workspaceLead")}),e.jsx("p",{className:"form-field",id:`${t.id}-code-label`,children:e.jsx("span",{children:s("capstone.codeLabel")})}),e.jsx("div",{className:"exercise-editor capstone-editor",ref:M,"data-language":"typescript",role:"group","aria-labelledby":`${t.id}-code-label`}),e.jsxs("div",{className:"row-gap exercise-actions",children:[e.jsx("button",{type:"button",className:"button",disabled:!0,"aria-describedby":"capstone-runtime-note",children:s("capstone.run")}),e.jsx("span",{className:"small muted",children:s("capstone.runUnavailable")}),e.jsx("span",{className:"section-count mono",role:"status",children:K==="saved"?s("exercise.saved"):K==="saving"?s("exercise.saving"):s("capstone.tooLong",{max:$})})]})]}),e.jsxs("section",{children:[e.jsxs("label",{className:"form-field",children:[e.jsx("span",{children:s("capstone.notesLabel")}),e.jsx("textarea",{id:F,className:"textarea",rows:6,maxLength:A,value:Y,"aria-describedby":`${t.id}-notes-hint`,onChange:r=>ae(r.target.value)})]}),e.jsxs("p",{className:"small muted",id:`${t.id}-notes-hint`,children:[s("capstone.notesHint",{max:A})," ",e.jsx("span",{role:"status",children:s(ee==="saved"?"exercise.saved":"exercise.saving")})]}),V?e.jsx("p",{className:"small muted",children:s("capstone.passEvidenceRule")}):e.jsxs(e.Fragment,{children:[H!==null&&e.jsxs("p",{className:"banner banner-warn",role:"alert",children:[s("capstone.submitBlocked")," ",H]}),e.jsx("div",{className:"row-gap exercise-actions",children:e.jsx("button",{type:"button",className:"button",onClick:ie,children:s("capstone.submit")})})]})]}),f!==null&&e.jsxs("section",{children:[e.jsx("h2",{children:s("capstone.assessmentTitle")}),e.jsx("p",{className:"muted",children:s("capstone.assessmentLead")}),e.jsxs("dl",{className:"facts",children:[e.jsxs("div",{children:[e.jsx("dt",{children:s("assessment.variantLabel")}),e.jsx("dd",{className:"mono",children:E===null?"—":`${E}/${w}`})]}),e.jsxs("div",{children:[e.jsx("dt",{children:s("assessment.bestLabel")}),e.jsx("dd",{className:"mono",children:x.length===0?"—":`${ne}/${O}`})]})]}),D!==void 0&&e.jsx(be,{attempt:D,parts:f.parts,headingLevel:"h3",review:te}),E===null?e.jsxs("div",{className:"stack",children:[e.jsx("p",{className:"banner banner-warn",role:"status",children:s("capstone.noAttempts",{max:w})}),e.jsxs("p",{className:"row-gap",children:[["M13","M14"].map(r=>e.jsx(k,{className:"button button-ghost",to:`/${l}/chapter/${r}`,children:s("capstone.openChapter",{module:r})},r)),e.jsx(k,{className:"button button-ghost",to:`/${l}/settings`,children:s("nav.settings")})]})]}):e.jsx(_e,{assessmentId:t.id,parts:f.parts,variant:E,title:s("assessment.formTitle",{variant:E,max:w}),rule:s("capstone.assessmentRule"),submitLabel:s("capstone.submitAttempt"),headingLevel:"h3",draftId:`${t.id}.ANSWERS`,draftKey:`${d.activeRunId}/${t.id}/${E}`,previousAt:D?.at,otherBlanks:Y.trim()===""?[{id:F,label:s("capstone.notesLabel")}]:[],onSubmit:(r,T)=>{const v=n(t.id,r,T,b.current);return v.ok&&se({parts:f.parts,responses:T}),v}}),e.jsx(ge,{history:x,total:O,headingLevel:"h3"})]})]})}export{Ve as CapstonePage};
//# sourceMappingURL=CapstonePage-CTdGZ77K.js.map
