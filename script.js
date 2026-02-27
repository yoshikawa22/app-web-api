let countries = [];
let detailChart = null;
let compareChart = null;

async function loadCountries(){

    const res = await fetch("https://restcountries.com/v3.1/all?fields=name,cca2,flags,region,population,capital");
    const data = await res.json();

    countries = data.map(c => {

        const seed = c.cca2.charCodeAt(0)+c.cca2.charCodeAt(1);
        const rate = (seed*13)%80+10;

        return {
            ...c,
            rate:rate,
            history:[
                rate-8,
                rate-5,
                rate-3,
                rate-2,
                rate
            ]
        };

    }).sort((a,b)=>a.name.common.localeCompare(b.name.common));

    displayCountries(countries);
    populateSelects();
}

function displayCountries(list){

    const container = document.getElementById("countries");
    container.innerHTML="";

    list.forEach(c=>{

        const div=document.createElement("div");
        div.className="country-card";
        div.innerHTML=`
            <img src="${c.flags.svg}">
            <div>${c.name.common}</div>
            <strong>${c.rate}%</strong>
        `;

        div.onclick=()=>showDetails(c);
        container.appendChild(div);
    });
}

function showDetails(country){

    const container=document.getElementById("details");

    container.innerHTML=`
        <h2>${country.name.common}</h2>
        <p><b>Taux :</b> ${country.rate}%</p>
        <p><b>Capitale :</b> ${country.capital?.[0]||"-"}</p>
        <p><b>Population :</b> ${country.population.toLocaleString()}</p>
        <canvas id="detailChart"></canvas>
    `;

    const ctx=document.getElementById("detailChart");

    if(detailChart) detailChart.destroy();

    detailChart=new Chart(ctx,{
        type:"line",
        data:{
            labels:["2026","2027","2028","2029","2030"],
            datasets:[{
                label:"Taux d'insécurité",
                data:country.history,
                borderWidth:2
            }]
        }
    });
}

function populateSelects(){

    const s1=document.getElementById("select1");
    const s2=document.getElementById("select2");

    countries.forEach(c=>{
        s1.add(new Option(c.name.common,c.cca2));
        s2.add(new Option(c.name.common,c.cca2));
    });
}

function compare(){

    const id1=document.getElementById("select1").value;
    const id2=document.getElementById("select2").value;

    const c1=countries.find(c=>c.cca2===id1);
    const c2=countries.find(c=>c.cca2===id2);

    const ctx=document.getElementById("compareChart");

    if(compareChart) compareChart.destroy();

    compareChart=new Chart(ctx,{
        type:"line",
        data:{
            labels:["2026","2027","2028","2029","2030"],
            datasets:[
                {label:c1.name.common,data:c1.history},
                {label:c2.name.common,data:c2.history}
            ]
        }
    });
}

document.getElementById("search").addEventListener("input",(e)=>{
    const value=e.target.value.toLowerCase();
    const filtered=countries.filter(c=>
        c.name.common.toLowerCase().includes(value)
    );
    displayCountries(filtered);
});

loadCountries();
