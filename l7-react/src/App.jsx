import React, { useState, useRef, useEffect } from 'react';
import './App.css';
import { Trash2, X, ChevronUp, ChevronDown } from 'lucide-react';

const CustomDropdown = ({ value, onChange, options, isHalfWidth }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleSelect = (val) => {
    onChange(val);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getStatusClass = (status) => {
    if (status === 'Задача выполнена') return 'st-done';
    if (status === 'Активная задача') return 'st-active';
    if (status === 'Задача отменена') return 'st-cancel';
    return '';
  };

  return (
    <div className={`custom-dropdown ${isHalfWidth ? 'half-width' : ''}`} ref={dropdownRef}>
      <div className={`dropdown-selected ${getStatusClass(value)}`} onClick={() => setIsOpen(!isOpen)}>
        {value}
        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </div>
      {isOpen && (
        <div className="dropdown-options">
          {options.map((opt) => (
            <div key={opt} className={`dropdown-option ${getStatusClass(opt)}`} onClick={() => handleSelect(opt)}>
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

function App() {
  const [todos, setTodos] = useState([
    { id: 1, desc: "Выполнить ЛР7", status: "Активная задача", deadline: "18.02.2025" },
    { id: 2, desc: "Сдать курсач по БД", status: "Задача выполнена", deadline: "27.02.2026" },
    { id: 3, desc: "Найти работу", status: "Задача выполнена", deadline: "05.02.2026" },
  ]);

  const [filter, setFilter] = useState('all');
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [newTodo, setNewTodo] = useState({ desc: '', status: 'Активная задача', deadline: '' });

  const isExpired = (deadlineStr) => {
    const parts = deadlineStr.split('.');
    const deadlineDate = parts.length === 3 
      ? new Date(parts[2], parts[1] - 1, parts[0]) 
      : new Date(deadlineStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return deadlineDate <= today;
  };

  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return t.status === 'Активная задача';
    if (filter === 'completed') return t.status === 'Задача выполнена' || t.status === 'Задача отменена';
    return true;
  });

  const handleCreate = () => {
    if (!newTodo.desc || !newTodo.deadline) return alert("Заполните все поля!");
    const formattedDate = newTodo.deadline.split('-').reverse().join('.');
    setTodos([...todos, { ...newTodo, deadline: formattedDate, id: Date.now() }]);
    setIsPopupOpen(false);
    setNewTodo({ desc: '', status: 'Активная задача', deadline: '' });
  };

  const updateTask = (id, field, val) => {
    setTodos(todos.map(t => t.id === id ? { ...t, [field]: val } : t));
  };

  return (
    <div className="app-wrapper">
      <nav className="nav-bar">
        <span onClick={() => setFilter('all')} className={filter === 'all' ? 'active' : ''}>Все задачи</span>
        <span onClick={() => setFilter('active')} className={filter === 'active' ? 'active' : ''}>Активные задачи</span>
        <span onClick={() => setFilter('completed')} className={filter === 'completed' ? 'active' : ''}>Выполненные задачи</span>
      </nav>

      <div className="table-area">
        <table className="todo-table">
          <thead>
            <tr className="header-row">
              <th className="col-desc">Описание</th>
              <th className="col-status">Статус</th>
              <th className="col-date">Дедлайн</th>
            </tr>
          </thead>
          <tbody>
            {filteredTodos.map(t => (
              <tr key={t.id} className="todo-row">
                <td className="cell-desc" contentEditable suppressContentEditableWarning onBlur={(e) => updateTask(t.id, 'desc', e.target.innerText)}>
                  {t.desc}
                </td>
                <td className="cell-status">
                  <CustomDropdown 
                    value={t.status} 
                    onChange={(val) => updateTask(t.id, 'status', val)}
                    options={['Задача выполнена', 'Активная задача', 'Задача отменена']}
                  />
                </td>
                <td className={`cell-date ${isExpired(t.deadline) ? 'expired' : ''}`}>
                  {t.deadline}
                </td>
                <div className="delete-container">
                  <button className="icon-del" onClick={() => setTodos(todos.filter(x => x.id !== t.id))}>
                    <Trash2 size={18} />
                  </button>
                </div>
              </tr>
            ))}
            <tr className="empty-row">
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>

      <button className="main-add-btn" onClick={() => setIsPopupOpen(true)}>Добавить задачу</button>

      {isPopupOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="close-x" onClick={() => setIsPopupOpen(false)}><X size={24}/></button>
            <h2 className="modal-title">Добавить новую задачу</h2>
            <div className="form-group">
              <label>Описание</label>
              <input type="text" placeholder="Введите описание" onChange={e => setNewTodo({...newTodo, desc: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Статус</label>
              <CustomDropdown 
                value={newTodo.status}
                onChange={(val) => setNewTodo({...newTodo, status: val})}
                options={['Задача выполнена', 'Активная задача']}
                isHalfWidth={true} 
              />
            </div>
            <div className="form-group">
              <label>Дедлайн</label>
              <input type="date" onChange={e => setNewTodo({...newTodo, deadline: e.target.value})} />
            </div>
            <button className="modal-submit-btn" onClick={handleCreate}>Добавить задачу</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;