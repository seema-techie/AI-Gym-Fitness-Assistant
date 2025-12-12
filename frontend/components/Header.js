export default function Header({title, subtitle}){
  return (
    <div className="header">
      <div>
        <h1 style={{margin:0}}>{title}</h1>
        {subtitle && <div className="small-muted">{subtitle}</div>}
      </div>
      <div style={{display:"flex",gap:12,alignItems:"center"}}>
        <div style={{padding:8,borderRadius:8,background:"#fff"}}>👋 Seema</div>
      </div>
    </div>
  );
}
