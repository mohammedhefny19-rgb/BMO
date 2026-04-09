export default function Databox({name, value, unit}) {
    return (
        <div className="data-box">
            <h3>{name}</h3>
            <p>{value} {unit}</p>
        </div>
    ) 
}