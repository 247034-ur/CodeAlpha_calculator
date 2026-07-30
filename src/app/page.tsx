'use client';

import { useState, useEffect, useCallback } from 'react';
import { evaluate } from 'mathjs';
import confetti from 'canvas-confetti';
import { 
  Delete, 
  RotateCcw, 
  History, 
  Sparkles, 
  X,
  Calculator as CalcIcon
} from 'lucide-react';

interface HistoryItem {
  id: string;
  expression: string;
  result: string;
}

export default function CalculatorPage() {
  const [currentInput, setCurrentInput] = useState<string>('0');
  const [expression, setExpression] = useState<string>('');
  const [shouldResetDisplay, setShouldResetDisplay] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  // Trigger celebration confetti on special calculations
  const triggerConfetti = () => {
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#3b82f6', '#60a5fa', '#93c5fd']
    });
  };

  const appendNumber = useCallback((number: string) => {
    setCurrentInput((prev) => {
      if (prev === '0' || shouldResetDisplay) {
        setShouldResetDisplay(false);
        return number;
      }
      return prev + number;
    });
  }, [shouldResetDisplay]);

  const appendDot = useCallback(() => {
    setCurrentInput((prev) => {
      if (shouldResetDisplay) {
        setShouldResetDisplay(false);
        return '0.';
      }
      if (!prev.includes('.')) {
        return prev + '.';
      }
      return prev;
    });
  }, [shouldResetDisplay]);

  const clearAll = useCallback(() => {
    setCurrentInput('0');
    setExpression('');
    setShouldResetDisplay(false);
  }, []);

  const deleteLast = useCallback(() => {
    if (shouldResetDisplay) return;
    setCurrentInput((prev) => {
      if (prev.length === 1 || (prev.length === 2 && prev.startsWith('-'))) {
        return '0';
      }
      return prev.slice(0, -1);
    });
  }, [shouldResetDisplay]);

  const getSymbol = (op: string) => {
    if (op === '*') return '×';
    if (op === '/') return '÷';
    if (op === '-') return '−';
    return op;
  };

  const calculate = useCallback(() => {
    if (!expression || shouldResetDisplay) return;

    const parts = expression.split(' ');
    const num1 = parts[0];
    const op = parts[1];
    const num2 = currentInput;

    // Map UI symbols back to Math.js valid operators
    let mathOp = op;
    if (op === '×') mathOp = '*';
    if (op === '÷') mathOp = '/';
    if (op === '−') mathOp = '-';

    // Prevent division by zero
    if (mathOp === '/' && parseFloat(num2) === 0) {
      setCurrentInput('Error');
      setExpression('');
      setShouldResetDisplay(true);
      return;
    }

    try {
      const mathExpression = `${num1} ${mathOp} ${num2}`;
      const rawResult = evaluate(mathExpression);
      
      // Precision formatting via Math.js
      const resultString = String(Number(rawResult.toFixed(10)));

      const fullExpression = `${num1} ${op} ${num2} =`;
      setExpression(fullExpression);
      setCurrentInput(resultString);
      setShouldResetDisplay(true);

      // Save to History
      const newEntry: HistoryItem = {
        id: Date.now().toString(),
        expression: `${num1} ${op} ${num2}`,
        result: resultString
      };
      setHistory((prev) => [newEntry, ...prev.slice(0, 9)]);

      // Confetti burst for clean whole numbers > 0
      if (Number(resultString) > 0 && Number.isInteger(Number(resultString))) {
        triggerConfetti();
      }
    } catch {
      setCurrentInput('Error');
      setExpression('');
      setShouldResetDisplay(true);
    }
  }, [currentInput, expression, shouldResetDisplay]);

  const appendOperator = useCallback((op: string) => {
    const symbol = getSymbol(op);
    setExpression(`${currentInput} ${symbol}`);
    setShouldResetDisplay(true);
  }, [currentInput]);

  // Global Keyboard Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
      if (e.key === '.') appendDot();
      if (['+', '-', '*', '/', '%'].includes(e.key)) appendOperator(e.key);
      if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculate();
      }
      if (e.key === 'Backspace') deleteLast();
      if (e.key === 'Escape') clearAll();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [appendNumber, appendDot, appendOperator, calculate, deleteLast, clearAll]);

  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <CalcIcon className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-semibold tracking-wider text-slate-400">CodeAlpha</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className={`p-1.5 rounded-xl border transition ${
                showHistory 
                  ? 'bg-blue-600 text-white border-blue-500' 
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
              }`}
              title="Toggle History"
            >
              <History className="w-4 h-4" />
            </button>
            <span className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded-full font-medium">
              Task 2
            </span>
          </div>
        </div>

        {/* Display Screen */}
        <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-5 text-right mb-6 min-h-[110px] flex flex-col justify-end overflow-hidden">
          <div className="text-sm font-medium text-slate-500 min-h-[20px] truncate">
            {expression}
          </div>
          <div className="text-4xl font-bold text-white tracking-tight break-all">
            {currentInput}
          </div>
        </div>

        {/* Keypad Grid */}
        <div className="grid grid-cols-4 gap-3">
          <button
            onClick={clearAll}
            className="h-14 bg-slate-800 hover:bg-slate-700 active:scale-95 text-red-400 font-semibold text-lg rounded-2xl transition duration-150 flex items-center justify-center gap-1"
          >
            <RotateCcw className="w-4 h-4" /> Del
          </button>
          <button
            onClick={deleteLast}
            className="h-14 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 font-semibold text-lg rounded-2xl transition duration-150 flex items-center justify-center"
          >
            <Delete className="w-5 h-5" />
          </button>
          <button
            onClick={() => appendOperator('%')}
            className="h-14 bg-slate-800 hover:bg-slate-700 active:scale-95 text-blue-400 font-semibold text-lg rounded-2xl transition duration-150"
          >
            %
          </button>
          <button
            onClick={() => appendOperator('/')}
            className="h-14 bg-blue-600/20 hover:bg-blue-600/30 active:scale-95 text-blue-400 font-semibold text-xl rounded-2xl border border-blue-500/30 transition duration-150"
          >
            ÷
          </button>

          <button
            onClick={() => appendNumber('7')}
            className="h-14 bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 text-white font-semibold text-xl rounded-2xl transition duration-150"
          >
            7
          </button>
          <button
            onClick={() => appendNumber('8')}
            className="h-14 bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 text-white font-semibold text-xl rounded-2xl transition duration-150"
          >
            8
          </button>
          <button
            onClick={() => appendNumber('9')}
            className="h-14 bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 text-white font-semibold text-xl rounded-2xl transition duration-150"
          >
            9
          </button>
          <button
            onClick={() => appendOperator('*')}
            className="h-14 bg-blue-600/20 hover:bg-blue-600/30 active:scale-95 text-blue-400 font-semibold text-xl rounded-2xl border border-blue-500/30 transition duration-150"
          >
            ×
          </button>

          <button
            onClick={() => appendNumber('4')}
            className="h-14 bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 text-white font-semibold text-xl rounded-2xl transition duration-150"
          >
            4
          </button>
          <button
            onClick={() => appendNumber('5')}
            className="h-14 bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 text-white font-semibold text-xl rounded-2xl transition duration-150"
          >
            5
          </button>
          <button
            onClick={() => appendNumber('6')}
            className="h-14 bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 text-white font-semibold text-xl rounded-2xl transition duration-150"
          >
            6
          </button>
          <button
            onClick={() => appendOperator('-')}
            className="h-14 bg-blue-600/20 hover:bg-blue-600/30 active:scale-95 text-blue-400 font-semibold text-xl rounded-2xl border border-blue-500/30 transition duration-150"
          >
            −
          </button>

          <button
            onClick={() => appendNumber('1')}
            className="h-14 bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 text-white font-semibold text-xl rounded-2xl transition duration-150"
          >
            1
          </button>
          <button
            onClick={() => appendNumber('2')}
            className="h-14 bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 text-white font-semibold text-xl rounded-2xl transition duration-150"
          >
            2
          </button>
          <button
            onClick={() => appendNumber('3')}
            className="h-14 bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 text-white font-semibold text-xl rounded-2xl transition duration-150"
          >
            3
          </button>
          <button
            onClick={() => appendOperator('+')}
            className="h-14 bg-blue-600/20 hover:bg-blue-600/30 active:scale-95 text-blue-400 font-semibold text-xl rounded-2xl border border-blue-500/30 transition duration-150"
          >
            +
          </button>

          <button
            onClick={() => appendNumber('0')}
            className="col-span-2 h-14 bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 text-white font-semibold text-xl rounded-2xl transition duration-150"
          >
            0
          </button>
          <button
            onClick={appendDot}
            className="h-14 bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 text-white font-semibold text-xl rounded-2xl transition duration-150"
          >
            .
          </button>
          <button
            onClick={calculate}
            className="h-14 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-semibold text-xl rounded-2xl shadow-lg shadow-blue-600/30 transition duration-150 flex items-center justify-center gap-1"
          >
            =
          </button>
        </div>

        {/* History Drawer Overlay */}
        {showHistory && (
          <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-sm rounded-3xl p-6 flex flex-col z-20 border border-slate-700">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-semibold text-white">Calculation History</h3>
              </div>
              <button
                onClick={() => setShowHistory(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs">
                  <Sparkles className="w-8 h-8 mb-2 opacity-30" />
                  <p>No past calculations yet.</p>
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setCurrentInput(item.result);
                      setShowHistory(false);
                    }}
                    className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl cursor-pointer hover:border-slate-700 transition text-right"
                  >
                    <div className="text-xs text-slate-500">{item.expression} =</div>
                    <div className="text-lg font-bold text-blue-400">{item.result}</div>
                  </div>
                ))
              )}
            </div>

            {history.length > 0 && (
              <button
                onClick={() => setHistory([])}
                className="mt-4 w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs text-red-400 font-medium rounded-xl transition"
              >
                Clear History
              </button>
            )}
          </div>
        )}

      </div>
    </main>
  );
}