import { useEffect, useState } from 'react';

const Toast = ({ message, type = 'error', onClose }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onClose?.();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!visible) return null;

  const colors = {
    error: 'bg-red-500',
    success: 'bg-green-500',
    info: 'bg-blue-500',
  };

  return (
    <div className={`fixed top-4 right-4 z-50 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 max-w-sm`}>
      <span className="flex-1 text-sm">{message}</span>
      <button onClick={() => { setVisible(false); onClose?.(); }} className="text-white hover:text-gray-200 font-bold">✕</button>
    </div>
  );
};

export default Toast;
