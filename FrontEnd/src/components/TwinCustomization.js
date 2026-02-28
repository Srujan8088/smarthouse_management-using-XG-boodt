import React, { useState } from 'react';

const TwinCustomization = ({ onAddRule }) => {
  const [attribute, setAttribute] = useState('');
  const [operator, setOperator] = useState('>');
  const [value, setValue] = useState('');
  const [alertMsg, setAlertMsg] = useState('');

  const handleAdd = () => {
    if (!attribute || !value || !alertMsg) return;
    onAddRule({ attribute, operator, value, alertMsg });
    setAttribute('');
    setOperator('>');
    setValue('');
    setAlertMsg('');
  };

  return (
    <div className="p-4 bg-white rounded shadow mb-4">
      <h3 className="text-lg font-semibold mb-3">Custom Alerts & Rules</h3>
      <div className="flex flex-col md:flex-row gap-2 mb-2">
        <input value={attribute} onChange={e => setAttribute(e.target.value)} placeholder="Attribute (e.g., temp)" className="input input-bordered flex-1" />
        <select value={operator} onChange={e => setOperator(e.target.value)} className="input input-bordered w-20">
          <option value=">">&gt;</option>
          <option value="<">&lt;</option>
          <option value=">=">&ge;</option>
          <option value="<=">&le;</option>
          <option value="==">==</option>
        </select>
        <input value={value} onChange={e => setValue(e.target.value)} placeholder="Value" className="input input-bordered w-24" />
        <input value={alertMsg} onChange={e => setAlertMsg(e.target.value)} placeholder="Alert Message" className="input input-bordered flex-1" />
        <button onClick={handleAdd} className="btn btn-primary">Add Rule</button>
      </div>
    </div>
  );
};

export default TwinCustomization;
