import './App.css';
import { useState } from 'react';
import Add from './component/Add';
import Division from './component/Division';
import Input from './component/Input';
import Multiply from './component/Multiply';
import Reset from './component/Reset';
import Result from './component/Result';
import Subtract from './component/Subtract';
import Footer from './component/Footer';
import History from './component/History';

const OPERATION_SYMBOLS = {
  add: '+',
  subtract: '-',
  multiply: '×',
  division: '÷',
};

function Apps() {

  const [values, setValues] = useState({
    value1: '',
    value2: '',
  })

  // Tracks whether the current value1 is a fresh input or the carried-over
  // result of a previous operation, so continuous calculations can chain
  // (e.g. 5 + 3 = 8, then + 2 = 10) while still allowing the first field to
  // be edited normally before any operation has run.
  const [isContinuing, setIsContinuing] = useState(false);

  const handleValuesChange = (e) => {
    const { name, value } = e.target;
    setValues((prevData) => ({
      ...prevData,
      [name]: value
    }));
    if (name === 'value1') {
      setIsContinuing(false);
    }
  }

  const [result, setResult] = useState('');
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);

  const saveToHistory = async (expression, value) => {
    try {
      await fetch('/api/calculations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expression, result: String(value) }),
      });
      setHistoryRefreshKey((key) => key + 1);
    } catch (err) {
      console.error('Failed to save calculation to history', err);
    }
  };

  const handleOperation = (operation) => {
    const v1 = Number(values.value1) || 0;
    const v2 = Number(values.value2) || 0;
    let ans;
    switch (operation) {
      case 'add':
        ans = v1 + v2;
        break;
      case 'subtract':
        ans = v1 - v2;
        break;
      case 'multiply':
        ans = v1 * v2;
        break;
      case 'division':
        ans = v2 === 0 ? 'Error' : Number((v1 / v2).toFixed(4));
        break;
      default:
        return;
    }
    setResult(ans);
    // Continuous calculation: carry the result into value1 and clear value2
    // so the next operation chains onto this result instead of requiring a reset.
    setValues({ value1: String(ans), value2: '' });
    setIsContinuing(true);
    saveToHistory(`${v1} ${OPERATION_SYMBOLS[operation]} ${v2}`, ans);
  };

  const handleResetInput = () => {
    setValues({ value1: '', value2: '' });
    setIsContinuing(false);
  };

  const handleResetResult = () => {
    setResult('');
  };

  const reset = () => {
    setValues({ value1: '', value2: '' });
    setResult('');
    setIsContinuing(false);
  }

  return (
    <div className='app'>
      <h1>Simple Calculator App</h1>
      {isContinuing && (
        <p className="continuingNotice">Continuing from previous result: {values.value1}</p>
      )}
      <Input values={values} onChanges={handleValuesChange} />
      <div id='operations'>
        <Add onClick={() => handleOperation('add')} label="Add" />
        <Subtract onClick={() => handleOperation('subtract')} label="Subtract" />
        <Multiply onClick={() => handleOperation('multiply')} label="Multiply" />
        <Division onClick={() => handleOperation('division')} label="Divide" />
      </div>
      <Reset labelInput="Reset Input" labelResult="Reset Result" reset="Reset" onReset={reset} onResetInput={handleResetInput} onResetResult={handleResetResult} />
      <Result result={result} />
      <History refreshKey={historyRefreshKey} onCleared={() => setHistoryRefreshKey((key) => key + 1)} />
      <Footer />
    </div>
  );
}

export default Apps;