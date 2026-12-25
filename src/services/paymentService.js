
import axios from "axios";

const API_URL = "http://localhost:5000/api";

const getToken = () => localStorage.getItem("studentToken");

export const createPaymentOrder = async (purpose) => {
    const response = await axios.post(
        `${API_URL}/payments/create-order`,
        { purpose },
        {
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        }
    );

    return response.data;
};

export const verifyPayment = async (paymentDetails) => {
    const response = await axios.post(
        `${API_URL}/payments/verify`,
        paymentDetails,
        {
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        }
    );

    return response.data;
};
