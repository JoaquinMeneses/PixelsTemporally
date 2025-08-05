"use client";
import { useState, useEffect } from "react";

export default function ShutTheBox() {
  const [diceResult, setDiceResult] = useState(2);
  const [boxes, setBoxes] = useState(Array(12).fill(false)); // false = abierta, true = cerrada
  const [selectedBoxes, setSelectedBoxes] = useState([]);
  const [possibleBoxesSets, setPossibleBoxesSets] = useState([]);

  // Función para calcular todas las combinaciones de cajas abiertas que suman diceResult
  function getCombinations(arr, target) {
    const results = [];

    function backtrack(start, path, sum) {
      if (sum === target) {
        results.push([...path]);
        return;
      }
      if (sum > target) return;

      for (let i = start; i < arr.length; i++) {
        path.push(arr[i]);
        backtrack(i + 1, path, sum + arr[i]);
        path.pop();
      }
    }

    backtrack(0, [], 0);
    return results;
  }

  // Actualizar posibles combinaciones cuando cambia dado o cajas
  useEffect(() => {
    const openBoxes = boxes
      .map((closed, idx) => (!closed ? idx + 1 : null))
      .filter((n) => n !== null);
    const combos = getCombinations(openBoxes, diceResult);
    setPossibleBoxesSets(combos);
    setSelectedBoxes([]);
  }, [diceResult, boxes]);

  // Chequear si la suma de selectedBoxes es igual al dado
  const isValidSelection =
    selectedBoxes.length > 0 &&
    selectedBoxes.reduce((a, b) => a + b, 0) === diceResult;

  // Si no hay combinaciones posibles o todas las cajas están cerradas
  const gameOver =
    possibleBoxesSets.length === 0 || boxes.every((closed) => closed);

  // Manejar click en caja para seleccionar/deseleccionar si está abierta
  const toggleBox = (num) => {
    if (boxes[num - 1]) return; // si está cerrada no hacer nada

    if (selectedBoxes.includes(num)) {
      setSelectedBoxes(selectedBoxes.filter((n) => n !== num));
    } else {
      setSelectedBoxes([...selectedBoxes, num]);
    }
  };

  // Confirmar jugada: cerrar cajas seleccionadas
  const confirmMove = () => {
    if (!isValidSelection) return;

    setBoxes((prev) =>
      prev.map((closed, idx) =>
        selectedBoxes.includes(idx + 1) ? true : closed
      )
    );
    setSelectedBoxes([]);
  };

  // Reiniciar juego
  const resetGame = () => {
    setBoxes(Array(12).fill(false));
    setSelectedBoxes([]);
    setDiceResult(2);
  };

  return (
    <div className="max-w-md mx-auto p-4 space-y-6">
      <div>
        <label className="font-bold">Resultado dados:</label>
        <input
          type="number"
          min="2"
          max="12"
          value={diceResult}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10);
            if (val >= 2 && val <= 12) setDiceResult(val);
          }}
          className="border p-1 rounded w-16 ml-2"
        />
      </div>

      <div className="grid grid-cols-6 gap-3">
        {boxes.map((closed, idx) => {
          const num = idx + 1;

          // La caja está disponible para selección si está abierta
          // y está en alguna combinación posible para la suma del dado
          const canBeUsed = possibleBoxesSets.some((combo) =>
            combo.includes(num)
          );
          const isSelected = selectedBoxes.includes(num);

          return (
            <div
              key={num}
              onClick={() => canBeUsed && toggleBox(num)}
              className={`cursor-pointer select-none rounded border text-center py-3 font-semibold
                ${closed ? "bg-gray-400 cursor-default" : ""}
                ${canBeUsed && !closed ? "bg-green-300" : "bg-white"}
                ${isSelected ? "bg-blue-500 text-white" : ""}
                `}
              style={{ userSelect: "none" }}
            >
              {num}
            </div>
          );
        })}
      </div>

      <div className="flex gap-4">
        <button
          onClick={confirmMove}
          disabled={!isValidSelection || gameOver}
          className={`px-4 py-2 rounded font-semibold text-white ${
            isValidSelection && !gameOver
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          Confirmar jugada
        </button>
        <button
          onClick={resetGame}
          className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
        >
          Reiniciar juego
        </button>
      </div>

      {gameOver && (
        <div className="mt-4 text-center font-bold text-red-600">
          No quedan jugadas posibles. Fin del juego.
        </div>
      )}
    </div>
  );
}
