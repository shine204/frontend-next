// src/hooks/useNotifications.js
import { useState } from "react";

export default function useNotifications() {
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState({ isOpen: false, title: "", message: "", onConfirm: null });

  const showToast = (message, type = "success", duration = 3000) => {
    setToast({ message, type, duration });
  };

  const showModal = (title, message, onConfirm) => {
    setModal({ isOpen: true, title, message, onConfirm });
  };

  const closeModal = () => {
    setModal(prev => ({ ...prev, isOpen: false }));
  };

  return {
    toast,
    setToast,
    modal,
    showToast,
    showModal,
    closeModal,
  };
}
