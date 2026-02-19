import  { useState, useEffect } from "react";

const randomColor = () =>
  `hsl(${Math.floor(Math.random() * 360)}, 80%, 70%)`;

const createPartition = () => ({
  id: Math.random().toString(36).substr(2, 9),
  color: randomColor(),
  size: 50,
});

 function App() {
  const [root, setRoot] = useState(createPartition());
  const [dragging, setDragging] = useState(null); 
  const [percent, setPercent] = useState(null);
  const [tooltip, setTooltip] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(null);

  const startDrag = (id, direction, e) => {
    e.preventDefault();
    setDragging({ id, direction });
  };

  const onMouseMove = (e) => {
    if (!dragging) return;
    const { id, direction } = dragging;

    const container = document.getElementById(id);
    if (!container) return;

    const rect = container.getBoundingClientRect();
    let newSize;
    if (direction === "vertical") {
      newSize = ((e.clientX - rect.left) / rect.width) * 100;
      setTooltip({ x: e.clientX, y: e.clientY });
    } else {
      newSize = ((e.clientY - rect.top) / rect.height) * 100;
      setTooltip({ x: e.clientX, y: e.clientY });
    }

    newSize = Math.max(5, Math.min(95, newSize));
    setPercent(Math.round(newSize));

    const updateSize = (p) => {
      if (p.id === id) return { ...p, size: newSize };
      if (p.left && p.right) return { ...p, left: updateSize(p.left), right: updateSize(p.right) };
      return p;
    };

    setRoot((prev) => updateSize(prev));
  };


  const onMouseUp = () => {
    setDragging(null);
    setPercent(null);
  };

  
  useEffect(() => {
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [dragging]);

  const handleSplit = (target, direction) => {
    const updatedPartition = {
      ...target,
      direction,
      left: { ...target, id: target.id + "_left" },
      right: createPartition(),
    };

    const replacePartition = (p) => {
      if (p.id === target.id) return updatedPartition;
      if (p.left && p.right) return { ...p, left: replacePartition(p.left), right: replacePartition(p.right) };
      return p;
    };

    setRoot((prev) => replacePartition(prev));
  };

  const handleRemove = (id) => {
    const remove = (p) => {
      if (p.left && p.right) {
        if (p.left.id === id) return p.right;
        if (p.right.id === id) return p.left;
        return { ...p, left: remove(p.left) || p.left, right: remove(p.right) || p.right };
      }
      return p.id === id ? null : p;
    };
    setRoot((prev) => remove(prev) || createPartition());
  };

  const renderPartition = (p, parent) => {
    if (!p.left || !p.right) {
      return (
        <div
          key={p.id}
          id={p.id}
          style={{ width: "100%", height: "100%", backgroundColor: p.color, position: "relative" }} className="flex justify-center items-center"
        >
          <div  className="flex justify-center items-center">
            <button onClick={() => handleSplit(p, "vertical")} className="bg-white px-2  rounded-sm border border-gray-400 text-base shadow-sm">v</button>
            <button onClick={() => handleSplit(p, "horizontal")} className="bg-white px-2  rounded-sm border border-gray-400 text-base shadow-sm">h</button>
            {parent && <button onClick={() => handleRemove(p.id)} className="bg-white px-2 rounded-sm border border-gray-400 text-base shadow-sm">-</button>}
          </div>
        </div>
      );
    }

    const vertical = p.direction === "vertical";
    const containerStyle = {
      display: "flex",
      flexDirection: vertical ? "row" : "column",
      width: "100%",
      height: "100%",
    };
    const leftStyle = vertical ? { width: `${p.size}%`, height: "100%" } : { height: `${p.size}%`, width: "100%" };
    const rightStyle = vertical ? { width: `${100 - p.size}%`, height: "100%" } : { height: `${100 - p.size}%`, width: "100%" };

       const dividerStyle = vertical
      ? {
          width: 6,
          cursor: "col-resize",
          background: hovered === p.id ? "#FF0000" : "#000000",
          zIndex: 1,
          transition: "background 0.5s",
        }
      : {
          height: 6,
          cursor: "row-resize",
          background: hovered === p.id ? "#FF0000" : "#000000",
          zIndex: 1,
          transition: "background 0.5s",
        };

    return (
      <div key={p.id} id={p.id} style={containerStyle}>
        <div style={leftStyle}>{renderPartition(p.left, p)}</div>
        <div
          style={dividerStyle}
          onMouseDown={(e) => startDrag(p.id, p.direction, e)}
          onMouseEnter={() => setHovered(p.id)}
          onMouseLeave={() => setHovered(null)}
        />
        <div style={rightStyle}>{renderPartition(p.right, p)}</div>
      </div>
    );
  };

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      {renderPartition(root)}
      {dragging && percent !== null && (
        <div
          style={{
            position: "fixed",
            top: tooltip.y + 10,
            left: tooltip.x + 10,
            background: "black",
            color: "white",
            padding: "2px 6px",
            borderRadius: 4,
            fontSize: 12,
            pointerEvents: "none",
            boxShadow: "0 0 5px rgba(0,0,0,0.3)",
          }}
        >
          {percent}%
        </div>
      )}
    </div>
  );
}

export default App;