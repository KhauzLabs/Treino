
(function(){
const templates=[
['Pequeno-almoço',['Aveia seca',60],['Iogurte grego natural magro',200],['Banana crua',120],['Amêndoas',15]],
['Almoço',['Peito de frango cozinhado',150],['Arroz branco cozido',180],['Brócolos cozidos',150],['Azeite',10]],
['Lanche',['Pão integral',80],['Iogurte grego natural magro',200],['Maçã crua',150]],
['Jantar',['Salmão cozinhado',150],['Batata cozida',250],['Cenoura crua',100],['Azeite',10]]
];
function generate(q,t,db){if(!q||!t||!db)return null;if(q.avoid&&q.avoid.trim())return null;
const meals=templates.map(([name,...items])=>({name,items:items.map(([n,g])=>({food:db.find(x=>x.name===n),g}))}));if(meals.some(m=>m.items.some(x=>!x.food)))return null;
const all=meals.flatMap(m=>m.items);const sum=items=>items.reduce((a,x)=>{for(const k of ['kcal','p','c','f'])a[k]+=x.food[k]*x.g/100;return a},{kcal:0,p:0,c:0,f:0});
const factor=t.kcal/sum(all).kcal;for(const x of all)x.g=Math.max(5,Math.round(x.g*factor/5)*5);
return {meals:meals.map(m=>({...m,total:sum(m.items)})),total:sum(all)}}
window.generateFitnessMeals=generate;
function view(){let d;try{d=JSON.parse(localStorage.getItem('treinoProfiles3'))}catch{}const profile=d?.profiles?.[d.active],q=profile?.config;if(!q)return '<section><h2>Configura o perfil primeiro</h2><button onclick="go(\'Perfil\')">Configurar</button></section>';const t=window.fitnessTargets(q);if(!t)return '<section>Plano indisponível: é necessária avaliação individual.</section>';const plan=generate(q,t,window.FOOD_DB);if(!plan)return '<section><h2>Refeições automáticas indisponíveis</h2><p>As restrições alimentares indicadas precisam de ser avaliadas antes de gerar uma ementa segura. Consulta a biblioteca sem assumir que é adequada.</p></section>';const fmt=x=>Math.round(x);return '<section class="hero"><h2>Refeições · '+esc(profile.name)+'</h2><p>Exemplo diário de quatro refeições. Porções em gramas no estado indicado.</p><p>Energia: '+fmt(plan.total.kcal)+' / '+t.kcal+' kcal</p><p>Proteína: '+fmt(plan.total.p)+' / '+t.protein+' g · Hidratos: '+fmt(plan.total.c)+' / '+t.carbs+' g · Gordura: '+fmt(plan.total.f)+' / '+t.fat+' g</p><small>Porções escaladas pela energia; os macros podem divergir. Valores aproximados, não prescrição.</small></section>'+plan.meals.map(m=>'<section><h3>'+m.name+'</h3>'+m.items.map(x=>'<p>'+esc(x.food.name)+' · <b>'+x.g+' g</b></p>').join('')+'<small>'+fmt(m.total.kcal)+' kcal · P '+fmt(m.total.p)+' g · HC '+fmt(m.total.c)+' g · G '+fmt(m.total.f)+' g</small></section>').join('')}
const prior=render;render=function(){prior();const b=document.createElement('button');b.textContent='Refeições';b.className=tab==='Refeições'?'active':'';b.onclick=()=>go('Refeições');$('nav').append(b);if(tab==='Refeições')$('main').innerHTML=view()};render();
})();