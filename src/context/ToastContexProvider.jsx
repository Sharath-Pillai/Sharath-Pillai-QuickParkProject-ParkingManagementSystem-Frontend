import { ToastContext } from "./ToastContext.jsx";
import {useState, useCallback } from "react";
import ToastContainer from "../components/common/Toast.jsx";

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info", duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, duration }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback(
    (msg, dur) => showToast(msg, "success", dur),
    [showToast],
  );
  const error = useCallback(
    (msg, dur) => showToast(msg, "error", dur),
    [showToast],
  );
  const info = useCallback(
    (msg, dur) => showToast(msg, "info", dur),
    [showToast],
  );
  const warning = useCallback(
    (msg, dur) => showToast(msg, "warning", dur),
    [showToast],
  );

  return (
    <ToastContext.Provider
      value={{ showToast, removeToast, success, error, info, warning }}
    >
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};


