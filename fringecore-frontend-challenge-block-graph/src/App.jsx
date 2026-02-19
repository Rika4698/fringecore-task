import { useEffect, useRef, useState } from "react";


const position = () => ({
  x:Math.random() * (window.innerWidth - 200),
  y:Math.random() * (window.innerHeight - 200),
});

const App = () => {
  const [block, setBlock] = useState([
    {id:0, parentId:null, ...position()},
  ]);
  const [drag, setDrag] = useState(null);
  const offset = useRef({x:0, y:0});

//Mouse Down
const handleDown = (e,id) => {
  e.stopPropagation();
  const box = block.find((b) => b.id === id);
   if (!box) return;
  offset.current = {x:e.clientX - box.x, y:e.clientY - box.y};
  setDrag(id);
};

//Mouse Move
const handleMove =(e)=>{
  if(drag !== null){
    setBlock((prev) =>
      prev.map((b)=>
        b.id === drag ? {...b, x:e.clientX - offset.current.x, y:e.clientY - offset.current.y } : b
      ) 
    );
  }
};

//Mouse Up
const handleUp = () => setDrag(null);

//Add child
const add = (parentId) => {
  const parent = block.find((b)=> b.id===parentId);

  //exist child for parent
  const exit = block.filter((b)=> b.parentId === parentId);
  const index = exit.length;

  const width = 200;
  const height = 200;

  const direction = index % 2 === 0 ? 1 : -1;
  const offsetX = 250 * direction;
  const offsetY = 150 + index * 100;

  let childX = parent.x + offsetX; 
  let childY = parent.y + offsetY;

  childX = Math.max(0,Math.min(childX, window.innerWidth - width));
  childY = Math.max(0,Math.min(childY, window.innerHeight -height));

  setBlock((prev) => [
    ...prev,{id:prev.length, parentId, x:childX, y:childY},
  ]);
};

useEffect(() => {
  window.addEventListener("mousemove", handleMove);
  window.addEventListener("mouseup", handleUp);
  return () => {
    window.removeEventListener("mousemove", handleMove);
    window.removeEventListener("mouseup", handleUp);
  };
}, [drag]);

  return (
    <div className="w-screen h-screen relative bg-pink-50">
      <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">

       {block .filter((b) => b.parentId !== null) .map((item) => { 
        const parent = block.find((b) => b.id === item.parentId); 
        if (!parent) return null; 
       
       // Coordinates 
       const startX = parent.x + 64; 
       const startY = parent.y + 128; 
       const midX = startX; 
       const midY = item.y + 64; 
      const endX = item.x;  
      const endY = item.y + 64; 
      
      return ( 
      <polyline key={item.id} points={`${startX},${startY} ${midX},${midY} ${endX},${endY}`} fill="none" stroke="black" strokeWidth="2" strokeDasharray="6,4" /> 
      ); 
      })}
      </svg>

      {
        block.map((b) => (
          <div key={b.id} onMouseDown={(e) => handleDown(e, b.id)} className="absolute w-32 h-32 bg-pink-500 text-white rounded-none flex flex-col items-center justify-center select-none" style={{left:b.x, top:b.y}}>

            <span className="text-xl font-semibold text-pink-50">{b.id}</span>

            <button onClick={(e)=> { e.stopPropagation(); add(b.id);}} className="mt-3 bg-purple-100 text-pink-500 px-4 py-1 rounded-none font-bold text-xl cursor-default">+</button>

          </div>
        ))}
      
    </div>
  );
};

export default App;