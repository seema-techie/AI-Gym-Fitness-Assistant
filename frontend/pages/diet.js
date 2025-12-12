import Layout from "../components/Layout";
import Header from "../components/Header";

const plans = [
  {id:1,title:"Weight Loss",desc:"1200-1400 kcal • Balanced macros"},
  {id:2,title:"Muscle Gain",desc:"2500 kcal • High protein"}
];

export default function Diet(){
  return (
    <Layout>
      <Header title="Diet Plans" subtitle="Nutrition made simple" />
      <div style={{display:"grid",gap:18,gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",marginTop:16}}>
        {plans.map(p=>(
          <div key={p.id} className="card">
            <h3 style={{marginTop:0}}>{p.title}</h3>
            <p style={{color:"#64748b"}}>{p.desc}</p>
            <button className="btn" onClick={()=>alert("Selected plan: "+p.title)} style={{marginTop:10}}>Choose</button>
          </div>
        ))}
      </div>
    </Layout>
  );
}
