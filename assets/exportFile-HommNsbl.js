import{ay as c}from"./index-BA7qrGBA.js";function d(t,e,a){const n=URL.createObjectURL(new Blob([e],{type:a})),o=document.createElement("a");o.href=n,o.download=t,document.body.appendChild(o),o.click(),o.remove(),URL.revokeObjectURL(n)}function i(t,e){d(`categorical-typescript-export-${t.updatedAt.slice(0,10)}.json`,`${JSON.stringify(c(t,e),null,2)}
`,"application/json")}export{i as a,d};
//# sourceMappingURL=exportFile-HommNsbl.js.map
