import { useState } from "react";

export default function SplitBlock({ block, setBlock, isRoot = false }) {
  const [dragging, setDragging] = useState(false);
  const [dividerPos, setDividerPos] = useState(50); // in %
  const [showPercent, setShowPercent] = useState(false);

  // 🟢 Split a block vertically or horizontally
  const handleSplit = (type) => {
    setBlock({
      ...block,
      split: type,
      children: [
        { id: Date.now(), color: block.color, split: null, children: [] },
        { id: Date.now() + 1, color: getRandomColor(), split: null, children: [] },
      ],
    });
  };

  // 🔴 Remove a block (only if not root)
  const handleRemove = () => {
    setBlock(null);
  };

  // 🧱 If not split yet, render single color block
  if (!block.split) {
    return (
      <div
        className="flex items-center justify-center relative border border-black"
        style={{ backgroundColor: block.color, width: "100%", height: "100%" }}
      >
        <div className="absolute flex gap-1">
          <button className="bg-white text-sm px-1" onClick={() => handleSplit("v")}>
            v
          </button>
          <button className="bg-white text-sm px-1" onClick={() => handleSplit("h")}>
            h
          </button>
          {/* '-' button appears only after split */}
          {!isRoot && (
            <button className="bg-white text-sm px-1" onClick={handleRemove}>
              -
            </button>
          )}
        </div>
      </div>
    );
  }

  // 📐 Split view rendering
  const isVertical = block.split === "v";
  const childAStyle = isVertical
    ? { width: `${dividerPos}%`, height: "100%" }
    : { height: `${dividerPos}%`, width: "100%" };

  const childBStyle = isVertical
    ? { width: `${100 - dividerPos}%`, height: "100%" }
    : { height: `${100 - dividerPos}%`, width: "100%" };

  const handleMouseDown = () => {
    setDragging(true);
    setShowPercent(true);
  };

  const handleMouseUp = () => {
    setDragging(false);
    setShowPercent(false);
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();

    if (isVertical) {
      const pos = ((e.clientX - rect.left) / rect.width) * 100;
      setDividerPos(Math.min(90, Math.max(10, pos)));
    } else {
      const pos = ((e.clientY - rect.top) / rect.height) * 100;
      setDividerPos(Math.min(90, Math.max(10, pos)));
    }
  };

  return (
    <div
      className={`flex ${isVertical ? "flex-row" : "flex-col"} relative`}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      style={{ width: "100%", height: "100%" }}
    >
      {/* Child A */}
      {block.children[0] && (
        <div style={childAStyle}>
          <SplitBlock
            block={block.children[0]}
            setBlock={(b) => {
              const updated = [b, block.children[1]];
              setBlock({ ...block, children: updated });
            }}
          />
        </div>
      )}

      {/* Divider */}
      <div
        onMouseDown={handleMouseDown}
        className={`${
          isVertical ? "w-1 cursor-col-resize" : "h-1 cursor-row-resize"
        } bg-black relative`}
      >
        {showPercent && (
          <span
            className="absolute text-xs text-white bg-gray-800 px-1 rounded"
            style={{
              top: isVertical ? "-20px" : "50%",
              left: isVertical ? "50%" : "5px",
              transform: isVertical ? "translateX(-50%)" : "translateY(-50%)",
            }}
          >
            {Math.round(dividerPos)}%
          </span>
        )}
      </div>

      {/* Child B */}
      {block.children[1] && (
        <div style={childBStyle}>
          <SplitBlock
            block={block.children[1]}
            setBlock={(b) => {
              const updated = [block.children[0], b];
              setBlock({ ...block, children: updated });
            }}
          />
        </div>
      )}
    </div>
  );
}

// 🎨 Helper function
function getRandomColor() {
  const colors = [
    "#FF00FF", "#008080", "#ADFF2F", "#FFA500", "#800080", "#800000",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}
