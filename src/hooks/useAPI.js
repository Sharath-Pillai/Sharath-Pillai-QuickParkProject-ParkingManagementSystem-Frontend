import { useState, useCallback } from "react";
import { useToast } from "../context/useToast.jsx.";

export const useAPI = (apiFunc, options = {}) => {
  const { showSuccessToast = false, successMessage = "Success!", showFailureToast = true } = options;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const toast = useToast();

  const request = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFunc(...args);
      
      // If response has error, handle it as API failure
      if (response && response.error) {
        throw new Error(response.error);
      }
      
      setData(response);
      
      if (showSuccessToast) {
        toast.success(successMessage);
      }
      
      return { success: true, data: response };
    } catch (err) {
      const errMsg = err.message || "An unexpected error occurred. Please try again.";
      setError(errMsg);
      
      if (showFailureToast) {
        toast.error(errMsg);
      }
      
      return { success: false, error: errMsg };
    } finally {
      setLoading(false);
    }
  }, [apiFunc, showSuccessToast, successMessage, showFailureToast, toast]);

  return {
    loading,
    data,
    error,
    request,
    setData
  };
};

export default useAPI;
