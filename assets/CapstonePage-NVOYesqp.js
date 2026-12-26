import{u as $,r as m,j as e,ap as a,h as ae,c as G,p as ie,N as oe,aq as ce,ar as z,b as le,w as de,as as ue,z as B,ai as me,ak as pe,ae as he,at as w,au as T,al as fe,am as _e,an as be}from"./index-BCk45DyZ.js";import{E as A,a as ge,k as Ee,s as xe,c as ve,j as je}from"./theme-C7YvOaIU.js";import{h as Re,a as Ne}from"./index-BlwqqZfb.js";import{d as Te}from"./exportFile-Cln5mK8j.js";const Ae=`// C01 test file. All plan data is fictional. An agent wrote these tests.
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
`,Le=Object.assign({"../../../../docs/capstones/C01-brief-en.md":()=>a(()=>import("./C01-brief-en-CUZS_ZGs.js"),[]).then(t=>t.default),"../../../../docs/capstones/C01-brief-es.md":()=>a(()=>import("./C01-brief-es-D00OZ1Nw.js"),[]).then(t=>t.default),"../../../../docs/capstones/C02-brief-en.md":()=>a(()=>import("./C02-brief-en-Cjqvfdq1.js"),[]).then(t=>t.default),"../../../../docs/capstones/C02-brief-es.md":()=>a(()=>import("./C02-brief-es-OlLCc-tC.js"),[]).then(t=>t.default),"../../../../docs/capstones/C03-brief-en.md":()=>a(()=>import("./C03-brief-en-wUUiCerc.js"),[]).then(t=>t.default),"../../../../docs/capstones/C03-brief-es.md":()=>a(()=>import("./C03-brief-es-CWXH87hW.js"),[]).then(t=>t.default),"../../../../docs/capstones/C04-brief-en.md":()=>a(()=>import("./C04-brief-en-Bsh44QLp.js"),[]).then(t=>t.default),"../../../../docs/capstones/C04-brief-es.md":()=>a(()=>import("./C04-brief-es-Cgs1rZ7i.js"),[]).then(t=>t.default),"../../../../docs/capstones/C05-brief-en.md":()=>a(()=>import("./C05-brief-en-Cv97JH-K.js"),[]).then(t=>t.default),"../../../../docs/capstones/C05-brief-es.md":()=>a(()=>import("./C05-brief-es-C90s8rzZ.js"),[]).then(t=>t.default),"../../../../docs/capstones/C06-brief-en.md":()=>a(()=>import("./C06-brief-en-BS7BhJxc.js"),[]).then(t=>t.default),"../../../../docs/capstones/C06-brief-es.md":()=>a(()=>import("./C06-brief-es-B2u7b2Uu.js"),[]).then(t=>t.default),"../../../../docs/capstones/D01-brief-en.md":()=>a(()=>import("./D01-brief-en-C3Jtenz-.js"),[]).then(t=>t.default),"../../../../docs/capstones/D01-brief-es.md":()=>a(()=>import("./D01-brief-es-BSLmrLdh.js"),[]).then(t=>t.default),"../../../../docs/capstones/D02-brief-en.md":()=>a(()=>import("./D02-brief-en-CvoNX6_7.js"),[]).then(t=>t.default),"../../../../docs/capstones/D02-brief-es.md":()=>a(()=>import("./D02-brief-es-2m3V9sKi.js"),[]).then(t=>t.default),"../../../../docs/capstones/D03-brief-en.md":()=>a(()=>import("./D03-brief-en-9pL0mGIO.js"),[]).then(t=>t.default),"../../../../docs/capstones/D03-brief-es.md":()=>a(()=>import("./D03-brief-es-CWNS_hzs.js"),[]).then(t=>t.default),"../../../../docs/capstones/D04-brief-en.md":()=>a(()=>import("./D04-brief-en-D9qdUYZU.js"),[]).then(t=>t.default),"../../../../docs/capstones/D04-brief-es.md":()=>a(()=>import("./D04-brief-es-DfSauYAo.js"),[]).then(t=>t.default),"../../../../docs/capstones/D05-brief-en.md":()=>a(()=>import("./D05-brief-en-uYh6g0xF.js"),[]).then(t=>t.default),"../../../../docs/capstones/D05-brief-es.md":()=>a(()=>import("./D05-brief-es-ChVZS4Vh.js"),[]).then(t=>t.default),"../../../../docs/capstones/D06-brief-en.md":()=>a(()=>import("./D06-brief-en-D4TrcXRQ.js"),[]).then(t=>t.default),"../../../../docs/capstones/D06-brief-es.md":()=>a(()=>import("./D06-brief-es-jsC1_iae.js"),[]).then(t=>t.default)});function g(t){return t.split(/(``.+?``|`[^`]+`|\*\*.+?\*\*)/s).map((s,u)=>u%2===0?s:s.startsWith("``")?e.jsx("code",{children:s.slice(2,-2).trim()},u):s.startsWith("`")?e.jsx("code",{children:s.slice(1,-1)},u):e.jsx("strong",{children:g(s.slice(2,-2))},u))}const U=t=>t.replace(/^\|\s*|\s*\|$/g,"").split(/(?<!\\)\|/).map(s=>s.trim().replaceAll("\\|","|")),v=/^(\s*)(?:-|\d+\.) /;function Q(t,s){const u=v.exec(t[0]??"")?.[1]?.length??0,p=[];for(const n of t)v.exec(n)?.[1]?.length===u?p.push([n.replace(v,"")]):p.at(-1)?.push(n);const l=p.map((n,i)=>{const r=n.findIndex((h,f)=>f>0&&v.test(h)),o=r===-1?n:n.slice(0,r);return e.jsxs("li",{children:[g(o.map(h=>h.trim()).join(" ")),r!==-1&&Q(n.slice(r),0)]},i)}),d=/^\s*(\d+)\./.exec(t[0]??"")?.[1];return d===void 0?e.jsx("ul",{children:l},s):e.jsx("ol",{start:Number(d),children:l},s)}function Se(t,s){const[u="",,...p]=t;return e.jsx("div",{className:"table-scroll",tabIndex:0,children:e.jsxs("table",{className:"table brief-table",children:[e.jsx("thead",{children:e.jsx("tr",{children:U(u).map((l,d)=>e.jsx("th",{scope:"col",children:g(l)},d))})}),e.jsx("tbody",{children:p.map((l,d)=>e.jsx("tr",{children:U(l).map((n,i)=>e.jsx("td",{"data-label":(U(u)[i]??"").replaceAll("`",""),children:e.jsx("div",{children:g(n)})},i))},d))})]})},s)}function ye(t){const s=/^(# .*\n)([\s\S]*?)## (?:Project brief|(?:Brief|Enunciado) del proyecto)\n\s*### (?:Title|Título)\n[\s\S]*?(### (?:Situation|Situación)\n[\s\S]*?)(?=^### )/m.exec(t);if(s===null)return t;const[u,p="",l="",d=""]=s,n=t.slice(s.index+u.length),i=n.search(/^## /m),r=i===-1?n.length:i,o=h=>h.replace(/^### /gm,"## ");return`${p}
${o(d)}${l.trim()}

${o(n.slice(0,r))}${n.slice(r)}`}function Ie({source:t}){const s=[];return t.split(/^(```[^\n]*\n[\s\S]*?^```)$/m).forEach((p,l)=>{if(l%2===1){const d=p.replace(/^```[^\n]*\n/,"").replace(/\n```$/,"");s.push(e.jsx("pre",{className:"code-block",tabIndex:0,children:e.jsx("code",{children:d})},`code-${l}`));return}p.split(/\n{2,}/).forEach((d,n)=>{const i=d.split(`
`).filter(h=>h!==""),r=i[0],o=l*1e3+n;r===void 0||r.startsWith("# ")||(r.startsWith("### ")?s.push(e.jsx("h4",{children:g(r.slice(4))},o)):r.startsWith("## ")?s.push(e.jsx("h3",{children:g(r.slice(3))},o)):r.startsWith("|")?s.push(Se(i,o)):v.test(r)?s.push(Q(i,o)):s.push(e.jsx("p",{children:g(i.join(" "))},o)))})}),e.jsx(e.Fragment,{children:s})}function Pe({capstoneId:t}){const{t:s,lang:u}=$(),[p,l]=m.useState(null),[d,n]=m.useState(!1);return m.useEffect(()=>{let i=!0;l(null),n(!1);const r=Le[`../../../../docs/capstones/${t}-brief-${u}.md`];if(r===void 0){n(!0);return}return r().then(o=>{i&&l(o)},()=>{i&&n(!0)}),()=>{i=!1}},[t,u]),e.jsxs("section",{className:"brief","aria-labelledby":`${t}-brief`,children:[e.jsx("h2",{id:`${t}-brief`,children:s("capstone.brief")}),e.jsx("p",{className:"muted",children:s("capstone.briefLead")}),d?e.jsx("p",{className:"banner banner-warn",role:"alert",children:s("capstone.briefFailed")}):p===null?e.jsx("p",{className:"loading",children:"…"}):e.jsxs("details",{open:!0,children:[e.jsx("summary",{children:s("capstone.briefToggle")}),e.jsx(Ie,{source:ye(p)})]}),t==="C01"&&e.jsxs(e.Fragment,{children:[e.jsx("p",{className:"muted",children:s("capstone.testFileLead")}),e.jsx("button",{type:"button",className:"button button-ghost",onClick:()=>Te("c01.test.mjs",Ae,"text/javascript"),children:s("capstone.testFile")})]})]})}const H=600,Ce=A.theme({"&":{backgroundColor:"transparent",fontSize:"inherit"},"&.cm-focused":{outline:"none"},".cm-content":{fontFamily:"inherit",padding:"0"},".cm-line":{padding:"0"},".cm-scroller":{fontFamily:"inherit",lineHeight:"inherit"},".cm-gutters":{display:"none"}});function qe(){const{capstoneId:t}=ae(),{t:s,lang:u,pick:p}=$(),{record:l}=G(),d=ie.find(f=>f.id===t);if(d===void 0)return e.jsx(oe,{what:"capstone"});const n=d,i=ce(l,n),r=i.length>0,o=l.capstones[n.id]?.passedAt!=null,h=z(n.id)?.status??"draft";return e.jsxs("div",{className:"stack",children:[e.jsx("nav",{className:"small",children:e.jsx(le,{to:`/${u}/curriculum`,children:s("capstone.back")})}),e.jsxs("header",{className:"page-head",children:[e.jsxs("h1",{children:[e.jsx("span",{className:"mono muted",children:n.id})," ",p(n.title)]}),e.jsxs("div",{className:"module-facts",children:[e.jsx("span",{children:n.required?s("capstone.required"):s("capstone.optional")}),e.jsxs("span",{children:[s("capstone.prerequisites"),":"," ",n.prerequisites.length===0?s("curriculum.none"):e.jsx(de,{ids:n.prerequisites})]}),e.jsxs("span",{children:[s("capstone.review"),": ",s(`capstone.status.${h}`)]})]})]}),e.jsx(Pe,{capstoneId:n.id}),r?e.jsx("p",{className:"banner banner-warn",role:"status",children:e.jsx(ue,{text:s("capstone.locked"),ids:i})}):o?e.jsx("p",{className:"banner",role:"status",children:s("capstone.passed",{capstone:n.id})}):e.jsx(Oe,{capstone:n})]})}function Oe({capstone:t}){return B().ready?e.jsx(De,{capstone:t}):e.jsx("p",{className:"loading",children:"…"})}function De({capstone:t}){const{t:s,lang:u,pick:p}=$(),{record:l,submitCapstone:d,submitCapstoneAttempt:n,capstoneAttempts:i}=G(),{draft:r,save:o}=B(),h=z(t.id),f=h?.status==="reviewed"?h:null,k=f!==null,j=`${t.id}.PROJECT`,R=`${t.id}.NOTES`,q=`${t.id}-notes`,V=m.useRef(null),L=m.useRef(void 0),S=m.useRef(void 0),b=m.useRef(r(j)?.text??""),y=m.useRef(b.current),_=m.useRef(r(R)?.text??""),I=m.useRef(_.current),[F,P]=m.useState("saved"),[M,J]=m.useState(_.current),[X,K]=m.useState("saved"),[Z,ee]=m.useState(null),[Y,W]=m.useState(null),E=i(t.id),C=me(f?.parts??[]),te=Math.max(0,...E.map(c=>pe(c,C))),O=he(E),D=E.at(-1),se=c=>{if(c.length>w){P("toolong");return}o(j,c,"typescript","code"),y.current=c,P("saved")};m.useEffect(()=>{const c=V.current;if(c===null)return;const N=new A({parent:c,state:ge.create({doc:b.current,extensions:[Re(),Ee.of(Ne),A.lineWrapping,xe(ve),Ce,je({typescript:!0}),A.updateListener.of(x=>{x.docChanged&&(b.current=x.state.doc.toString(),P("saving"),clearTimeout(L.current),L.current=setTimeout(()=>{se(b.current)},H))})]})});return()=>{clearTimeout(L.current),b.current!==y.current&&b.current.length<=w&&(o(j,b.current,"typescript","code"),y.current=b.current),N.destroy()}},[j,o]),m.useEffect(()=>()=>{clearTimeout(S.current),_.current!==I.current&&_.current.length<=T&&(o(R,_.current,"text","output"),I.current=_.current)},[R,o]);function ne(c){_.current=c,J(c),K("saving"),clearTimeout(S.current),S.current=setTimeout(()=>{c.length<=T&&(o(R,c,"text","output"),I.current=c,K("saved"))},H)}function re(){const c=d(t.id,_.current);if(!c.ok){W(c.error);return}W(null)}return e.jsxs(e.Fragment,{children:[e.jsx("p",{className:"banner",role:"note",children:s(k?"capstone.reviewedNotice":"capstone.draftNotice")}),e.jsx("p",{className:"banner banner-warn",role:"note",id:"capstone-runtime-note",children:s("capstone.runtimeNotice")}),e.jsxs("section",{children:[e.jsx("h2",{children:s("capstone.workspace")}),e.jsx("p",{className:"muted",children:s("capstone.workspaceLead")}),e.jsx("p",{className:"form-field",id:`${t.id}-code-label`,children:e.jsx("span",{children:s("capstone.codeLabel")})}),e.jsx("div",{className:"exercise-editor capstone-editor",ref:V,"data-language":"typescript",role:"group","aria-labelledby":`${t.id}-code-label`}),e.jsxs("div",{className:"row-gap exercise-actions",children:[e.jsx("button",{type:"button",className:"button",disabled:!0,"aria-describedby":"capstone-runtime-note",children:s("capstone.run")}),e.jsx("span",{className:"small muted",children:s("capstone.runUnavailable")}),e.jsx("span",{className:"section-count mono",role:"status",children:F==="saved"?s("exercise.saved"):F==="saving"?s("exercise.saving"):s("capstone.tooLong",{max:w})})]})]}),e.jsxs("section",{children:[e.jsxs("label",{className:"form-field",children:[e.jsx("span",{children:s("capstone.notesLabel")}),e.jsx("textarea",{id:q,className:"textarea",rows:6,maxLength:T,value:M,"aria-describedby":`${t.id}-notes-hint`,onChange:c=>ne(c.target.value)})]}),e.jsxs("p",{className:"small muted",id:`${t.id}-notes-hint`,children:[s("capstone.notesHint",{max:T})," ",e.jsx("span",{role:"status",children:s(X==="saved"?"exercise.saved":"exercise.saving")})]}),k?e.jsx("p",{className:"small muted",children:s("capstone.passEvidenceRule")}):e.jsxs(e.Fragment,{children:[Y!==null&&e.jsxs("p",{className:"banner banner-warn",role:"alert",children:[s("capstone.submitBlocked")," ",Y]}),e.jsx("div",{className:"row-gap exercise-actions",children:e.jsx("button",{type:"button",className:"button",onClick:re,children:s("capstone.submit")})})]})]}),f!==null&&e.jsxs("section",{children:[e.jsx("h2",{children:s("capstone.assessmentTitle")}),e.jsx("p",{className:"muted",children:s("capstone.assessmentLead")}),e.jsx("dl",{className:"facts",children:e.jsxs("div",{children:[e.jsx("dt",{children:s("assessment.bestLabel")}),e.jsx("dd",{className:"mono",children:E.length===0?"—":`${te}/${C}`})]})}),D!==void 0&&e.jsx(fe,{attempt:D,parts:f.parts,headingLevel:"h3",review:Z}),O!==null&&e.jsx(_e,{assessmentId:t.id,parts:f.parts,variant:O,title:s("assessment.formTitle"),rule:s("capstone.assessmentRule"),submitLabel:s("capstone.submitAttempt"),headingLevel:"h3",draftId:`${t.id}.ANSWERS`,draftKey:`${l.activeRunId}/${t.id}/${O}`,previousAt:D?.at,otherBlanks:M.trim()===""?[{id:q,label:s("capstone.notesLabel")}]:[],onSubmit:(c,N)=>{const x=n(t.id,c,N,_.current);return x.ok&&ee({parts:f.parts,responses:N}),x}}),e.jsx(be,{history:E,total:C,headingLevel:"h3"})]})]})}export{qe as CapstonePage};
//# sourceMappingURL=CapstonePage-NVOYesqp.js.map
